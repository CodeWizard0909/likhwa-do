# Likhwa Do · लिखवा दो

**Say your problem. Get the formal application. Hear it before you sign.**

Likhwa Do is a voice-first application writer for people in India who can explain a problem clearly but cannot write a formal letter to a government office or bank. Today they pay ₹30–150 at a typing counter outside the tehsil, lose half a day, and sign a letter they cannot read.

With Likhwa Do you tap a button and speak, the way you send a WhatsApp voice note. It asks only for what is missing (at most four short questions), reads every number back digit by digit, writes the letter in standard Indian format, reads it back aloud, takes corrections by voice, and tells you which office to go to and which papers to carry.

## Run it

```bash
docker compose up --build
```

Open **http://localhost:3000**. No keys and no `.env` are needed. The full flow runs on built-in rules.

Optional: copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY`. The AI then writes smoother problem and request sentences. Everything else stays the same.

Without Docker: `npm install && npm run build && npm start`. For development, run `npm start` and `npm run dev` together.

Tests: `npm test`

> Voice input uses the browser's speech recognition. Use **Chrome** (desktop or Android). It works on `localhost` and on HTTPS. On a plain `http://` LAN address the browser blocks the microphone, and the app falls back to typing.

## The flow

1. Choose a language (Hindi is the default; also Marathi, Tamil, Bengali, English) and **hold the mic** to speak: *"मेरी विधवा पेंशन अप्रैल से नहीं आई, बैंक वाले कहते हैं विभाग से पूछो"*
2. *"I understood your pension has stopped. Is that right?"* → yes / no
3. Only what is missing: one question about the problem itself (for example "since which month?" or "what is wrong on the card?"), then name, village and district, and the ID number.
4. Every number is read back digit by digit and needs a yes. After two misses it asks for slow digits.
5. The letter appears as a paper card (Hindi or English) and is read aloud, or summarised in your language if the letter is in another language.
6. Say a correction: *"गाँव रामपुर है, रामपुरा नहीं"*. Only that line is changed and read back.
7. It tells you the office and the documents to carry, then shows **Share on WhatsApp** (send to any print shop) and **Print / PDF**.

Five letters: **pension stopped**, **ration card correction**, **wrong electricity bill**, **bank account frozen**, **school certificate**.

## Safety rules built into the code

- **The officer, office, documents and escalation route come only from a fixed table** ([src/letterTypes.js](src/letterTypes.js)), never from the AI. The values are samples marked *verify per state*.
- **Nothing is invented.** Anything the user did not say becomes a yellow blank line to fill by hand. The AI's output is filtered ([`filterAi`](src/extract.js)): a name, place or number is kept only if it appears in the user's own words, and a sentence containing a number the user never said is thrown away.
- **The user's own words are quoted in the letter** ("In my own words: …").
- **Unsure means ask.** Low recognition confidence → "I heard X, is that right?". A mixed yes/no answer → asked again, never guessed.
- **Nothing is stored.** No database, no audio kept, no login. Closing the tab forgets everything. The server never logs what the user said.

## How it's built

| Piece | File |
|---|---|
| Speech: `listen()` / `speak()`. The only file that touches browser speech, so an Indic speech service (Sarvam, Bhashini) can replace it | [src/speech.js](src/speech.js) |
| Conversation flow and screen: one question at a time, "hear again", icon progress steps, big ✓/✗, letter tiles | [src/App.jsx](src/App.jsx) |
| Letter sheet, office card and documents checklist | [src/LetterView.jsx](src/LetterView.jsx) |
| Understanding speech without AI: letter type, digits and digit words in five languages, yes/no, gender, month, name, place, spoken corrections | [src/extract.js](src/extract.js) |
| The letter in standard Indian format, with correct Hindi grammatical gender | [src/letter.js](src/letter.js) |
| What the app says, in five languages | [src/i18n.js](src/i18n.js) |
| Optional AI call and static server (Node built-ins only) | [server.js](server.js) |

Stack: React + Vite + Tailwind. Node 22. Claude Haiku is optional.

## What it depends on, and what happens if it breaks

| Dependency | If it gets costly or stops |
|---|---|
| Browser speech recognition and voices (free, in Chrome) | Typing fallback is always there. `speech.js` is the swap point for Sarvam or Bhashini speech. |
| Claude AI (optional) | The app runs fully on built-in rules. The AI only polishes two sentences. |
| Office and document table | Plain data. It needs verifying per state before launch. |

## Known limits (prototype)

- Letters are written in Hindi or English. Marathi, Tamil and Bengali users hear a spoken summary in their language. Letters in those languages come in Round 3.
- Marathi, Tamil and Bengali phrases need a native speaker's review.
- Voice quality depends on which voices the phone has installed.
- The office and document table holds sample values (UP, Maharashtra and West Bengal examples) and must be verified for each state.
