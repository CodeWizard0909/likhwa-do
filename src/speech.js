// The only place that touches the browser's speech APIs. Swap these two functions
// for an Indic speech service (Sarvam, Bhashini) later without touching the UI.

const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
export const canListen = Boolean(SR)

// Hold-to-talk: call stop() on release. Tap-to-talk: call autoStop() and it stops itself
// after a pause in speech (or after ~7 s if nothing is said).
// result resolves to { text, confidence (0 = unknown), error }. No audio is kept.
export function listen(bcpLang, onPartial) {
  const rec = new SR()
  rec.lang = bcpLang
  rec.continuous = true
  rec.interimResults = true
  const finals = []
  const confs = []
  let interim = ''
  let error = null
  let auto = false
  let timer
  const arm = (ms) => {
    clearTimeout(timer)
    if (auto) timer = setTimeout(() => rec.stop(), ms)
  }
  const result = new Promise((resolve) => {
    rec.onresult = (e) => {
      arm(1500)
      interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) {
          finals.push(r[0].transcript)
          confs.push(r[0].confidence)
        } else interim += r[0].transcript
      }
      onPartial?.([...finals, interim].join(' ').trim())
    }
    rec.onerror = (e) => (error = e.error)
    rec.onend = () => clearTimeout(timer) || resolve({ text: [...finals, interim].join(' ').trim(), confidence: confs.length ? Math.min(...confs) : 0, error })
  })
  try {
    rec.start()
  } catch {
    // start() throws if a previous session is still closing; onend still resolves.
  }
  const autoStop = () => {
    auto = true
    arm(finals.length || interim ? 1500 : 7000)
  }
  return { stop: () => rec.stop(), autoStop, result }
}

let voices = []
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
if (synth) {
  voices = synth.getVoices()
  synth.addEventListener?.('voiceschanged', () => (voices = synth.getVoices()))
}

let generation = 0
export function stopSpeaking() {
  generation++
  synth?.cancel()
}

// Speaks sentence by sentence (Chrome cuts long utterances at ~15 s).
// Always resolves, even when the device has no voice for this language.
export function speak(text, bcpLang) {
  if (!synth || !text) return Promise.resolve()
  const gen = generation
  const norm = (l) => l.replace('_', '-').toLowerCase()
  const voice = voices.find((v) => norm(v.lang) === bcpLang.toLowerCase()) || voices.find((v) => norm(v.lang).startsWith(bcpLang.slice(0, 2)))
  const chunks = text.split(/(?<=[.!?।])\s+/).filter(Boolean)
  return chunks.reduce(
    (prev, chunk) =>
      prev.then(
        () =>
          new Promise((resolve) => {
            if (gen !== generation) return resolve()
            const u = new SpeechSynthesisUtterance(chunk)
            u.lang = bcpLang
            if (voice) u.voice = voice
            u.rate = 0.95
            const timer = setTimeout(resolve, 3000 + chunk.length * 150) // onend sometimes never fires
            u.onend = u.onerror = () => {
              clearTimeout(timer)
              resolve()
            }
            synth.speak(u)
          }),
      ),
    Promise.resolve(),
  )
}
