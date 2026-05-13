import type { H3Event } from 'h3'
import db from './db'

export function requireAdminAuth(event: H3Event) {
  const token = getCookie(event, 'admin_session')
  if (!token) throw createError({ statusCode: 401, message: 'Non autorisé' })

  const session = db.prepare(
    "SELECT id FROM sessions WHERE token = ? AND expires_at > datetime('now')"
  ).get(token)

  if (!session) throw createError({ statusCode: 401, message: 'Session expirée' })
}
