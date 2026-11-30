// Rule-based understanding of what the user said. Pure functions: used by the
// browser (no-key mode) and by server.js (to filter AI output). No I/O here.
import { TYPES } from './letterTypes.js'
import { DIGIT_WORDS } from './i18n.js'

const SPLIT = /[\s,.!?।|;:"'“”‘’()\-/]+/
export const tokens = (text) => text.split(SPLIT).filter(Boolean)
const lowTokens = (text) => tokens(text.toLowerCase())

// ---------- numbers ----------
const DIGIT_BLOCKS = [0x0966, 0x09e6, 0x0be6] // Devanagari, Bengali, Tamil zero
export function normalizeDigitChars(text) {
  return text.replace(/[०-९০-৯௦-௯]/g, (c) => {
    const code = c.charCodeAt(0)
    const base = DIGIT_BLOCKS.find((b) => code >= b && code <= b + 9)
    return String(code - base)
  })
}

const NUM_WORDS = {}
for (const words of Object.values(DIGIT_WORDS)) words.forEach((w, i) => (NUM_WORDS[w] = String(i)))
Object.assign(NUM_WORDS, {
  shunya: '0', sunya: '0', jiro: '0', ek: '1', do: '2', teen: '3', tin: '3', char: '4', chaar: '4',
  paanch: '5', panch: '5', chhe: '6', chah: '6', che: '6', saat: '7', sat: '7', aath: '8', ath: '8', nau: '9', nao: '9',
  'पांच': '5', 'छः': '6', 'छे': '6', 'जीरो': '0', 'ज़ीरो': '0', oh: '0',
})

// For an answer to "what is your number?": digits and spoken digit words, in order.
export function extractNumber(text) {
  let out = ''
  for (const tok of lowTokens(normalizeDigitChars(text))) {
    if (/^\d+$/.test(tok)) out += tok
    else if (NUM_WORDS[tok]) out += NUM_WORDS[tok]
  }
  return out
}

// Speech engines often return a long number in groups ("2210 4455"), so spaces and
// dashes between digits join them into one number.
export const digitRuns = (text) => (normalizeDigitChars(text).match(/\d(?:[\d\s-]*\d)?/g) || []).map((r) => r.replace(/\D/g, ''))

// ---------- yes / no ----------
const YES = new Set(['haan', 'han', 'haa', 'ha', 'ji', 'jee', 'sahi', 'theek', 'thik', 'ho', 'hoy', 'yes', 'yeah', 'yep', 'yup', 'correct', 'right', 'ok', 'okay',
  'हाँ', 'हां', 'हा', 'जी', 'सही', 'ठीक', 'हो', 'होय', 'बरोबर', 'ஆம்', 'ஆமா', 'சரி', 'aam', 'aama', 'sari', 'হ্যাঁ', 'হাঁ', 'ঠিক', 'হুঁ'])
const NO = new Set(['nahi', 'nahin', 'nhi', 'na', 'nai', 'galat', 'no', 'nope', 'wrong', 'नहीं', 'नही', 'ना', 'गलत', 'ग़लत', 'नाही', 'नको', 'चूक',
  'இல்லை', 'இல்ல', 'தவறு', 'illai', 'illa', 'না', 'ভুল', 'নয়'])

// Chrome in Hindi mode writes English "yes / ok / no" in Devanagari.
for (const w of ['यस', 'येस', 'ओके', 'ओक', 'करेक्ट', 'राइट', 'हम्म']) YES.add(w)
for (const w of ['नो', 'रॉन्ग']) NO.add(w)
// Only a clear answer word at the very start decides a mixed sentence:
// "हाँ, मेरी पेंशन नहीं आ रही" is a yes; "सही नहीं है" stays unclear.
const STRONG_YES = new Set(['haan', 'han', 'haa', 'ha', 'ji', 'yes', 'हाँ', 'हां', 'जी', 'हो', 'होय', 'ஆம்', 'ஆமா', 'হ্যাঁ', 'হাঁ', 'यस', 'येस'])
const STRONG_NO = new Set(['nahi', 'nahin', 'no', 'नहीं', 'नही', 'नाही', 'இல்லை', 'না', 'नो'])

// 'yes' | 'no' | null. Unclear answers return null so we ask again, never guess.
export function parseYesNo(text) {
  const toks = lowTokens(text)
  if (STRONG_YES.has(toks[0])) return 'yes'
  if (STRONG_NO.has(toks[0])) return 'no'
  const y = toks.some((t) => YES.has(t))
  const n = toks.some((t) => NO.has(t))
  if (y && !n) return 'yes'
  if (n && !y) return 'no'
  return null
}

// ---------- letter type, gender, month ----------
export function detectType(text) {
  const lower = text.toLowerCase()
  const toks = lowTokens(text)
  let best = null
  let bestScore = 0
  for (const type of TYPES) {
    const score = type.keywords.filter((kw) =>
      /^[a-z]/.test(kw) ? toks.some((t) => (kw.length > 3 ? t.startsWith(kw) : t === kw)) : lower.includes(kw),
    ).length
    if (score > bestScore) [best, bestScore] = [type.id, score] // ties keep the earlier type
  }
  return best
}

const FEMALE = ['विधवा', 'widow', 'vidhwa', 'বিধবা', 'விதவை', 'श्रीमती', 'smt', 'रही हूँ', 'रही हूं', 'गई हूँ', 'गई हूं', 'सकती', 'करती हूँ', 'करती हूं', 'पति', 'husband', 'पती', 'স্বামী', 'கணவர்']
const MALE = ['रहा हूँ', 'रहा हूं', 'गया हूँ', 'गया हूं', 'सकता', 'करता हूँ', 'करता हूं', 'पत्नी', 'wife', 'बायको', 'स्त्री', 'மனைவி', 'স্ত্রী']
export function detectGender(text) {
  const lower = ` ${text.toLowerCase()} `
  const f = FEMALE.filter((w) => lower.includes(w)).length
  const m = MALE.filter((w) => lower.includes(w)).length
  return f > m ? 'f' : m > f ? 'm' : null
}

const MONTH_WORDS = [
  ['january', 'जनवरी', 'जानेवारी', 'ஜனவரி', 'জানুয়ারি'],
  ['february', 'फ़रवरी', 'फरवरी', 'फेब्रुवारी', 'பிப்ரவரி', 'ফেব্রুয়ারি'],
  ['march', 'मार्च', 'மார்ச்', 'মার্চ'],
  ['april', 'अप्रैल', 'अप्रेल', 'एप्रिल', 'ஏப்ரல்', 'এপ্রিল'],
  ['may', 'मई', 'मे', 'மே', 'মে'],
  ['june', 'जून', 'ஜூன்', 'জুন'],
  ['july', 'जुलाई', 'जुलै', 'ஜூலை', 'জুলাই'],
  ['august', 'अगस्त', 'ऑगस्ट', 'ஆகஸ்ட்', 'আগস্ট'],
  ['september', 'सितंबर', 'सितम्बर', 'सप्टेंबर', 'செப்டம்பர்', 'সেপ্টেম্বর'],
  ['october', 'अक्टूबर', 'अक्तूबर', 'ऑक्टोबर', 'அக்டோபர்', 'অক্টোবর'],
  ['november', 'नवंबर', 'नवम्बर', 'नोव्हेंबर', 'நவம்பர்', 'নভেম্বর'],
  ['december', 'दिसंबर', 'दिसम्बर', 'डिसेंबर', 'டிசம்பர்', 'ডিসেম্বর'],
]
// Month index 0-11 or null. Long names match as prefixes (Tamil/Bengali add endings).
export function detectMonth(text) {
  const toks = lowTokens(text)
  for (let i = 0; i < toks.length; i++) {
    for (let m = 0; m < 12; m++) {
      // Drop a final virama: Tamil "ஏப்ரல்" becomes "ஏப்ரலில்" with an ending.
      const hit = MONTH_WORDS[m].some((w) => (w.length >= 4 ? toks[i].startsWith(w.replace(/[्்]$/, '')) : toks[i] === w))
      // English "may" is usually the verb; only count it after since/from/in.
      if (hit && !(toks[i] === 'may' && !['since', 'from', 'in'].includes(toks[i - 1]))) return m
    }
  }
  return null
}

// ---------- language ----------
export function detectScript(text) {
  const count = (re) => (text.match(re) || []).length
  const scores = { deva: count(/[ऀ-ॿ]/g), beng: count(/[ঀ-৿]/g), taml: count(/[஀-௿]/g), latn: count(/[a-z]/gi) }
  const [best, n] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]
  return n ? best : null
}

