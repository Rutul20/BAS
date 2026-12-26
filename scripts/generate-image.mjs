// Generate one image with Nano Banana 3 through the Gemini API.
// Local tool only: never import this from src/, the API key must not reach the site.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, extname, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const MODEL = 'gemini-nano-banana-3'
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
// USD per output image, December 2026: https://aistudio.google.com/docs/pricing
const PRICES = { '1K': 0.0336, '2K': 0.0504, '4K': 0.113, '8K': 0.3402 }
const ASPECTS = ['1:1', '3:2', '2:3', '3:4', '4:3', '1:4', '4:1', '4:5', '5:4', '1:8', '8:1', '9:16', '16:9', '21:9']
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' }

const USAGE = `Usage: npm run image -- "<prompt>" --out <file.png|file.jpg> [options]

  --out <file>       where to save the image (required)
  --ref <file>       PNG or JPEG reference image, repeatable
  --size <size>      ${Object.keys(PRICES).join(', ')} (default 1K)
  --aspect <ratio>   ${ASPECTS.join(', ')} (default 1:1)
  --transparent      transparent background, PNG only
  --force            allow overwriting an existing file
  --help             show this help`

function fail(message) {
  console.error(`Error: ${message}`)
  process.exit(1)
}

function mimeOf(file) {
  return MIME[extname(file).toLowerCase()] ?? fail(`${file} must end in .png, .jpg or .jpeg`)
}

function parseCli() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        out: { type: 'string' },
        ref: { type: 'string', multiple: true, default: [] },
        size: { type: 'string', default: '1K' },
        aspect: { type: 'string', default: '1:1' },
        transparent: { type: 'boolean', default: false },
        force: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
    })
  } catch (error) {
    fail(`${error.message}\n\n${USAGE}`)
  }
}

const { values: opts, positionals } = parseCli()
if (opts.help) {
  console.log(USAGE)
  process.exit(0)
}

// Check everything that can go wrong locally before any money is spent.
const prompt = positionals.join(' ').trim()
if (!prompt || !opts.out) fail(`a prompt and --out are required\n\n${USAGE}`)
const size = opts.size.toUpperCase()
if (!Object.hasOwn(PRICES, size)) fail(`--size must be one of ${Object.keys(PRICES).join(', ')}`)
if (!ASPECTS.includes(opts.aspect)) fail(`--aspect must be one of ${ASPECTS.join(', ')}`)
const out = resolve(opts.out)
const mimeType = mimeOf(out)
if (opts.transparent && mimeType !== 'image/png') fail('--transparent needs a .png output')
if (existsSync(out) && !opts.force) fail(`${opts.out} already exists, pass --force to overwrite it`)

const envFile = fileURLToPath(new URL('../.env', import.meta.url))
if (existsSync(envFile)) process.loadEnvFile(envFile)
const apiKey = process.env.GEMINI_API_KEY?.trim()
if (!apiKey) fail('GEMINI_API_KEY is empty, add your key to .env in the project root')

const references = await Promise.all(
  opts.ref.map(async (file) => ({
    type: 'image',
    mime_type: mimeOf(file),
    data: (await readFile(file).catch((error) => fail(`cannot read ${file}: ${error.message}`))).toString('base64'),
  })),
)
await mkdir(dirname(out), { recursive: true })

console.log(`Model:      ${MODEL}
Prompt:     ${prompt}
References: ${opts.ref.join(', ') || 'none'}
Output:     ${out}${existsSync(out) ? ' (will be overwritten)' : ''}
Format:     ${size}, ${opts.aspect}${opts.transparent ? ', transparent' : ''}
Estimate:   about $${PRICES[size]} plus a small charge for input tokens`)
const rl = createInterface({ input: process.stdin, output: process.stdout })
rl.once('close', () => {
  if (!confirmed) {
    console.log('\nCancelled, nothing was sent.')
    process.exit(1)
  }
})
let confirmed = false
confirmed = /^y(es)?$/i.test((await rl.question('Spend this? (y/N) ')).trim())
rl.close()

// No automatic retries: a retry could charge twice.
const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: {
    'x-goog-api-key': apiKey,
    'Content-Type': 'application/json',
    'Api-Revision': '2026-05-20',
  },
  body: JSON.stringify({
    model: MODEL,
    input: [{ type: 'text', text: prompt }, ...references],
    response_format: {
      type: 'image',
      mime_type: mimeType,
      aspect_ratio: opts.aspect,
      image_size: size,
      ...(opts.transparent && { background: 'transparent' }),
    },
  }),
}).catch((error) => fail(`request failed: ${error.cause?.message ?? error.message}`))

const body = await response.text()
if (!response.ok) fail(`API returned ${response.status}: ${body.slice(0, 1000)}`)

const content = (JSON.parse(body).steps ?? [])
  .filter((step) => step.type === 'model_output')
  .flatMap((step) => step.content ?? [])
const image = content.find((part) => part.type === 'image' && part.data)
if (!image) {
  const text = content.filter((part) => part.type === 'text').map((part) => part.text).join('\n')
  fail(`no image came back. ${text || body.slice(0, 1000)}`)
}

await writeFile(out, Buffer.from(image.data, 'base64'), { flag: opts.force ? 'w' : 'wx' })
console.log(`Saved ${out}`)
