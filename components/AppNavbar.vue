<script setup lang="ts">
import { ShoppingBag, Menu, X } from 'lucide-vue-next'

const cartStore = useCartStore()
const isMenuOpen = ref(false)
const isScrolled = ref(false)
const { y } = useWindowScroll()

watch(y, val => { isScrolled.value = val > 80 })
</script>

<template>
  <header
    class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
    :class="isScrolled ? 'bg-brand-light shadow-sm' : 'bg-brand-light/80 backdrop-blur-sm'"
  >
    <nav
      class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
      role="navigation"
      aria-label="Navigation principale"
    >
      <a href="#" class="flex items-center gap-3 group">
        <NuxtImg
          src="/images/logo.jpg"
          alt="SB Luxury logo"
          class="h-10 w-10 object-contain"
          loading="eager"
        />
        <span class="font-display text-brand-primary font-bold text-lg tracking-widest hidden sm:block group-hover:text-brand-secondary transition-colors">
          SB LUXURY ®
        </span>
      </a>

      <div class="hidden md:flex items-center gap-8">
        <a href="#" class="font-body text-sm text-brand-primary hover:text-brand-secondary transition-colors tracking-wide">Accueil</a>
        <a href="#collections" class="font-body text-sm text-brand-primary hover:text-brand-secondary transition-colors tracking-wide">Collections</a>
        <a href="#a-propos" class="font-body text-sm text-brand-primary hover:text-brand-secondary transition-colors tracking-wide">À Propos</a>
        <a href="#contact" class="font-body text-sm text-brand-primary hover:text-brand-secondary transition-colors tracking-wide">Contact</a>
      </div>

      <div class="flex items-center gap-3">
        <button
          class="relative p-2 text-brand-primary hover:text-brand-secondary transition-colors"
          aria-label="Ouvrir le panier"
          @click="cartStore.isDrawerOpen = true"
        >
          <ShoppingBag :size="22" />
          <Transition name="bounce">
            <span
              v-if="cartStore.count > 0"
              class="absolute -top-0.5 -right-0.5 bg-brand-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold leading-none"
            >{{ cartStore.count }}</span>
          </Transition>
        </button>

        <a
          href="#collections"
          class="hidden md:inline-block bg-brand-primary text-white font-body text-sm font-semibold px-5 py-2 hover:bg-brand-secondary transition-colors tracking-wide"
        >
          Boutique
        </a>

        <button
          class="md:hidden p-2 text-brand-primary hover:text-brand-secondary transition-colors"
          :aria-label="isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
          @click="isMenuOpen = !isMenuOpen"
        >
          <Transition name="rotate" mode="out-in">
            <X v-if="isMenuOpen" :key="'close'" :size="22" />
            <Menu v-else :key="'open'" :size="22" />
          </Transition>
        </button>
      </div>
    </nav>

    <Transition name="slide-down">
      <div
        v-if="isMenuOpen"
        class="md:hidden bg-brand-light border-t border-brand-accent/30 px-6 py-5 flex flex-col gap-5"
      >
        <a href="#" class="font-body text-sm text-brand-primary hover:text-brand-secondary transition-colors tracking-wide" @click="isMenuOpen = false">Accueil</a>
        <a href="#collections" class="font-body text-sm text-brand-primary hover:text-brand-secondary transition-colors tracking-wide" @click="isMenuOpen = false">Collections</a>
        <a href="#a-propos" class="font-body text-sm text-brand-primary hover:text-brand-secondary transition-colors tracking-wide" @click="isMenuOpen = false">À Propos</a>
        <a href="#contact" class="font-body text-sm text-brand-primary hover:text-brand-secondary transition-colors tracking-wide" @click="isMenuOpen = false">Contact</a>
        <a
          href="#collections"
          class="bg-brand-primary text-white font-body text-sm font-semibold px-5 py-2.5 text-center tracking-wide"
          @click="isMenuOpen = false"
        >Boutique</a>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.slide-down-enter-active, .slide-down-leave-active { transition: all 0.25s ease; }
.slide-down-enter-from, .slide-down-leave-to { opacity: 0; transform: translateY(-8px); }

.rotate-enter-active, .rotate-leave-active { transition: all 0.15s ease; }
.rotate-enter-from, .rotate-leave-to { opacity: 0; transform: rotate(90deg) scale(0.8); }

.bounce-enter-active { animation: bounceIn 0.3s ease; }
@keyframes bounceIn {
  0%   { transform: scale(0); }
  60%  { transform: scale(1.2); }
  100% { transform: scale(1); }
}
</style>
