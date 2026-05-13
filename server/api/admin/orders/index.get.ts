import db from '~/server/utils/db'
import { requireAdminAuth } from '~/server/utils/auth'

const LIMIT = 15

export default defineEventHandler((event) => {
  requireAdminAuth(event)

  const query  = getQuery(event)
  const page   = Math.max(1, Number(query.page) || 1)
  const status = String(query.status || '')
  const search = String(query.search || '').trim()
  const offset = (page - 1) * LIMIT

  const conditions: string[] = []
  const params: unknown[] = []

  if (status) {
    conditions.push('o.status = ?')
    params.push(status)
  }
  if (search) {
    const like = `%${search}%`
    conditions.push('(o.order_ref LIKE ? OR o.first_name LIKE ? OR o.last_name LIKE ? OR o.phone LIKE ?)')
    params.push(like, like, like, like)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const total = (db.prepare(`
    SELECT COUNT(*) as c FROM orders o ${where}
  `).get(...params as []) as { c: number }).c

  const data = db.prepare(`
    SELECT o.*, COUNT(oi.id) as item_count
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    ${where}
    GROUP BY o.id
    ORDER BY o.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params as [], LIMIT, offset)

  return { data, total, page, totalPages: Math.ceil(total / LIMIT) }
})
