import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  requireAdminAuth(event)
  const id = getRouterParam(event, 'id')
  const { name, category_id, price, image, badge, description } =
    await readBody<{ name: string; category_id: number; price: number; image?: string; badge?: string; description?: string }>(event)

  db.prepare(`
    UPDATE products
    SET name=?, category_id=?, price=?, image=?, badge=?, description=?, updated_at=datetime('now')
    WHERE id=?
  `).run(name, category_id, price, image ?? null, badge || null, description ?? null, id)

  return { ok: true }
})
