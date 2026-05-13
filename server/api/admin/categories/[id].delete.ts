import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler((event) => {
  requireAdminAuth(event)
  const id = getRouterParam(event, 'id')

  const { count } = db.prepare(
    'SELECT COUNT(*) as count FROM products WHERE category_id = ?'
  ).get(id) as { count: number }

  if (count > 0) {
    throw createError({ statusCode: 409, message: `Impossible : ${count} produit(s) utilisent cette catégorie` })
  }

  db.prepare('DELETE FROM categories WHERE id = ?').run(id)
  return { ok: true }
})
