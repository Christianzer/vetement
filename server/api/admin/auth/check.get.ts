import { requireAdminAuth } from '~/server/utils/auth'

export default defineEventHandler((event) => {
  requireAdminAuth(event)
  return { ok: true }
})
