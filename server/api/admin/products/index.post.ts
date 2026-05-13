import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  requireAdminAuth(event)
  const { name, category_id, price, image, badge, description } =
    await readBody<{ name: string; category_id: number; price: number; image?: string; badge?: string; description?: string }>(event)

  if (!name?.trim() || !category_id || !price) {
    throw createError({ statusCode: 400, message: 'Champs requis manquants' })
  }

  const result = db.prepare(
    'INSERT INTO products (name, category_id, price, image, badge, description) VALUES (?,?,?,?,?,?)'
  ).run(name.trim(), category_id, price, image ?? null, badge || null, description ?? null)

  return { id: result.lastInsertRowid }
})
