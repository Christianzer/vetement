import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

const LIMIT = 10

export default defineEventHandler((event) => {
  requireAdminAuth(event)

  const query  = getQuery(event)
  const page   = Math.max(1, Number(query.page) || 1)
  const search = String(query.search || '').trim()
  const offset = (page - 1) * LIMIT

  const conditions: string[] = []
  const params: unknown[] = []

  if (search) {
    const like = `%${search}%`
    conditions.push('(p.name LIKE ? OR c.name LIKE ?)')
    params.push(like, like)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const total = (db.prepare(`
    SELECT COUNT(*) as c
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ${where}
  `).get(...params as []) as { c: number }).c

  const data = db.prepare(`
    SELECT p.id, p.name, c.name AS category, p.category_id, p.price, p.image, p.badge, p.description
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ${where}
    ORDER BY p.id
    LIMIT ? OFFSET ?
  `).all(...params as [], LIMIT, offset)

  return { data, total, page, totalPages: Math.ceil(total / LIMIT) }
})
