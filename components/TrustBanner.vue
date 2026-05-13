<script setup lang="ts">
import { Award, Truck, Gem, Lock } from 'lucide-vue-next'

const items = [
  { icon: Award, label: 'Marque Certifiée ®', desc: 'Authenticité garantie' },
  { icon: Truck, label: 'Livraison Express', desc: 'Partout en Côte d\'Ivoire' },
  { icon: Gem, label: 'Qualité Premium', desc: 'Matières nobles sélectionnées' },
  { icon: Lock, label: 'Paiement Sécurisé', desc: 'Transactions protégées' },
]
</script>

<template>
  <section class="bg-white border-y border-brand-accent/30 py-8" aria-label="Nos engagements">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-brand-accent/30">
        <div
          v-for="item in items"
          :key="item.label"
          class="flex flex-col items-center text-center gap-2 px-4"
        >
          <component :is="item.icon" :size="24" class="text-brand-primary" aria-hidden="true" />
          <span class="font-body font-semibold text-sm text-brand-primary tracking-wide">{{ item.label }}</span>
          <span class="font-body text-xs text-brand-primary/50 tracking-wide">{{ item.desc }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
