import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  extractNumber, parseYesNo, detectType, detectGender, detectMonth, detectLangSwitch,
  parseName, parsePlace, applyCorrection, understand, filterAi,
} from '../src/extract.js'
import { buildLetter, BLANK } from '../src/letter.js'
import { typeById, TYPES } from '../src/letterTypes.js'
import { spellDigits } from '../src/i18n.js'

test('numbers: digits, Indic digits and spoken digit words', () => {
  assert.equal(extractNumber('4 7 2 9 1'), '47291')
  assert.equal(extractNumber('मेरा नंबर ४७२९१ है'), '47291')
  assert.equal(extractNumber('चार सात दो नौ एक'), '47291')
  assert.equal(extractNumber('char saat do nau ek'), '47291')
  assert.equal(extractNumber('நான்கு ஏழு'), '47')
  assert.equal(extractNumber('pata nahi'), '')
  assert.equal(spellDigits('472', 'hi'), 'चार, सात, दो')
})

test('yes/no in five languages; mixed answers are not guessed', () => {
  for (const y of ['हाँ', 'haan ji', 'हो', 'ஆம்', 'হ্যাঁ', 'yes', 'हाँ सही है']) assert.equal(parseYesNo(y), 'yes', y)
  for (const n of ['नहीं', 'nahi', 'नाही', 'இல்லை', 'না', 'no']) assert.equal(parseYesNo(n), 'no', n)
  assert.equal(parseYesNo('सही नहीं है'), null)
  // From a real test session: a confirming sentence that contains "नहीं", and Chrome's "यस".
  assert.equal(parseYesNo('हाँ मेरी पेंशन नहीं आ रही'), 'yes')
  assert.equal(parseYesNo('यस यस'), 'yes')
  assert.equal(parseYesNo('नहीं, नाम गलत है'), 'no')
  assert.equal(parseYesNo('रामपुर'), null)
})

test('letter type from mixed speech', () => {
  assert.equal(detectType('मेरी विधवा पेंशन अप्रैल से नहीं आई, बैंक वाले कहते हैं विभाग से पूछो'), 'pension')
  assert.equal(detectType('my widow pension has not come since April and the bank says ask the department'), 'pension')
  assert.equal(detectType('राशन कार्ड में मेरा नाम गलत है'), 'ration')
  assert.equal(detectType('बिजली का बिल चार गुना ज़्यादा आया'), 'electricity')
  assert.equal(detectType('mera bank account freeze ho gaya'), 'bank')
  assert.equal(detectType('বাচ্চার স্কুলের সার্টিফিকেট লাগবে'), 'school')
  assert.equal(detectType('என் ரேஷன் கார்டில் பெயர் தவறு'), 'ration')
  assert.equal(detectType('मुझे नौकरी चाहिए'), null)
  // Every tappable tile label, in every language, maps back to its own letter type.
  for (const ty of TYPES) for (const [lang, label] of Object.entries(ty.label)) assert.equal(detectType(label), ty.id, `${lang}: ${label}`)
})

test('gender and month, or null when not said', () => {
  assert.equal(detectGender('मेरी विधवा पेंशन'), 'f')
  assert.equal(detectGender('मैं पैसे नहीं निकाल पा रहा हूँ'), 'm')
  assert.equal(detectGender('मेरा बिल गलत है'), null)
  assert.equal(detectMonth('अप्रैल से पेंशन नहीं आई'), 3)
  assert.equal(detectMonth('since May'), 4)
  assert.equal(detectMonth('it may be wrong'), null)
  assert.equal(detectMonth('ஏப்ரலில் இருந்து'), 3)
})

test('language switch suggestions', () => {
  assert.equal(detectLangSwitch('माझी पेन्शन बंद झाली आहे', 'hi'), 'mr')
  assert.equal(detectLangSwitch('मेरी पेंशन बंद है', 'hi'), null)
  assert.equal(detectLangSwitch('என் ஓய்வூதியம் நின்றுவிட்டது', 'hi'), 'ta')
  assert.equal(detectLangSwitch('meri pension band hai', 'hi'), null)
})

test('name and place parsing', () => {
  assert.equal(parseName('मेरा नाम सुनीता देवी है'), 'सुनीता देवी')
  assert.equal(parseName('my name is sunita devi'), 'Sunita Devi')
  assert.deepEqual(parsePlace('गाँव रामपुरा जिला गोरखपुर'), { village: 'रामपुरा', district: 'गोरखपुर' })
  assert.deepEqual(parsePlace('Rampura village, Gorakhpur district'), { village: 'Rampura', district: 'Gorakhpur' })
  assert.deepEqual(parsePlace('rampura gorakhpur'), { village: 'Rampura', district: 'Gorakhpur' })
  assert.deepEqual(parsePlace('रामपुरा'), { village: 'रामपुरा', district: '' })
})

