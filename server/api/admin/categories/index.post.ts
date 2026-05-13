import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  requireAdminAuth(event)
  const { name } = await readBody<{ name: string }>(event)
  if (!name?.trim()) throw createError({ statusCode: 400, message: 'Nom requis' })

  try {
    const result = db.prepare('INSERT INTO categories (name) VALUES (?)').run(name.trim())
    return { id: result.lastInsertRowid }
  } catch {
    throw createError({ statusCode: 409, message: 'Cette catégorie existe déjà' })
  }
})
