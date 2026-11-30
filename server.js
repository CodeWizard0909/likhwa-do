// Serves the built app and one optional AI endpoint. Node built-ins only.
// Starts and works fully without any key; the key only improves the letter's wording.
import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { filterAi } from './src/extract.js'

const PORT = Number(process.env.PORT) || 3000
// A copied .env.example placeholder counts as "not set".
const KEY = process.env.ANTHROPIC_API_KEY?.trim().startsWith('sk-') ? process.env.ANTHROPIC_API_KEY.trim() : ''
const MODEL = process.env.AI_MODEL || 'claude-haiku-5-5'
const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist')
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' }

const PROMPT = `You read a complaint spoken by a citizen in India, transcribed by speech recognition.
It may mix Hindi, Marathi, Tamil, Bengali and English, and may contain transcription errors.
Return ONLY a JSON object with these fields:
type: one of "pension", "ration", "electricity", "bank", "school", or null,
name, gender ("m" | "f" | null), village, district, problem, request, dates (array), numbers (array of digit strings), missing (array of field names),
problem_sentence_hi, problem_sentence_en: one or two formal first-person sentences describing the problem, for a written application,
request_sentence_hi (start with "अतः आपसे निवेदन है कि"), request_sentence_en (start with "I request you to"): one formal sentence with the request.
Rules: use null for anything the person did not say. Never invent names, dates, amounts or numbers.
Never name an officer, office, fee, law or scheme rule. Use correct Hindi grammatical gender when gender is known.`

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

async function readJson(req) {
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 10_000) throw new Error('too large')
  }
  return JSON.parse(raw)
}

async function extract(req, res) {
  if (!KEY) return send(res, 503, { error: 'key not set' })
  let body
  try {
    body = await readJson(req)
  } catch {
    return send(res, 400, { error: 'bad request' })
  }
  const text = typeof body.text === 'string' ? body.text.slice(0, 2000) : ''
  if (!text) return send(res, 400, { error: 'text required' })
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 800, system: PROMPT, messages: [{ role: 'user', content: `Language chosen: ${body.lang}\nThe person said: """${text}"""` }] }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!r.ok) throw new Error(`AI ${r.status}`)
    const data = await r.json()
    const json = data.content?.[0]?.text?.match(/\{[\s\S]*\}/)?.[0]
    return send(res, 200, filterAi(JSON.parse(json), text))
  } catch (err) {
    console.error('extract failed:', err.message) // never log what the user said
    return send(res, 502, { error: 'ai unavailable' })
  }
}

async function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  let file = path.normalize(path.join(DIST, urlPath))
  if (!file.startsWith(DIST)) return send(res, 403, { error: 'forbidden' })
  try {
    if ((await fs.stat(file)).isDirectory()) file = path.join(file, 'index.html')
  } catch {
    file = path.join(DIST, 'index.html') // single-page app fallback
  }
  try {
    const data = await fs.readFile(file)
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' })
    res.end(data)
  } catch {
    res.writeHead(500, { 'content-type': 'text/plain' })
    res.end('App not built. Run: npm run build')
  }
}

http
  .createServer((req, res) => {
    if (req.url === '/api/status') return send(res, 200, { ai: Boolean(KEY) })
    if (req.url === '/api/extract' && req.method === 'POST') return extract(req, res)
    if (req.url.startsWith('/api/')) return send(res, 404, { error: 'not found' })
    return serveStatic(req, res)
  })
  .listen(PORT, () => console.log(`Likhwa Do on http://localhost:${PORT} (AI ${KEY ? 'on' : 'off: key not set'})`))
