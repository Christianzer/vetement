import db from '~/server/utils/db'

export default defineEventHandler(() => {
  return db.prepare(`
    SELECT p.id, p.name, c.name AS category, p.price, p.image, p.badge, p.description
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY p.id
  `).all()
})
