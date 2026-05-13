import nodemailer from 'nodemailer'
import db from '~/server/utils/db'
import { sendWhatsApp } from '~/server/utils/whatsapp'

interface CheckoutItem {
  productId: number
  name: string
  qty: number
  price: number
  size?: string
  color?: string
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)
  const { customer, items, total } = body as {
    customer: {
      firstName: string
      lastName?: string
      phone: string
      city?: string
      address: string
      notes?: string
    }
    items: CheckoutItem[]
    total: number
  }

  if (!customer?.firstName || !customer?.phone || !customer?.address) {
    throw createError({ statusCode: 400, statusMessage: 'Informations client incomplètes' })
  }

  const orderRef = `CFI-${Date.now()}`

  // Save to DB
  const insertOrder = db.prepare(`
    INSERT INTO orders (order_ref, first_name, last_name, phone, city, address, notes, total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, product_name, size, color, qty, price)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)

  const saveOrder = db.transaction(() => {
    const result = insertOrder.run(
      orderRef,
      customer.firstName,
      customer.lastName ?? null,
      customer.phone,
      customer.city ?? null,
      customer.address,
      customer.notes ?? null,
      total,
    )
    const orderId = result.lastInsertRowid as number
    for (const item of items) {
      insertItem.run(orderId, item.productId, item.name, item.size ?? null, item.color ?? null, item.qty, item.price)
    }
  })

  saveOrder()

  // Build email HTML
  const itemsRows = items.map(item => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #F5E6C0;">${item.name}${item.size || item.color ? ` <span style="color:#888;font-size:11px">(${[item.color, item.size].filter(Boolean).join(' / ')})</span>` : ''}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #F5E6C0;text-align:center;">${item.qty}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #F5E6C0;text-align:right;">${(item.price * item.qty).toLocaleString('fr-FR')} FCFA</td>
    </tr>
  `).join('')

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;color:#1A1A1A;background:#fff;padding:32px;">
<div style="max-width:600px;margin:0 auto;">
  <h1 style="font-size:22px;color:#C9A84C;letter-spacing:2px;margin-bottom:4px;">CASUAL F&amp;I ®</h1>
  <p style="color:#aaa;font-size:12px;margin-bottom:28px;text-transform:uppercase;letter-spacing:1px;">Nouvelle commande</p>

  <div style="background:#F9F6F0;border-radius:8px;padding:16px 20px;margin-bottom:24px;border-left:4px solid #C9A84C;">
    <p style="font-size:11px;color:#C9A84C;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px;">N° de commande</p>
    <p style="font-size:22px;font-weight:bold;margin:0;color:#0A0A0A;">${orderRef}</p>
  </div>

  <h3 style="font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#aaa;margin-bottom:10px;">Informations client</h3>
  <table style="width:100%;margin-bottom:24px;border-collapse:collapse;">
    <tr><td style="padding:5px 0;font-size:12px;color:#888;width:110px;">Nom</td><td style="font-size:14px;font-weight:600;">${customer.firstName} ${customer.lastName ?? ''}</td></tr>
    <tr><td style="padding:5px 0;font-size:12px;color:#888;">Téléphone</td><td style="font-size:14px;">${customer.phone}</td></tr>
    <tr><td style="padding:5px 0;font-size:12px;color:#888;">Ville</td><td style="font-size:14px;">${customer.city ?? ''}</td></tr>
    <tr><td style="padding:5px 0;font-size:12px;color:#888;">Adresse</td><td style="font-size:14px;">${customer.address}</td></tr>
    ${customer.notes ? `<tr><td style="padding:5px 0;font-size:12px;color:#888;">Notes</td><td style="font-size:14px;">${customer.notes}</td></tr>` : ''}
  </table>

  <h3 style="font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#aaa;margin-bottom:10px;">Articles commandés</h3>
  <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
    <thead>
      <tr style="background:#F5E6C0;">
        <th style="padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Article</th>
        <th style="padding:10px 12px;text-align:center;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Qté</th>
        <th style="padding:10px 12px;text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Sous-total</th>
      </tr>
    </thead>
    <tbody>${itemsRows}</tbody>
  </table>
  <div style="text-align:right;padding:14px 0 0;border-top:2px solid #C9A84C;">
    <span style="font-size:13px;color:#888;margin-right:16px;">TOTAL</span>
    <span style="font-size:22px;font-weight:bold;color:#C9A84C;">${(total as number).toLocaleString('fr-FR')} FCFA</span>
  </div>

  <p style="font-size:11px;color:#ccc;margin-top:36px;text-align:center;border-top:1px solid #f0f0f0;padding-top:16px;">
    © ${new Date().getFullYear()} Casual F&amp;I ® — Tous droits réservés
  </p>
</div>
</body></html>`

  if (config.smtpHost && config.orderEmail) {
    const transporter = nodemailer.createTransport({
      host: config.smtpHost as string,
      port: Number(config.smtpPort) || 587,
      secure: false,
      auth: { user: config.smtpUser as string, pass: config.smtpPass as string },
    })
    await transporter.sendMail({
      from: `"Casual F&I ® Boutique" <${config.smtpUser}>`,
      to: config.orderEmail as string,
      subject: `🛍️ Nouvelle commande ${orderRef} — ${customer.firstName} ${customer.lastName ?? ''}`,
      html,
    })
  }

  // Build and send WhatsApp message
  const articleLines = items.map((item) => {
    const variant = [item.color, item.size].filter(Boolean).join(' / ')
    return `• ${item.name}${variant ? ` (${variant})` : ''} × ${item.qty} — ${(item.price * item.qty).toLocaleString('fr-FR')} FCFA`
  }).join('\n')

  const whatsappMsg = `🛍️ NOUVELLE COMMANDE — ${orderRef}

👤 ${customer.firstName} ${customer.lastName ?? ''} | ${customer.phone}
📍 ${customer.city ?? ''} — ${customer.address}${customer.notes ? `\n📝 ${customer.notes}` : ''}

📦 Articles :
${articleLines}

💰 TOTAL : ${(total as number).toLocaleString('fr-FR')} FCFA`

  await sendWhatsApp(whatsappMsg)

  return { orderId: orderRef, success: true }
})