const MARATHI = ['आहे', 'नाही', 'माझे', 'माझी', 'माझा', 'मला', 'झाली', 'झाले']
const HINDI = ['है', 'नहीं', 'मेरा', 'मेरी', 'मुझे', 'हूँ', 'हूं']
// Suggest another language when the words clearly don't match the chosen one.
// Latin text is never flagged: people type Hindi in English letters all the time.
export function detectLangSwitch(text, selected) {
  const script = detectScript(text)
  const toks = tokens(text)
  const mr = toks.filter((t) => MARATHI.includes(t)).length
  const hi = toks.filter((t) => HINDI.includes(t)).length
  if (script === 'taml') return selected === 'ta' ? null : 'ta'
  if (script === 'beng') return selected === 'bn' ? null : 'bn'
  if (script === 'deva') {
    const guess = mr > hi ? 'mr' : 'hi'
    if (selected === 'hi' || selected === 'mr') return mr !== hi && guess !== selected ? guess : null
    return guess
  }
  return null
}

// ---------- name and place ----------
const NAME_FILLER = new Set(['mera', 'meri', 'my', 'name', 'naam', 'is', 'hai', 'hu', 'hoon', 'i', 'am', 'main', 'me', 'ji', 'ka', 'ki',
  'मेरा', 'मेरी', 'नाम', 'है', 'हूँ', 'हूं', 'मैं', 'जी', 'का', 'की', 'माझे', 'माझं', 'माझी', 'नाव', 'आहे', 'मी', 'என்', 'பெயர்', 'நான்', 'আমার', 'নাম', 'আমি', 'হয়'])
