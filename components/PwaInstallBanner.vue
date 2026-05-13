<script setup lang="ts">
import { X, Download, Smartphone } from 'lucide-vue-next'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const showBanner = ref(false)
const isIos = ref(false)
let deferredPrompt: BeforeInstallPromptEvent | null = null

onMounted(() => {
  if (localStorage.getItem('pwa-dismissed')) return
  if (window.matchMedia('(display-mode: standalone)').matches) return

  const ua = navigator.userAgent.toLowerCase()
  isIos.value = /iphone|ipad|ipod/.test(ua) && !(window as any).MSStream && !/crios|fxios/.test(ua)

  if (isIos.value) {
    setTimeout(() => { showBanner.value = true }, 4000)
    return
  }

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault()
    deferredPrompt = e
    setTimeout(() => { showBanner.value = true }, 4000)
  })

  window.addEventListener('appinstalled', () => {
    showBanner.value = false
    deferredPrompt = null
  })
})

async function install() {
  if (!deferredPrompt) return
  deferredPrompt.prompt()
  const { outcome } = await deferredPrompt.userChoice
  if (outcome === 'accepted') {
    showBanner.value = false
    localStorage.setItem('pwa-dismissed', '1')
  }
  deferredPrompt = null
}

function dismiss() {
  showBanner.value = false
  localStorage.setItem('pwa-dismissed', '1')
}
</script>

<template>
  <Transition name="banner">
    <div
      v-if="showBanner"
      class="fixed bottom-0 left-0 right-0 z-[80] bg-brand-primary text-white shadow-2xl"
      role="complementary"
      aria-label="Installer l'application"
    >
      <div class="max-w-lg mx-auto px-4 py-4 flex items-start gap-3">
        <div class="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mt-0.5">
          <Smartphone :size="20" class="text-brand-accent" aria-hidden="true" />
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-display font-bold text-sm text-white">Installer SB Luxury</p>

          <p v-if="!isIos" class="font-body text-xs text-white/70 mt-0.5 leading-relaxed">
            Accédez à la boutique depuis votre écran d'accueil, même sans connexion.
          </p>
          <p v-else class="font-body text-xs text-white/70 mt-0.5 leading-relaxed">
            Appuyez sur <strong class="text-white">Partager</strong> puis
            <strong class="text-white">« Sur l'écran d'accueil »</strong> pour installer l'app.
          </p>

          <button
            v-if="!isIos"
            class="mt-2.5 flex items-center gap-1.5 bg-white text-brand-primary font-body font-bold text-xs px-4 py-2 rounded-sm hover:bg-brand-accent transition-colors tracking-wide uppercase"
            @click="install"
          >
            <Download :size="12" aria-hidden="true" />
            Installer
          </button>
        </div>

        <button
          class="flex-shrink-0 p-1.5 text-white/50 hover:text-white transition-colors rounded-full hover:bg-white/10"
          aria-label="Fermer"
          @click="dismiss"
        >
          <X :size="18" />
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.banner-enter-active, .banner-leave-active { transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.banner-enter-from, .banner-leave-to { transform: translateY(100%); }
</style>
