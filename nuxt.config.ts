export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxt/image',
    '@vueuse/nuxt',
    '@nuxtjs/google-fonts',
    '@pinia/nuxt',
    '@vite-pwa/nuxt',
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
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'apple-mobile-web-app-title', content: 'SB Luxury' },
        { name: 'theme-color', content: '#0D1E3A' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/pwa-192.png' },
        { rel: 'apple-touch-icon', href: '/pwa-192.png' },
      ],
    },
  },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'SB Luxury',
      short_name: 'SB Luxury',
      description: 'Mode masculine premium — Style, Prestige & Authenticité',
      theme_color: '#0D1E3A',
      background_color: '#F5F7FA',
      display: 'standalone',
      orientation: 'portrait',
      start_url: '/',
      icons: [
        { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      navigateFallback: '/',
      navigateFallbackDenylist: [/^\/admin/],
      globPatterns: ['**/*.{js,css,html,png,svg,ico,webp}'],
      runtimeCaching: [
        {
          urlPattern: /^\/images\/.*/i,
          handler: 'CacheFirst',
          options: {
            cacheName: 'sb-product-images',
            expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 },
            cacheableResponse: { statuses: [0, 200] },
          },
        },
        {
          urlPattern: /^\/api\/products.*/i,
          handler: 'NetworkFirst',
          options: {
            cacheName: 'sb-api-products',
            expiration: { maxEntries: 20, maxAgeSeconds: 60 * 5 },
            cacheableResponse: { statuses: [0, 200] },
          },
        },
      ],
    },
    devOptions: {
      enabled: true,
      type: 'module',
    },
  },
})