const titleCase = (w) => (/^[a-z]/.test(w) ? w[0].toUpperCase() + w.slice(1) : w)

export function parseName(text) {
  return tokens(text).filter((t) => !NAME_FILLER.has(t.toLowerCase())).slice(0, 5).map(titleCase).join(' ')
}

const VILLAGE_KW = ['गाँव', 'गांव', 'ग्राम', 'गाव', 'gaon', 'gaanv', 'gav', 'gram', 'village', 'கிராமம்', 'গ্রাম']
const DIST_KW = ['जिला', 'ज़िला', 'जिल्हा', 'jila', 'zila', 'zilla', 'district', 'dist', 'மாவட்டம்', 'জেলা']
const AND_KW = ['और', 'and', 'aur', 'आणि', 'ani', 'மற்றும்', 'আর', 'ও']
const PLACE_FILLER = new Set([...NAME_FILLER, 'से', 'from', 'of', 'in', 'में', 'the', 'रहता', 'रहती', 'रहते', 'राहतो', 'राहते', 'यहाँ', 'मेरे'])

// "गाँव रामपुर जिला गोरखपुर", "Rampur village, Gorakhpur district", "Rampur Gorakhpur"
export function parsePlace(text) {
  const groups = [[]]
  let sawDistrictKw = false
  let sawVillageKw = false
  for (const tok of tokens(text)) {
    const low = tok.toLowerCase()
    if (DIST_KW.includes(low)) sawDistrictKw = true
    if (VILLAGE_KW.includes(low)) sawVillageKw = true
    if (VILLAGE_KW.includes(low) || DIST_KW.includes(low) || AND_KW.includes(low)) groups.push([])
    else if (!PLACE_FILLER.has(low)) groups.at(-1).push(titleCase(tok))
  }
  const parts = groups.filter((g) => g.length)
  if (parts.length >= 2) return { village: parts[0].join(' '), district: parts[1].join(' ') }
  if (parts.length === 1) {
    const [first, ...rest] = parts[0]
    if (sawDistrictKw && !sawVillageKw) return { village: '', district: parts[0].join(' ') }
    if (!sawDistrictKw && !sawVillageKw && rest.length) return { village: first, district: rest.join(' ') }
    return { village: parts[0].join(' '), district: '' }
  }
  return { village: '', district: '' }
}

// ---------- spoken corrections ----------
function lev(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return dp[a.length][b.length]
}

