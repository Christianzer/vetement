import db from '~/server/utils/db'

export default defineEventHandler((event) => {
  const token = getCookie(event, 'admin_session')
  if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token)
  deleteCookie(event, 'admin_session', { path: '/' })
  return { ok: true }
})
