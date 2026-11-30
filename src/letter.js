// Builds the application in standard Indian format as a list of lines, so one line
// can be read back after a correction. Anything the user did not say stays BLANK.
export const BLANK = '__________'

export function buildLetter(d, type, L, today = new Date()) {
  const g = (m, f, u) => (d.gender === 'm' ? m : d.gender === 'f' ? f : u)
  const v = (x) => x || BLANK
  const date = [today.getDate(), today.getMonth() + 1, today.getFullYear()].map((n) => String(n).padStart(2, '0')).join('/')
  const problem = d.sentences?.[`problem_${L}`] || type.problem[L](d.month ?? null, g)
  const request = d.sentences?.[`request_${L}`] || type.request[L](g)
  const docs = type.docs.map((x) => x[L]).join(', ')
  const officeLine = type.officeLetter[L].replace(BLANK, d.officeName || BLANK) // bank branch / school name

  const lines =
    L === 'hi'
      ? [
          ['to', 'सेवा में,'],
          ['officer', `श्रीमान ${type.officer.hi},`],
          ['office', `${officeLine}, जिला ${v(d.district)}`],
          ['sp1', ''],
          ['subject', `विषय: ${type.subject.hi}`],
          ['sp2', ''],
          ['salute', 'महोदय/महोदया,'],
          ['intro', `सविनय निवेदन है कि मैं ${v(d.name)}, ग्राम ${v(d.village)}, जिला ${v(d.district)} ${g('का निवासी', 'की निवासी', 'का/की निवासी')} हूँ।`],
          ['problem', problem],
          ...(d.detail ? [['detail', `विवरण: ${d.detail}`]] : []),
          ['id', `${type.idLabel.hi}: ${v(d.idNumber)}`],
          ...(d.statement ? [['statement', `मेरे अपने शब्दों में: “${d.statement}”`]] : []),
          ['request', request],
          ['thanks', g('मैं आपका सदा आभारी रहूँगा।', 'मैं आपकी सदा आभारी रहूँगी।', 'मैं आपका/आपकी सदा आभारी रहूँगा/रहूँगी।')],
          ['sp3', ''],
          ['encl', `संलग्न: ${docs}`],
          ['date', `दिनांक: ${date}`],
          ['place', `स्थान: ${v(d.village)}`],
          ['sp4', ''],
          ['close', g('भवदीय', 'भवदीया', 'भवदीय/भवदीया')],
          ['sign', `हस्ताक्षर / अंगूठा निशान: ${BLANK}`],
          ['nameLine', `नाम: ${v(d.name)}`],
          ['mobile', `मोबाइल: ${v(d.mobile)}`],
        ]
      : [
          ['to', 'To,'],
          ['officer', `${type.officer.en},`],
          ['office', `${officeLine}, District ${v(d.district)}`],
          ['sp1', ''],
          ['subject', `Subject: ${type.subject.en}`],
          ['sp2', ''],
          ['salute', 'Sir/Madam,'],
          ['intro', `I, ${v(d.name)}, resident of village ${v(d.village)}, district ${v(d.district)}, respectfully submit the following.`],
          ['problem', problem],
          ...(d.detail ? [['detail', `Details: ${d.detail}`]] : []),
          ['id', `My ${type.idLabel.en}: ${v(d.idNumber)}`],
          ...(d.statement ? [['statement', `In my own words: “${d.statement}”`]] : []),
          ['request', request],
          ['thanks', 'I shall be grateful for your kind action.'],
          ['sp3', ''],
          ['encl', `Enclosures: ${docs}`],
          ['date', `Date: ${date}`],
          ['place', `Place: ${v(d.village)}`],
          ['sp4', ''],
          ['close', 'Yours faithfully,'],
          ['sign', `Signature / thumb impression: ${BLANK}`],
          ['nameLine', `Name: ${v(d.name)}`],
          ['mobile', `Mobile: ${v(d.mobile)}`],
        ]
  return lines.map(([key, text]) => ({ key, text, blank: text.includes(BLANK) }))
}

export const toPlainText = (lines) => lines.map((l) => l.text).join('\n')

// Text to speak: skip blank lines and read "__________" as a pause.
export const toSpeech = (lines) => lines.filter((l) => l.text).map((l) => l.text.replaceAll(BLANK, '…')).join(' ')
