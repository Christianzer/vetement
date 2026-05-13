<script setup lang="ts">
import { Gem, Palette, HandHeart } from 'lucide-vue-next'

const sectionRef = ref<HTMLElement | null>(null)
useScrollReveal(sectionRef)

const reasons = [
  {
    icon: Gem,
    title: 'Matières Nobles',
    desc: 'Tissus sélectionnés avec soin auprès des meilleurs fournisseurs. Lin, coton pima, laine fine — chaque matière est choisie pour sa qualité et son confort.',
  },
  {
    icon: Palette,
    title: 'Design Exclusif',
    desc: 'Collections limitées et originales créées pour l\'homme qui refuse l\'ordinaire. Chaque pièce est une œuvre portée.',
  },
  {
    icon: HandHeart,
    title: 'Savoir-Faire',
    desc: 'Confection artisanale de qualité, mêlant techniques traditionnelles et modernité. Chaque couture témoigne de notre passion.',
  },
]
</script>

<template>
  <section id="a-propos" class="bg-brand-pale py-20 px-4 sm:px-6 lg:px-8" aria-label="Pourquoi SB Luxury">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-14">
        <span class="font-body text-xs text-brand-primary tracking-widest uppercase font-semibold">Notre ADN</span>
        <h2 class="font-display text-3xl sm:text-4xl font-bold text-brand-primary mt-2 mb-4">Pourquoi SB Luxury ®</h2>
        <div class="w-16 h-0.5 bg-brand-primary mx-auto" />
      </div>

      <div
        ref="sectionRef"
        class="grid grid-cols-1 md:grid-cols-3 gap-8 reveal"
      >
        <div
          v-for="reason in reasons"
          :key="reason.title"
          class="bg-white rounded-lg p-8 text-center shadow-sm border border-brand-accent/30 hover:shadow-md transition-shadow duration-300"
        >
          <div class="w-14 h-14 bg-brand-pale rounded-full flex items-center justify-center mx-auto mb-5">
            <component :is="reason.icon" :size="26" class="text-brand-primary" aria-hidden="true" />
          </div>
          <h3 class="font-display text-xl font-bold text-brand-primary mb-3">{{ reason.title }}</h3>
          <p class="font-body text-sm text-brand-primary/60 leading-relaxed">{{ reason.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
