import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler((event) => {
  requireAdminAuth(event)
  return db.prepare(`
    SELECT s.product_id, p.name AS product_name, s.size, s.color, s.quantity
    FROM stock s
    JOIN products p ON s.product_id = p.id
    WHERE s.quantity > 0 AND s.quantity < 5
    ORDER BY s.quantity ASC, p.name
  `).all()
})
