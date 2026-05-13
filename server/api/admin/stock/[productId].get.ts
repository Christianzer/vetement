import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler((event) => {
  requireAdminAuth(event)
  const productId = getRouterParam(event, 'productId')
  return db.prepare(
    'SELECT id, size, color, quantity FROM stock WHERE product_id = ? ORDER BY color, size'
  ).all(productId)
})
