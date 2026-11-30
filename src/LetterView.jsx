import { useState } from 'react'
import { Volume2, Printer, MessageCircle, Building2, ClipboardList, TriangleAlert, Info, ArrowUpRight, Check } from 'lucide-react'
import { BLANK, toPlainText } from './letter.js'

// The application as a sheet of paper. Yellow marks = not said, fill by hand.
export function LetterView({ lines, type, S, T, onLang, onListen }) {
  const hasBlank = lines.some((l) => l.blank)
  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm text-ink-soft" role="radiogroup" aria-label={T('letterLang')}>
          {T('letterLang')}:
          {['hi', 'en'].map((l) => (
            <button key={l} role="radio" aria-checked={S.letterLang === l} onClick={() => onLang(l)}
              className={`rounded-full px-3 py-1 text-sm font-semibold ${S.letterLang === l ? 'bg-ink text-white' : 'bg-ink-faint text-ink'}`}>
              {l === 'hi' ? 'हिंदी' : 'English'}
            </button>
          ))}
        </div>
        <button onClick={onListen} className="flex items-center gap-1.5 rounded-full bg-ink-faint px-3 py-1.5 text-sm font-semibold text-ink">
          <Volume2 className="h-4 w-4" aria-hidden="true" /> {T('listenLetter')}
        </button>
      </div>

      <article id="letter-print" className="relative rounded-md border border-line bg-white px-5 pt-7 pb-6 font-serif text-[14.5px] leading-relaxed text-stone-900 shadow-[0_8px_24px_-12px_rgba(31,43,108,0.35)]">
        <div className="absolute inset-x-0 top-0 h-1.5 rounded-t-md bg-ink" aria-hidden="true" />
        {lines.map((l) =>
          l.text ? (
            <p key={l.key} className={l.key === 'subject' ? 'font-semibold' : ''}>
              {l.text.split(BLANK).map((part, i, arr) => (
                <span key={i}>
                  {part}
                  {i < arr.length - 1 && <span className="blank inline-block w-24 align-baseline">&nbsp;</span>}
                </span>
              ))}
            </p>
          ) : (
            <div key={l.key} className="h-3" />
          ),
        )}
      </article>

      <ul className="space-y-1 text-[13px] text-stone-600">
        {hasBlank && <li className="flex gap-1.5"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />{T('blankNote')}</li>}
        <li className="flex gap-1.5"><Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" />{T('verify')}</li>
      </ul>
    </section>
  )
}

// Where to go, what to carry, and how to get the letter printed.
export function DonePanel({ type, S, T, lines }) {
  const [ticked, setTicked] = useState({})
  return (
    <section className="space-y-3">
      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink-soft"><Building2 className="h-4 w-4" aria-hidden="true" />{T('officeTitle')}</p>
        <p className="mt-1 text-lg font-bold text-ink">{type.office[S.lang]}</p>
        {type.note && <p className="mt-2 rounded-lg bg-marigold-soft px-3 py-2 text-sm">{type.note[S.lang]}</p>}
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink-soft"><ClipboardList className="h-4 w-4" aria-hidden="true" />{T('docsTitle')}</p>
        <ul className="mt-2 space-y-1.5">
          {type.docs.map((doc, i) => (
            <li key={doc.en}>
              <button onClick={() => setTicked((x) => ({ ...x, [i]: !x[i] }))} aria-pressed={Boolean(ticked[i])}
                className="flex w-full items-center gap-3 rounded-lg px-1 py-1 text-left text-[16px]">
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${ticked[i] ? 'border-leaf bg-leaf text-white' : 'border-line'}`}>
                  {ticked[i] && <Check className="h-4 w-4" strokeWidth={3} />}
                </span>
                <span className={ticked[i] ? 'text-stone-400 line-through' : ''}>{doc[S.lang]}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex gap-1.5 text-[13px] text-stone-600"><ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{type.escalation[S.lang] ?? type.escalation.en}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <a href={`https://wa.me/?text=${encodeURIComponent(toPlainText(lines))}`} target="_blank" rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#1fa855] py-3.5 font-bold text-white">
          <MessageCircle className="h-5 w-5" aria-hidden="true" /> {T('whatsapp')}
        </a>
        <button onClick={() => window.print()} className="flex items-center justify-center gap-2 rounded-2xl bg-ink py-3.5 font-bold text-white">
          <Printer className="h-5 w-5" aria-hidden="true" /> {T('print')}
        </button>
      </div>
    </section>
  )
}
