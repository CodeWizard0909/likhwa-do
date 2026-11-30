import { useEffect, useReducer, useRef, useState } from 'react'
import { Mic, Volume2, Check, X, User, House, Hash, FileText, RotateCcw, Keyboard, Languages, MessagesSquare, LoaderCircle, PenLine, Send, Building2, Phone, HandCoins, Wheat, Zap, Landmark, GraduationCap } from 'lucide-react'
import { LANGS, t, bcp, langName, spellDigits, letterLangName } from './i18n.js'
import { TYPES, typeById } from './letterTypes.js'
import { understand, detectGender, detectMonth, detectLangSwitch, parseYesNo, parseName, parsePlace, extractNumber, applyCorrection } from './extract.js'
import { buildLetter, toSpeech, BLANK } from './letter.js'
import { canListen, listen, speak, stopSpeaking } from './speech.js'
import { LetterView, DonePanel } from './LetterView.jsx'

const YN_STEPS = ['langSwitch', 'confirmHeard', 'confirmProblem', 'confirmNumber', 'review']
const STAGE = { review: 2, done: 3, detail: 1, name: 1, place: 1, office: 1, id: 1, mobile: 1, confirmNumber: 1 } // everything else is stage 0
const TYPE_ICONS = { pension: HandCoins, ration: Wheat, electricity: Zap, bank: Landmark, school: GraduationCap }
const defaultLetterLang =(lang) => (lang === 'hi' ? 'hi' : 'en')
const newSession = (lang = 'hi') => ({ lang, step: 'problem', data: {}, pending: null, fails: 0, numFails: 0, letterLang: defaultLetterLang(lang), msgs: [], showText: !canListen })

