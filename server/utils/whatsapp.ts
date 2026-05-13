export async function sendWhatsApp(message: string): Promise<void> {
  const config = useRuntimeConfig()
  const token = config.whatsappToken as string
  const phoneId = config.whatsappPhoneId as string
  const to = config.whatsappTo as string

  if (!token || !phoneId || !to) {
    console.log('[WhatsApp] Credentials not configured — skipping')
    return
  }

  try {
    await $fetch(`https://graph.facebook.com/v17.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: message },
      },
    })
  }
  catch (err) {
    console.error('[WhatsApp] Failed to send message:', err)
  }
}
