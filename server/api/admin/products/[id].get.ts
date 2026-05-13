import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler((event) => {
  requireAdminAuth(event)
  const id = getRouterParam(event, 'id')
  const product = db.prepare(`
    SELECT p.*, c.name AS category
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = ?
  `).get(id)
  if (!product) throw createError({ statusCode: 404, message: 'Produit introuvable' })
  return product
})
