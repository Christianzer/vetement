import { requireAdminAuth } from '~/server/utils/auth'
import { writeFile } from 'fs/promises'
import { join, extname } from 'path'
import { randomUUID } from 'crypto'

const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.webp']
const MAX_SIZE = 5 * 1024 * 1024

export default defineEventHandler(async (event) => {
  requireAdminAuth(event)

  const parts = await readMultipartFormData(event)
  const file = parts?.find(p => p.name === 'file')

  if (!file?.data) throw createError({ statusCode: 400, message: 'Aucun fichier reçu' })

  const ext = extname(file.filename ?? '').toLowerCase()
  if (!ALLOWED_EXTS.includes(ext)) {
    throw createError({ statusCode: 400, message: 'Format non autorisé (jpg, png, webp)' })
  }
  if (file.data.length > MAX_SIZE) {
    throw createError({ statusCode: 400, message: 'Fichier trop grand (max 5 MB)' })
  }

  const filename = `${Date.now()}-${randomUUID()}${ext}`
  await writeFile(join(process.cwd(), 'public', 'images', filename), file.data)

  return { path: `/images/${filename}` }
})
