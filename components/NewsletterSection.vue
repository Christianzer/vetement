<script setup lang="ts">
import { Mail, CheckCircle } from 'lucide-vue-next'

const newsletterStore = useNewsletterStore()
</script>

<template>
  <section id="contact" class="bg-brand-pale py-20 px-4 sm:px-6 lg:px-8" aria-label="Newsletter SB Luxury">
    <div class="max-w-2xl mx-auto text-center">
      <div class="w-12 h-12 bg-brand-primary rounded-full flex items-center justify-center mx-auto mb-6">
        <Mail :size="22" class="text-white" aria-hidden="true" />
      </div>
      <h2 class="font-display text-3xl sm:text-4xl font-bold text-brand-primary mb-3">
        Rejoignez l'univers<br>SB Luxury ®
      </h2>
      <p class="font-body text-sm text-brand-primary/60 mb-8 leading-relaxed">
        Soyez le premier informé de nos nouvelles collections, offres exclusives et événements.
      </p>

      <Transition name="fade" mode="out-in">
        <div v-if="!newsletterStore.success" key="form">
          <form class="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" @submit.prevent="newsletterStore.subscribe()">
            <input
              v-model="newsletterStore.email"
              type="email"
              placeholder="Votre adresse email"
              aria-label="Adresse email"
              required
              class="flex-1 font-body text-sm px-5 py-3.5 border-2 border-brand-accent/30 bg-white rounded-sm focus:outline-none focus:border-brand-primary transition-colors placeholder:text-brand-primary/30"
              :class="{ 'border-red-300 focus:border-red-400': newsletterStore.error }"
            />
            <button
              type="submit"
              :disabled="newsletterStore.loading"
              class="bg-brand-primary text-white font-body font-semibold text-sm px-7 py-3.5 rounded-sm hover:bg-brand-secondary transition-colors tracking-wide whitespace-nowrap flex items-center justify-center gap-2 slide-btn disabled:opacity-70"
            >
              <span v-if="newsletterStore.loading" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span v-else>S'inscrire</span>
            </button>
          </form>
          <p v-if="newsletterStore.error" class="mt-2 font-body text-xs text-red-500">{{ newsletterStore.error }}</p>
        </div>

        <div v-else key="success" class="flex flex-col items-center gap-3">
          <CheckCircle :size="40" class="text-brand-primary" aria-hidden="true" />
          <p class="font-display text-xl font-bold text-brand-primary">Merci de votre inscription !</p>
          <p class="font-body text-sm text-brand-primary/60">Vous recevrez bientôt nos actualités exclusives.</p>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.4s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
