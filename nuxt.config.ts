export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxt/image',
    '@vueuse/nuxt',
    '@nuxtjs/google-fonts',
    '@pinia/nuxt',
  ],
  googleFonts: {
    families: {
      'Cinzel':             [400, 700],
      'Raleway':            [300, 400, 600, 700],
      'Cormorant+Garamond': [400],
    },
  },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    replicateApiToken: process.env.REPLICATE_API_TOKEN,
    fashnApiKey:       process.env.FASHN_API_KEY,
    smtpHost:          process.env.SMTP_HOST,
    smtpPort:          process.env.SMTP_PORT,
    smtpUser:          process.env.SMTP_USER,
    smtpPass:          process.env.SMTP_PASS,
    orderEmail:        process.env.ORDER_EMAIL,
    adminUser:         process.env.ADMIN_USER,
    adminPass:         process.env.ADMIN_PASS,
    whatsappToken:     process.env.WHATSAPP_TOKEN,
    whatsappPhoneId:   process.env.WHATSAPP_PHONE_ID,
    whatsappTo:        process.env.WHATSAPP_TO,
  },
  app: {
    head: {
      title: 'SB Luxury ® — Mode Premium',
      meta: [
        { name: 'description', content: 'Découvrez les collections exclusives SB Luxury ®. Mode masculine premium — Style, Prestige & Authenticité.' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },
})
