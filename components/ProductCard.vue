<script setup lang="ts">
import { ShoppingBag, Eye } from 'lucide-vue-next'
import type { Product } from '~/types'

const props = defineProps<{ product: Product }>()

const cartStore = useCartStore()
const tryOnStore = useTryOnStore()

const showPicker = ref(false)

function formatPrice(price: number) {
  return price.toLocaleString('fr-FR') + ' FCFA'
}

function onVariantConfirmed({ size, color }: { size: string; color: string }) {
  cartStore.addItem(props.product.id, size, color)
  showPicker.value = false
}
</script>

<template>
  <article
    class="group bg-white rounded-lg overflow-hidden border border-brand-accent/30/50 hover:border-brand-primary/40 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col"
    :aria-label="`Produit : ${product.name}`"
  >
    <div class="relative overflow-hidden aspect-[3/4] bg-brand-light">
      <NuxtImg
        :src="product.image"
        :alt="product.name"
        class="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />
      <span
        v-if="product.badge"
        class="absolute top-3 left-3 bg-brand-primary text-white text-xs font-body font-bold px-2.5 py-1 rounded-sm tracking-wider uppercase"
      >{{ product.badge }}</span>

      <div class="absolute inset-0 bg-brand-dark/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
        <button
          class="bg-white font-body font-semibold text-xs px-5 py-2.5 rounded-sm flex items-center gap-2 tracking-wide transition-colors"
          :class="tryOnStore.hasTriedProduct(product.id)
            ? 'text-gray-400 cursor-not-allowed opacity-70'
            : 'text-brand-primary hover:bg-brand-primary hover:text-white'"
          :title="tryOnStore.hasTriedProduct(product.id) ? 'Essai déjà utilisé — cliquez pour voir le résultat' : ''"
          @click="tryOnStore.open(product)"
        >
          <Eye :size="14" aria-hidden="true" />
          {{ tryOnStore.hasTriedProduct(product.id) ? 'Essai utilisé' : 'Essayer' }}
        </button>
      </div>
    </div>

    <div class="p-4 flex flex-col flex-1">
      <p class="font-body text-xs text-brand-primary tracking-widest uppercase mb-1">{{ product.category }}</p>
      <h3 class="font-display text-base font-bold text-brand-primary mb-1">{{ product.name }}</h3>
      <p class="font-body text-sm text-brand-primary/60 mb-3 line-clamp-2 flex-1">{{ product.description }}</p>
      <div class="flex items-center justify-between gap-2 mt-auto">
        <span class="font-display text-brand-primary font-bold text-lg">{{ formatPrice(product.price) }}</span>
        <button
          class="flex items-center gap-1.5 bg-brand-primary text-white font-body text-xs font-semibold px-3.5 py-2 rounded-sm hover:bg-brand-secondary transition-colors tracking-wide slide-btn"
          :aria-label="`Ajouter ${product.name} au panier`"
          @click="showPicker = true"
        >
          <ShoppingBag :size="13" aria-hidden="true" />
          Ajouter
        </button>
      </div>
    </div>
  </article>

  <SizeColorPicker
    v-if="showPicker"
    :product-id="product.id"
    :product-name="product.name"
    @confirm="onVariantConfirmed"
    @close="showPicker = false"
  />
</template>
