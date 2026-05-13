import db from '~/server/utils/db'
import { requireAdminAuth } from '~/server/utils/auth'

export default defineEventHandler((event) => {
  requireAdminAuth(event)

  const id = getRouterParam(event, 'id')

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id)
  if (!order) throw createError({ statusCode: 404, statusMessage: 'Commande introuvable' })

  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id)

  return { ...order as object, items }
})
