import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler((event) => {
  requireAdminAuth(event)

  return db.prepare(`
    SELECT o.id, o.order_ref, o.first_name, o.last_name, o.total, o.status, o.created_at,
           COUNT(oi.id) as item_count
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    GROUP BY o.id
    ORDER BY o.created_at DESC
    LIMIT 6
  `).all()
})
