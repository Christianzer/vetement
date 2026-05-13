import { randomUUID } from 'crypto'
import db from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody<{ username: string; password: string }>(event)

  if (body.username !== config.adminUser || body.password !== config.adminPass) {
    throw createError({ statusCode: 401, message: 'Identifiants invalides' })
  }

  const token = randomUUID()
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  db.prepare('INSERT INTO sessions (token, expires_at) VALUES (?, ?)').run(token, expiresAt)

  setCookie(event, 'admin_session', token, {
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60,
    path: '/',
  })

  return { ok: true }
})