export default function App() {
  // The conversation lives in one mutable session object; bump() re-renders.
  // Nothing is stored anywhere else: closing the tab forgets everything.
  const session = useRef(null)
  if (!session.current) session.current = newSession()
  const S = session.current
  const [, bump] = useReducer((x) => x + 1, 0)
  const [ai, setAi] = useState(false)
  const [listening, setListening] = useState(false)
  const [partial, setPartial] = useState('')
  const [busy, setBusy] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [input, setInput] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [showLangs, setShowLangs] = useState(false)
  const rec = useRef(null)
  const speakChain = useRef(Promise.resolve())
  const speakCount = useRef(0)
  const speakGen = useRef(0) // bumped by silence(): queued lines from before it must not play
  const pressedAt = useRef(0)

  const T = (key, ...args) => {
    const v = t(S.lang, key)
    return typeof v === 'function' ? v(...args) : v
  }
  const push = (msg) => {
    S.msgs = [...S.msgs, { id: crypto.randomUUID(), ...msg }]
    bump()
  }
  const speakOnly = (text, lang) => {
    const gen = speakGen.current
    speakCount.current++
    setSpeaking(true)
    speakChain.current = speakChain.current
      .then(() => (gen === speakGen.current ? speak(text, bcp(lang)) : undefined))
      .then(() => {
        if (gen !== speakGen.current) return
        speakCount.current = Math.max(0, speakCount.current - 1)
        if (!speakCount.current) setSpeaking(false)
      })
  }
  const silence = () => {
    speakGen.current++
    stopSpeaking()
    speakChain.current = Promise.resolve()
    speakCount.current = 0
    setSpeaking(false)
  }
  const say = (text, { yn = false, lang = S.lang, spoken } = {}) => {
    push({ from: 'bot', text, yn, lang })
    speakOnly(spoken ?? text, lang)
  }
  const type = () => typeById(S.data.type)
  const letterLines = () => buildLetter(S.data, type(), S.letterLang)

  useEffect(() => {
    fetch('/api/status').then((r) => r.json()).then((j) => setAi(Boolean(j.ai))).catch(() => setAi(false))
    say(T('greet'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Each new step brings the current question back into view.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [S.step])

  // ---------- conversation logic ----------
  function fail() {
    S.fails++
    say(T('notHeard'))
    if (S.fails >= 2 && !S.showText) {
      S.showText = true
      say(T('typeOffer'))
    }
  }

  async function onUser(raw, confidence = 0, typed = false) {
    const text = raw.trim()
    if (text.length < 2 && !/\d/.test(text)) return fail()
    push({ from: 'user', text })
    if (S.step === 'problem') {
      const other = detectLangSwitch(text, S.lang)
      if (other) {
        S.pending = { text, lang: other }
        S.step = 'langSwitch'
        return say(t(other, 'switchLang')(langName(other)), { yn: true, lang: other })
      }
    }
    // Low confidence: never act on it, repeat it back first.
    if (!typed && confidence > 0 && confidence < 0.5 && !YN_STEPS.includes(S.step)) {
      S.pending = { text, step: S.step }
      S.step = 'confirmHeard'
      return say(T('heard', text), { yn: true })
    }
    return handle(text)
  }

  async function handle(text) {
    const d = S.data
    const yn = parseYesNo(text)
    switch (S.step) {
      case 'langSwitch': {
        if (!yn) return say(T('yesOrNo'), { yn: true })
        if (yn === 'yes') {
          S.lang = S.pending.lang
          S.letterLang = defaultLetterLang(S.lang)
        }
        S.step = 'problem'
        return problem(S.pending.text)
      }
      case 'confirmHeard': {
        if (!yn) return say(T('yesOrNo'), { yn: true })
        const p = S.pending
        S.step = p.step
        if (yn === 'yes') return handle(p.text)
        return say(p.step === 'problem' ? T('sayAgain') : T('again'))
      }
      case 'problem':
        return problem(text)
      case 'confirmProblem':
        if (!yn) return say(T('yesOrNo'), { yn: true })
        if (yn === 'no') {
          S.data = {}
          S.step = 'problem'
          return say(T('sayAgain'))
        }
        return next()
      case 'name': {
        const name = parseName(text)
        if (!name) return say(T('again'))
        d.name = name
        d.gender ??= detectGender(text)
        return next()
      }
      case 'detail': {
        const month = detectMonth(text)
        d.month ??= month
        d.gender ??= detectGender(text)
        // For pension the month is the whole answer; it already goes into the problem sentence.
        if (!(d.type === 'pension' && month != null)) d.detail = text
        return next()
      }
      case 'place': {
        const { village, district } = parsePlace(text)
        if (!village && !district) return say(T('again'))
        if (village) d.village = village
        if (district) d.district = district
        return next()
      }
      case 'office':
        d.officeName = text.replace(/[।.?!]+$/, '').trim()
        return next()
      case 'id':
      case 'mobile': {
        let n = extractNumber(text)
        if (S.step === 'mobile') {
          if (!n && yn === 'no') {
            d.mobileDone = true // no phone: leave the line blank
            return next()
          }
          n = n.replace(/^(91|0)(?=\d{10}$)/, '')
          if (n && n.length !== 10) return numberMiss(T('badMobile'))
        }
        if (!n) return numberMiss(T('noNumber'))
        S.pending = n
        S.step = 'confirmNumber'
        return say(T('readNumber', spellDigits(n, S.lang)), { yn: true })
      }
      case 'confirmNumber':
        if (!yn) return say(T('yesOrNo'), { yn: true })
        if (yn === 'yes') {
          d[S.numField] = S.pending
          S.numFails = 0
          return next()
        }
        S.step = S.numField === 'mobile' ? 'mobile' : 'id'
        return numberMiss(T('again'))
      case 'review':
        return review(text, yn)
      default:
        return undefined
    }
  }

  // After two misses ask for slow digits; after four, leave a blank rather than loop forever.
  function numberMiss(msg) {
    S.numFails++
    if (S.numFails >= 4) {
      S.data[`${S.numField}Done`] = true
      S.numFails = 0
      return next()
    }
    return say(S.numFails >= 2 ? T('slowDigits') : msg)
  }

  async function problem(text) {
    const d = S.data
    // A tapped tile label is a choice, not the person's own words: don't quote it in the letter.
    const isTile = TYPES.some((ty) => Object.values(ty.label).includes(text))
    if (!isTile) d.statement = d.statement ? `${d.statement} ${text}` : text
    let u = understand(isTile ? `${d.statement ?? ''} ${text}` : d.statement)
    if (ai) {
      setBusy(true)
      try {
        const r = await fetch('/api/extract', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: d.statement || text, lang: S.lang }) })
        if (r.ok) {
          const a = await r.json()
          u = { ...u, ...a, type: a.type || u.type, gender: a.gender || u.gender, idCandidate: u.idCandidate || a.idCandidate || '' }
        }
      } catch {
        // AI down: the rules above already understood what they could.
      } finally {
        setBusy(false)
      }
    }
    if (!u.type) {
      const list = TYPES.map((x) => x.label[S.lang]).join(', ')
      return say(T('unsupported', list))
    }
    Object.assign(d, { ...u, gender: d.gender ?? u.gender })
    S.step = 'confirmProblem'
    return say(T('understood', type().summary[S.lang]), { yn: true })
  }

  // Only what's missing: one question about the problem itself, name, village + district, number.
  function next() {
    const d = S.data
    if (!d.detailAsked && !(d.type === 'pension' && d.month != null)) {
      d.detailAsked = true
      S.step = 'detail'
      return say(type().ask[S.lang])
    }
    if (!d.name) {
      S.step = 'name'
      return say(T('askName'))
    }
    if (!d.placeAsked && (!d.village || !d.district)) {
      d.placeAsked = true
      S.step = 'place'
      return say(T('askPlace'))
    }
    if (type().askOffice && !d.officeAsked) {
      d.officeAsked = true
      S.step = 'office'
      return say(type().askOffice[S.lang])
    }
    if (!d.idNumber && !d.idNumberDone) {
      S.numField = 'idNumber'
      if (d.idCandidate) {
        S.pending = d.idCandidate
        d.idCandidate = ''
        S.step = 'confirmNumber'
        return say(T('readNumber', spellDigits(S.pending, S.lang)), { yn: true })
      }
      S.step = 'id'
      return say(T('askId', type().idLabel[S.lang]))
    }
    if (!d.mobile && !d.mobileDone) {
      S.numField = 'mobile'
      S.step = 'mobile'
      return say(T('askMobile'))
    }
    return showLetter()
  }

  function readLetter() {
    if (S.letterLang === S.lang) speakOnly(toSpeech(letterLines()), S.letterLang)
    else say(T('summary', letterLangName(S.lang, S.letterLang), type().office[S.lang], type().summary[S.lang]))
  }

  function showLetter() {
    S.step = 'review'
    say(T('letterReady'))
    readLetter()
    say(T('reviewAsk'), { yn: true })
  }

  function review(text, yn) {
    if (yn === 'yes') return finish()
    const fix = applyCorrection(text, S.data)
    if (!fix) return say(T('cantFind'))
    S.data[fix.field] = fix.value
    const line = letterLines().find((l) => l.text.includes(fix.value))
    say(T('changed'))
    if (line) say(line.text, { lang: S.letterLang, spoken: line.text.replaceAll(BLANK, '…') })
    return say(T('reviewAsk'), { yn: true })
  }

  function finish() {
    S.step = 'done'
    const ty = type()
    say(T('done', ty.office[S.lang], ty.docs.map((x) => x[S.lang]).join(', ')))
    if (ty.note) say(ty.note[S.lang])
    say(T('receipt'))
  }

  // ---------- input ----------
  function startListening(e) {
    e.preventDefault()
    if (listening) return rec.current?.stop() // second tap stops
    if (busy) return
    if (!canListen) {
      S.showText = true
      return say(T('noMic'))
    }
    silence()
    setPartial('')
    const r = listen(bcp(S.lang), setPartial)
    rec.current = r
    pressedAt.current = Date.now()
    setListening(true)
    r.result.then(({ text, confidence, error }) => {
      setListening(false)
      setPartial('')
      rec.current = null
      if (error) console.warn('[speech]', error)
      if (error === 'not-allowed' || error === 'service-not-allowed') {
        S.showText = true
        return say(T('micBlocked'))
      }
      if (!text && error === 'network') return say(T('netError'))
      if (!text && error === 'audio-capture') return say(T('noMicDevice'))
      if (!text) return fail()
      return onUser(text, confidence)
    })
  }
  // A quick tap keeps listening until a pause; a long hold stops on release.
  function stopListening() {
    if (!pressedAt.current) return
    const held = Date.now() - pressedAt.current
    pressedAt.current = 0
    if (held < 600) rec.current?.autoStop()
    else rec.current?.stop()
  }

  function sendTyped(e) {
    e.preventDefault()
    if (!input.trim()) return
    silence()
    onUser(input, 1, true)
    setInput('')
  }

  function answer(yes) {
    silence()
    onUser(T(yes ? 'yes' : 'no'), 1, true)
  }

  // Switching language re-asks the current question in the new language.
  function chooseLang(code) {
    setShowLangs(false)
    S.lang = code
    S.letterLang = defaultLetterLang(code)
    silence()
    const yn = { yn: true }
    switch (S.step) {
      case 'confirmProblem': return say(T('understood', type().summary[code]), yn)
      case 'detail': return say(type().ask[code])
      case 'name': return say(T('askName'))
      case 'place': return say(T('askPlace'))
      case 'id': return say(T('askId', type().idLabel[code]))
      case 'office': return say(type().askOffice[code])
      case 'mobile': return say(T('askMobile'))
      case 'confirmNumber': return say(T('readNumber', spellDigits(S.pending, code)), yn)
      case 'confirmHeard': return say(T('heard', S.pending.text), yn)
      case 'review': return say(T('reviewAsk'), yn)
      case 'done': return finish()
      case 'langSwitch': return bump()
      default: return say(S.data.statement ? T('sayAgain') : T('greet'))
    }
  }

  function startOver() {
    silence()
    const fresh = newSession(S.lang)
    fresh.showText = S.showText
    fresh.msgs = [{ id: crypto.randomUUID(), from: 'bot', text: t(S.lang, 'greet'), lang: S.lang }]
    session.current = fresh
    setShowHistory(false)
    bump()
    speakOnly(t(S.lang, 'greet'), S.lang)
  }

  function replay() {
    silence()
    if (prompt) speakOnly(prompt.text, prompt.lang || S.lang)
  }

  // ---------- view ----------
  const prompt = [...S.msgs].reverse().find((m) => m.from === 'bot')
  const lastUser = [...S.msgs].reverse().find((m) => m.from === 'user')
  const stage = STAGE[S.step] ?? 0
  const askYesNo = prompt?.yn && YN_STEPS.includes(S.step) && !busy
  const firstScreen = S.step === 'problem' && !S.data.statement
  const d = S.data
  const chips = [
    d.type && { icon: FileText, text: type().label[S.lang] },
    d.name && { icon: User, text: d.name },
    (d.village || d.district) && { icon: House, text: [d.village, d.district].filter(Boolean).join(', ') },
    d.officeName && { icon: Landmark, text: d.officeName },
    d.idNumber && { icon: Hash, text: d.idNumber },
    d.mobile && { icon: Phone, text: d.mobile },
  ].filter(Boolean)
  const steps = [
    { icon: MessagesSquare, label: T('stepProblem') },
    { icon: User, label: T('stepDetails') },
    { icon: FileText, label: T('stepLetter') },
    { icon: Building2, label: T('stepDone') },
  ]

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-ink px-4 pt-3 pb-3 text-white">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-marigold text-ink" aria-hidden="true">
            <PenLine className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg leading-tight font-bold">Likhwa Do</h1>
            <p className="text-xs leading-tight text-white/70">लिखवा दो</p>
          </div>
          <button onClick={() => setShowLangs((v) => !v)} aria-expanded={showLangs} className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-sm font-semibold">
            <Languages className="h-4 w-4" aria-hidden="true" /> {langName(S.lang)}
          </button>
          <button onClick={startOver} aria-label={T('startOver')} title={T('startOver')} className="grid h-9 w-9 place-items-center rounded-full bg-white/12">
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Progress: four icon steps */}
        <ol className="mt-3 grid grid-cols-4 gap-1" aria-label="Progress">
          {steps.map((s, i) => (
            <li key={s.label} className="flex flex-col items-center gap-1" aria-current={i === stage ? 'step' : undefined}>
              <span className={`grid h-8 w-8 place-items-center rounded-full ${i < stage ? 'bg-marigold text-ink' : i === stage ? 'bg-white text-ink ring-2 ring-marigold' : 'bg-white/10 text-white/60'}`}>
                {i < stage ? <Check className="h-4 w-4" strokeWidth={3} /> : <s.icon className="h-4 w-4" />}
              </span>
              <span className={`text-[11px] ${i === stage ? 'font-semibold text-white' : 'text-white/60'}`}>{s.label}</span>
            </li>
          ))}
        </ol>
        <p className={`mt-2 truncate text-center text-[11px] ${ai ? 'text-emerald-200' : 'text-amber-200'}`}>{ai ? T('aiOn') : T('aiOff')}</p>
      </header>

      {/* Language sheet (always open on the first screen) */}
      {(showLangs || firstScreen) && (
        <section className="border-b border-line bg-white px-4 py-3">
          <p className="mb-2 text-sm font-semibold text-ink-soft">{T('chooseLang')}</p>
          <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label={T('chooseLang')}>
            {LANGS.map((l) => (
              <button key={l.code} role="radio" aria-checked={S.lang === l.code} onClick={() => chooseLang(l.code)}
                className={`rounded-xl px-1 py-2.5 text-[15px] font-semibold ${S.lang === l.code ? 'bg-ink text-white' : 'bg-ink-faint text-ink'}`}>
                {l.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <main className="flex-1 space-y-4 px-4 pt-4 pb-6">
        {/* The current question, big, with "hear again" */}
        {prompt && (
          <section className="rounded-2xl border border-line bg-white p-4 shadow-sm" aria-live="polite">
            <p className="text-[21px] leading-snug font-semibold text-ink">{prompt.text}</p>
            <div className="mt-3 flex items-center gap-3">
              <button onClick={replay} className="flex items-center gap-2 rounded-full bg-ink-faint px-3.5 py-2 text-sm font-semibold text-ink">
                <Volume2 className="h-4 w-4" aria-hidden="true" /> {T('replay')}
              </button>
              {speaking && <span className="bars text-marigold" aria-label={T('speaking')}><span /><span /><span /></span>}
              {busy && <span className="flex items-center gap-1.5 text-sm text-ink-soft"><LoaderCircle className="h-4 w-4 animate-spin" /> {T('thinking')}</span>}
            </div>
          </section>
        )}

        {/* First screen: the five letters as tappable tiles, for anyone unsure what to say */}
        {firstScreen && (
          <section>
            <p className="mb-2 text-sm font-semibold text-ink-soft">{T('orPick')}</p>
            <div className="grid grid-cols-2 gap-2">
              {TYPES.map((ty) => {
                const Icon = TYPE_ICONS[ty.id]
                return (
                  <button key={ty.id} onClick={() => { silence(); onUser(ty.label[S.lang], 1, true) }}
                    className="flex items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-3 text-left text-[15px] font-semibold text-ink shadow-sm">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-marigold-soft text-amber-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                    {ty.label[S.lang]}
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {/* Big yes / no */}
        {askYesNo && (
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => answer(true)} className="flex items-center justify-center gap-2 rounded-2xl bg-leaf py-4 text-xl font-bold text-white shadow-sm">
              <Check className="h-6 w-6" strokeWidth={3} aria-hidden="true" /> {T('yes')}
            </button>
            <button onClick={() => answer(false)} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-brick/30 bg-white py-4 text-xl font-bold text-brick shadow-sm">
              <X className="h-6 w-6" strokeWidth={3} aria-hidden="true" /> {T('no')}
            </button>
          </div>
        )}

        {/* What we heard last */}
        {lastUser && stage < 2 && (
          <p className="rounded-xl bg-marigold-soft px-3 py-2 text-[15px] text-stone-800">
            <span className="font-semibold text-ink-soft">{T('youSaid')}: </span>“{lastUser.text}”
          </p>
        )}

        {/* Details collected so far, as icon chips */}
        {chips.length > 0 && stage < 2 && (
          <ul className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c.text} className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-sm">
                <c.icon className="h-4 w-4 text-ink-soft" aria-hidden="true" /> {c.text}
              </li>
            ))}
          </ul>
        )}

        {stage === 3 && <DonePanel type={type()} S={S} T={T} lines={letterLines()} />}
        {stage >= 2 && (
          <LetterView lines={letterLines()} type={type()} S={S} T={T}
            onLang={(l) => { S.letterLang = l; bump() }} onListen={() => { silence(); readLetter() }} />
        )}

        {/* The whole conversation, tucked away */}
        {S.msgs.length > 1 && (
          <div>
            <button onClick={() => setShowHistory((v) => !v)} aria-expanded={showHistory} className="flex items-center gap-1.5 text-sm font-semibold text-ink-soft underline underline-offset-4">
              <MessagesSquare className="h-4 w-4" aria-hidden="true" /> {showHistory ? T('hideHistory') : T('history')}
            </button>
            {showHistory && (
              <ol className="mt-2 space-y-1.5">
                {S.msgs.map((m) => (
                  <li key={m.id} className={`rounded-lg px-3 py-1.5 text-sm ${m.from === 'user' ? 'ml-8 bg-marigold-soft' : 'mr-8 bg-white'}`}>{m.text}</li>
                ))}
              </ol>
            )}
          </div>
        )}
      </main>

      {/* Mic dock */}
      <footer className="sticky bottom-0 z-20 border-t border-line bg-paper/95 px-4 pt-3 pb-4 backdrop-blur">
        {listening && (
          <p className="mb-2 min-h-6 text-center text-[15px] text-stone-700" aria-live="polite">{partial || '…'}</p>
        )}
        {S.showText && (
          <form onSubmit={sendTyped} className="mb-3 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={T('typePh')} aria-label={T('typePh')}
              className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-[16px] outline-none focus:border-ink-soft" />
            <button aria-label={T('send')} className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white"><Send className="h-5 w-5" /></button>
          </form>
        )}
        <div className="flex items-center justify-center gap-6">
          <div className="w-12" />
          <button
            aria-label={T('hold')}
            onPointerDown={startListening} onPointerUp={stopListening} onPointerLeave={stopListening} onPointerCancel={stopListening}
            onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && startListening(e)} onKeyUp={stopListening}
            onContextMenu={(e) => e.preventDefault()}
            className={`relative isolate grid h-24 w-24 touch-none place-items-center rounded-full text-white shadow-lg transition select-none ${listening ? 'ripple scale-105 bg-marigold text-ink' : busy ? 'bg-ink-soft' : 'bg-ink'}`}>
            {busy ? <LoaderCircle className="h-10 w-10 animate-spin" /> : <Mic className="h-10 w-10" strokeWidth={2.2} />}
          </button>
          {!S.showText ? (
            <button onClick={() => { S.showText = true; bump() }} aria-label={T('keyboard')} title={T('keyboard')}
              className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white text-ink-soft">
              <Keyboard className="h-5 w-5" />
            </button>
          ) : <div className="w-12" />}
        </div>
        <p className="mt-2 text-center text-sm font-semibold text-ink-soft">{listening ? T('listening') : busy ? T('thinking') : T('hold')}</p>
      </footer>
    </div>
  )
}
