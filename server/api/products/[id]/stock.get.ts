import db from '~/server/utils/db'

export default defineEventHandler((event) => {
  const productId = Number(getRouterParam(event, 'id'))
  if (isNaN(productId)) throw createError({ statusCode: 400, statusMessage: 'Invalid product ID' })

  const rows = db.prepare(`
    SELECT size, color, quantity
    FROM stock
    WHERE product_id = ? AND quantity > 0
    ORDER BY color, size
  `).all(productId) as Array<{ size: string; color: string; quantity: number }>

  return rows
})
