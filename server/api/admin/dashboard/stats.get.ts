import { requireAdminAuth } from '~/server/utils/auth'
import db from '~/server/utils/db'

export default defineEventHandler((event) => {
  requireAdminAuth(event)

  const products    = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c
  const categories  = (db.prepare('SELECT COUNT(*) as c FROM categories').get() as { c: number }).c
  const outOfStock  = (db.prepare('SELECT COUNT(*) as c FROM stock WHERE quantity = 0').get() as { c: number }).c
  const lowStockCnt = (db.prepare('SELECT COUNT(*) as c FROM stock WHERE quantity > 0 AND quantity < 5').get() as { c: number }).c

  const totalOrders     = (db.prepare('SELECT COUNT(*) as c FROM orders').get() as { c: number }).c
  const pendingOrders   = (db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'pending'").get() as { c: number }).c
  const confirmedOrders = (db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'confirmed'").get() as { c: number }).c
  const deliveredOrders = (db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'delivered'").get() as { c: number }).c

  return { products, categories, outOfStock, lowStockCnt, totalOrders, pendingOrders, confirmedOrders, deliveredOrders }
})
