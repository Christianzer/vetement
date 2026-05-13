import db from '~/server/utils/db'
import { requireAdminAuth } from '~/server/utils/auth'

const VALID_STATUSES = ['pending', 'confirmed', 'delivered']

export default defineEventHandler(async (event) => {
  requireAdminAuth(event)

  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const { status } = body

  if (!VALID_STATUSES.includes(status)) {
    throw createError({ statusCode: 400, statusMessage: 'Statut invalide' })
  }

  const result = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id)
  if (result.changes === 0) throw createError({ statusCode: 404, statusMessage: 'Commande introuvable' })

  return { success: true }
})
