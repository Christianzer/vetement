import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import https from 'node:https'
import sharp from 'sharp'
import { randomUUID } from 'node:crypto'
import { getRequestIP } from 'h3'
import db from '~/server/utils/db'

const FASHN_API_HOST = 'api.fashn.ai'
const FASHN_API_BASE = '/v1'
const POLL_INTERVAL_MS = 2000
const POLL_TIMEOUT_MS = 120_000

const CATEGORY_MAP: Record<string, string> = {
  'Ensembles': 'auto',
  'Vestes & Overshirts': 'tops',
}

function httpsRequest(options: https.RequestOptions, body: string): Promise<{ status: number; data: string }> {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => chunks.push(chunk))
      res.on('end', () => resolve({ status: res.statusCode ?? 0, data: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('error', reject)
    req.setTimeout(30_000, () => { req.destroy(new Error('Request timeout')) })
    req.write(body, 'utf8')
    req.end()
  })
}

async function fashnGet(path: string, apiKey: string): Promise<{ status: number; data: string }> {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: FASHN_API_HOST,
      path: FASHN_API_BASE + path,
      method: 'GET',
      headers: { Authorization: `Bearer ${apiKey}` },
    }, (res) => {
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => chunks.push(chunk))
      res.on('end', () => resolve({ status: res.statusCode ?? 0, data: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('error', reject)
    req.setTimeout(15_000, () => { req.destroy(new Error('GET timeout')) })
    req.end()
  })
}

async function pollResult(predictionId: string, apiKey: string): Promise<string> {
  const start = Date.now()

  while (Date.now() - start < POLL_TIMEOUT_MS) {
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS))

    const { status, data } = await fashnGet(`/status/${predictionId}`, apiKey)

    if (status < 200 || status >= 300) {
      throw new Error(`Erreur polling FASHN: ${status}`)
    }

    const parsed = JSON.parse(data) as {
      id: string
      status: 'starting' | 'in_queue' | 'processing' | 'completed' | 'failed'
      output?: string[]
      error?: string | null
    }

    if (parsed.status === 'completed') {
      const url = parsed.output?.[0]
      if (!url) throw new Error('Aucune image générée')
      return url
    }

    if (parsed.status === 'failed') {
      throw new Error(parsed.error ?? 'Échec de la génération')
    }
  }

  throw new Error('Délai dépassé — réessayez')
}

function updateTryonUsedCookie(event: Parameters<typeof setCookie>[0], productId: number, resultUrl: string) {
  const raw = getCookie(event, 'tryon_used') ?? '{}'
  let used: Record<string, string> = {}
  try { used = JSON.parse(raw) } catch {}
  used[String(productId)] = resultUrl
  setCookie(event, 'tryon_used', JSON.stringify(used), {
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
    httpOnly: false,
    sameSite: 'strict',
  })
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)
  const { personImageBase64, garmentImagePath, garmentDescription, garmentCategory, productId } = body

  if (!garmentImagePath) {
    throw createError({ statusCode: 400, statusMessage: 'Images manquantes' })
  }

  // Resolve or create visitor session cookie
  let visitorSid = getCookie(event, 'tryon_sid')
  if (!visitorSid) {
    visitorSid = randomUUID()
    setCookie(event, 'tryon_sid', visitorSid, {
      maxAge: 60 * 60 * 24 * 365,
      path: '/',
      httpOnly: true,
      sameSite: 'strict',
    })
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'

  // Check cache
  if (productId) {
    const existing = db.prepare(
      'SELECT result_url FROM tryon_attempts WHERE visitor_sid = ? AND product_id = ?',
    ).get(visitorSid, productId) as { result_url: string } | undefined

    if (existing) {
      console.log(`[TryOn] Cache hit — visitor ${visitorSid.slice(0, 8)} product ${productId}`)
      updateTryonUsedCookie(event, productId, existing.result_url)
      return { resultUrl: existing.result_url, cached: true }
    }
  }

  if (!personImageBase64) {
    throw createError({ statusCode: 400, statusMessage: 'Images manquantes' })
  }

  if (typeof personImageBase64 === 'string' && personImageBase64.length > 7 * 1024 * 1024) {
    throw createError({ statusCode: 413, statusMessage: 'Image trop volumineuse (max 5 MB)' })
  }

  const apiKey = config.fashnApiKey as string
  if (!apiKey) {
    throw createError({ statusCode: 500, statusMessage: 'Clé API FASHN non configurée' })
  }

  async function toCompressedDataUrl(input: Buffer | string): Promise<string> {
    const buf = typeof input === 'string'
      ? Buffer.from(input.replace(/^data:image\/\w+;base64,/, ''), 'base64')
      : input
    const compressed = await sharp(buf)
      .resize({ width: 1024, height: 1024, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer()
    return `data:image/jpeg;base64,${compressed.toString('base64')}`
  }

  const personDataUrl = await toCompressedDataUrl(personImageBase64)

  const imageName = garmentImagePath.split('/').pop() ?? 'image.jpg'
  const garmentRaw = readFileSync(join(process.cwd(), 'public', 'images', imageName))
  const garmentDataUrl = await toCompressedDataUrl(garmentRaw)

  const requestBody = JSON.stringify({
    model_name: 'tryon-v1.6',
    inputs: {
      model_image: personDataUrl,
      garment_image: garmentDataUrl,
      category: CATEGORY_MAP[garmentCategory] ?? 'auto',
      mode: 'quality',
      garment_photo_type: 'auto',
      num_samples: 1,
      seed: 42,
    },
  })

  const bodyBytes = Buffer.byteLength(requestBody, 'utf8')
  console.log(`[FASHN] POST /run — payload ${(bodyBytes / 1024).toFixed(1)} KB`)

  const { status: runStatus, data: runData } = await httpsRequest(
    {
      hostname: FASHN_API_HOST,
      path: `${FASHN_API_BASE}/run`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': bodyBytes,
      },
    },
    requestBody,
  )

  if (runStatus < 200 || runStatus >= 300) {
    console.error('[FASHN] Erreur', runStatus, runData)
    let detail = 'Erreur FASHN API'
    try { detail = (JSON.parse(runData) as { detail?: string }).detail ?? detail } catch {}
    throw createError({ statusCode: runStatus, statusMessage: detail })
  }

  const { id } = JSON.parse(runData) as { id: string }
  console.log(`[FASHN] prediction id: ${id}`)

  const resultUrl = await pollResult(id, apiKey)

  // Save to cache
  if (productId) {
    try {
      db.prepare(
        'INSERT OR IGNORE INTO tryon_attempts (visitor_sid, ip, product_id, result_url) VALUES (?, ?, ?, ?)',
      ).run(visitorSid, ip, productId, resultUrl)
      updateTryonUsedCookie(event, productId, resultUrl)
    }
    catch (err) {
      console.error('[TryOn] Failed to save attempt:', err)
    }
  }

  return { resultUrl, cached: false }
})
