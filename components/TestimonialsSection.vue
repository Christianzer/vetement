<script setup lang="ts">
const testimonials = [
  {
    initials: 'KA',
    name: 'Kofi Asante',
    city: 'Abidjan',
    stars: 5,
    text: 'Des vêtements d\'une qualité exceptionnelle. L\'Ensemble Lin Blanc est devenu ma tenue de prédilection pour les occasions formelles. Je recommande vivement !',
  },
  {
    initials: 'MD',
    name: 'Moussa Diallo',
    city: 'Bouaké',
    stars: 5,
    text: 'La veste safari bleue est tout simplement magnifique. La coupe est parfaite et les matières sont d\'une douceur remarquable. SB Luxury, c\'est la classe !',
  },
  {
    initials: 'SB',
    name: 'Serge Bamba',
    city: 'San Pedro',
    stars: 5,
    text: 'J\'ai commandé l\'Ensemble Bordeaux pour un mariage et j\'ai reçu des compliments toute la soirée. Service impeccable et livraison rapide. Merci SB Luxury !',
  },
]
</script>

<template>
  <section class="bg-brand-light py-20 px-4 sm:px-6 lg:px-8" aria-label="Témoignages clients">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-14">
        <span class="font-body text-xs text-brand-primary tracking-widest uppercase font-semibold">Ils nous font confiance</span>
        <h2 class="font-display text-3xl sm:text-4xl font-bold text-brand-primary mt-2 mb-4">Témoignages</h2>
        <div class="w-16 h-0.5 bg-brand-primary mx-auto" />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article
          v-for="t in testimonials"
          :key="t.name"
          class="bg-white rounded-lg p-7 border border-brand-accent/30 hover:shadow-md transition-shadow duration-300"
        >
          <div class="flex items-center gap-4 mb-4">
            <div class="w-11 h-11 rounded-full bg-brand-primary flex items-center justify-center flex-shrink-0">
              <span class="font-display font-bold text-white text-sm">{{ t.initials }}</span>
            </div>
            <div>
              <p class="font-body font-semibold text-sm text-brand-primary">{{ t.name }}</p>
              <p class="font-body text-xs text-brand-primary/40 tracking-wide">{{ t.city }}</p>
            </div>
          </div>
          <div class="flex gap-0.5 mb-3" :aria-label="`${t.stars} étoiles sur 5`">
            <span v-for="i in t.stars" :key="i" class="text-brand-primary text-base" aria-hidden="true">★</span>
          </div>
          <p class="font-body text-sm text-brand-primary/70 leading-relaxed italic">"{{ t.text }}"</p>
        </article>
      </div>
    </div>
  </section>
</template>