const NAME_KW = ['naam', 'name', 'नाम', 'नाव', 'பெயர்', 'নাম']
const CORR_FILLER = new Set([...PLACE_FILLER, ...NO, 'not', 'but', 'instead', 'should', 'be', 'it', 'wrong', 'sahi', 'सही', 'correct', 'change', 'badlo', 'बदलो',
  'करो', 'करें', 'kar', 'please', 'कृपया', 'to', 'तो', 'पाहिजे', 'हवे', 'வேண்டும்', 'হবে', 'লিখুন', 'लिखो', 'likho'])
const FIELD_KW = { name: NAME_KW, village: VILLAGE_KW, district: DIST_KW }

// "village is Rampur, not Rampura" → { field: 'village', value: 'Rampur' }, or null.
export function applyCorrection(text, data) {
  const run = digitRuns(text).find((r) => r.length >= 3 && r !== data.idNumber && r !== data.mobile)
  if (run) {
    const aboutPhone = /mobile|phone|मोबाइल|फ़ोन|फोन|மொபைல்|போன்|মোবাইল|ফোন/i.test(text)
    return aboutPhone ? { field: 'mobile', value: run.replace(/^(91|0)(?=\d{10}$)/, '') } : { field: 'idNumber', value: run }
  }

  const toks = tokens(text)
  const usable = toks.filter((t) => t.length >= 2 && !CORR_FILLER.has(t.toLowerCase()))
  // 1. A word close to a current value (Rampur vs Rampura) replaces that word.
  for (const field of ['village', 'district', 'name']) {
    const val = data[field]
    if (!val) continue
    const words = val.split(/\s+/)
    for (const [i, w] of words.entries()) {
      if (w.length < 3) continue
      const hit = usable.find((u) => u.toLowerCase() !== w.toLowerCase() && lev(u.toLowerCase(), w.toLowerCase()) <= Math.max(1, Math.floor(w.length / 3)))
      if (hit) return { field, value: words.map((x, j) => (j === i ? titleCase(hit) : x)).join(' ') }
    }
  }
  // 2. "village Sitapur not Rampura": field keyword + new words that are not the old value.
  for (const [field, kws] of Object.entries(FIELD_KW)) {
    if (!toks.some((t) => kws.includes(t.toLowerCase()))) continue
    const old = (data[field] || '').toLowerCase().split(/\s+/)
    const rest = usable.filter((u) => !Object.values(FIELD_KW).flat().includes(u.toLowerCase()) && !old.includes(u.toLowerCase()))
    if (rest.length) return { field, value: rest.map(titleCase).join(' ') }
  }
  return null
}

// ---------- rules for a whole problem statement (no-key mode) ----------
export function understand(text) {
  const runs = digitRuns(text).filter((r) => r.length >= 4)
  return {
    type: detectType(text),
    gender: detectGender(text),
    month: detectMonth(text),
    idCandidate: runs[0] || '',
  }
}

// ---------- AI output guard (used by server.js) ----------
// The AI may only keep what the user actually said: names, places and numbers must appear
// in the transcript; sentences may not contain numbers the user never said.
export function filterAi(ai, text) {
  if (!ai || typeof ai !== 'object') return {}
  const lower = text.toLowerCase()
  const said = digitRuns(text).join(' ')
  const out = {}
  if (TYPES.some((t) => t.id === ai.type)) out.type = ai.type
  for (const f of ['name', 'village', 'district']) {
    const v = typeof ai[f] === 'string' ? ai[f].trim() : ''
    if (v && v.toLowerCase().split(/\s+/).every((w) => lower.includes(w))) out[f] = v
  }
  const g = String(ai.gender || '').toLowerCase()
  if (g.startsWith('f')) out.gender = 'f'
  else if (g.startsWith('m')) out.gender = 'm'
  const nums = (Array.isArray(ai.numbers) ? ai.numbers : []).map((n) => String(n).replace(/\D/g, '')).filter((n) => n.length >= 4 && said.includes(n))
  if (nums.length) out.idCandidate = nums[0]
  out.sentences = {}
  for (const key of ['problem_hi', 'problem_en', 'request_hi', 'request_en']) {
    const s = ai[`${key.split('_')[0]}_sentence_${key.split('_')[1]}`]
    if (typeof s !== 'string' || !s.trim() || s.length > 400) continue
    if (digitRuns(s).every((r) => said.includes(r))) out.sentences[key] = s.trim()
  }
  return out
}
