import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

interface StockEntry { size: string; color: string; quantity: number }

export default defineEventHandler(async (event) => {
  requireAdminAuth(event)
  const productId = getRouterParam(event, 'productId')
  const { entries } = await readBody<{ entries: StockEntry[] }>(event)

  const upsert = db.prepare(`
    INSERT INTO stock (product_id, size, color, quantity, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(product_id, size, color)
    DO UPDATE SET quantity = excluded.quantity, updated_at = excluded.updated_at
  `)

  const upsertAll = db.transaction((rows: StockEntry[]) => {
    for (const row of rows) upsert.run(productId, row.size, row.color, row.quantity)
  })

  upsertAll(entries)
  return { ok: true }
})
