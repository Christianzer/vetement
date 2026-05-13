import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler((event) => {
  requireAdminAuth(event)
  const id = getRouterParam(event, 'id')
  db.prepare('DELETE FROM products WHERE id = ?').run(id)
  return { ok: true }
})