test('spoken corrections', () => {
  const d = { name: 'Sunita Devi', village: 'Rampura', district: 'Gorakhpur', idNumber: '47291' }
  assert.deepEqual(applyCorrection('village is Rampur, not Rampura', d), { field: 'village', value: 'Rampur' })
  assert.deepEqual(applyCorrection('गाँव रामपुर है, रामपुरा नहीं', { ...d, village: 'रामपुरा' }), { field: 'village', value: 'रामपुर' })
  assert.deepEqual(applyCorrection('village Sitapur not Rampura', d), { field: 'village', value: 'Sitapur' })
  assert.deepEqual(applyCorrection('number 47219 hai', d), { field: 'idNumber', value: '47219' })
  assert.deepEqual(applyCorrection('मोबाइल नंबर 98765 43210 है', d), { field: 'mobile', value: '9876543210' })
  assert.deepEqual(applyCorrection('naam Sunitha nahi Sunita hai', { ...d, name: 'Sunitha Devi' }), { field: 'name', value: 'Sunita Devi' })
  assert.equal(applyCorrection('sab theek hai', d), null)
})

test('rules understand the hero story', () => {
  const u = understand('मेरी विधवा पेंशन अप्रैल से नहीं आई, मेरा पेंशन नंबर 47291 है')
  assert.deepEqual(u, { type: 'pension', gender: 'f', month: 3, idCandidate: '47291' })
  // Numbers spoken in groups stay one number.
  assert.equal(understand('ration card number is 2210 4455').idCandidate, '22104455')
})

test('AI output guard keeps only what the user said', () => {
  const text = 'मेरी विधवा पेंशन अप्रैल से नहीं आई, नाम सुनीता'
  const out = filterAi({
    type: 'pension', name: 'सुनीता', village: 'Rampur', gender: 'female', numbers: ['99999'],
    problem_sentence_hi: 'मेरी पेंशन अप्रैल से नहीं आई है।',
    request_sentence_en: 'Please pay me 5000 rupees.',
  }, text)
  assert.equal(out.type, 'pension')
  assert.equal(out.name, 'सुनीता')
  assert.equal(out.village, undefined) // never said
  assert.equal(out.gender, 'f')
  assert.equal(out.idCandidate, undefined) // number never said
  assert.ok(out.sentences.problem_hi)
  assert.equal(out.sentences.request_en, undefined) // invented amount
  assert.equal(filterAi({ type: 'lottery' }, 'x').type, undefined)
})

test('letter: blanks for missing details, correct gender, never invents', () => {
  const type = typeById('pension')
  const day = new Date(2026, 10, 29)
  const hi = buildLetter({ name: 'सुनीता देवी', village: 'रामपुरा', gender: 'f', month: 3, statement: 'पेंशन नहीं आई' }, type, 'hi', day)
  const text = hi.map((l) => l.text).join('\n')
  assert.match(text, /की निवासी हूँ/)
  assert.match(text, /भवदीया/)
  assert.match(text, /अप्रैल माह से/)
  assert.match(text, /दिनांक: 29\/11\/2026/)
  assert.ok(hi.find((l) => l.key === 'id').blank, 'missing pension number is a blank')
  assert.ok(hi.find((l) => l.key === 'office').text.includes(`जिला ${BLANK}`), 'missing district is a blank')

  const en = buildLetter({ name: 'Ravi', village: 'Rampur', district: 'Gorakhpur', idNumber: '47291' }, typeById('bank'), 'en', day)
  const enText = en.map((l) => l.text).join('\n')
  assert.match(enText, /My account number: 47291/)
  assert.match(enText, /Bank branch: _+/)
  assert.doesNotMatch(enText, /since/) // no month was said, none invented
  assert.ok(!en.some((l) => l.key === 'statement'))
  // The answer to the problem-specific question goes in as the user said it.
  const withDetail = buildLetter({ detail: 'नाम सुनीता की जगह सुनिता लिखा है' }, typeById('ration'), 'hi', day)
  assert.equal(withDetail.find((l) => l.key === 'detail').text, 'विवरण: नाम सुनीता की जगह सुनिता लिखा है')
  for (const ty of TYPES) for (const lang of ['hi', 'en', 'mr', 'ta', 'bn']) {
    assert.ok(ty.ask[lang], `${ty.id} ask ${lang}`)
    if (ty.askOffice) assert.ok(ty.askOffice[lang], `${ty.id} askOffice ${lang}`)
  }
  // Branch name and mobile fill their lines instead of leaving blanks.
  const bank = buildLetter({ officeName: 'SBI Rampur', mobile: '9876543210' }, typeById('bank'), 'en', day)
  assert.equal(bank.find((l) => l.key === 'office').text, `Bank branch: SBI Rampur, District ${BLANK}`)
  assert.equal(bank.find((l) => l.key === 'mobile').text, 'Mobile: 9876543210')
})
