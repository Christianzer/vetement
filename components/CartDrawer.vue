<script setup lang="ts">
import { X, Trash2, ShoppingBag, Minus, Plus } from 'lucide-vue-next'

const cartStore = useCartStore()
const isCheckoutOpen = ref(false)
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="cartStore.isDrawerOpen"
        class="fixed inset-0 z-[55] bg-brand-dark/40 backdrop-blur-sm"
        @click="cartStore.isDrawerOpen = false"
      />
    </Transition>

    <Transition name="slide-right">
      <aside
        v-if="cartStore.isDrawerOpen"
        class="fixed top-0 right-0 bottom-0 z-[56] w-full max-w-md bg-white shadow-2xl flex flex-col"
        role="complementary"
        aria-label="Panier"
      >
        <div class="flex items-center justify-between px-6 py-5 border-b border-brand-accent/30 bg-brand-light flex-shrink-0">
          <div class="flex items-center gap-2">
            <ShoppingBag :size="20" class="text-brand-primary" aria-hidden="true" />
            <h2 class="font-display text-xl font-bold text-brand-primary">Mon Panier</h2>
            <span v-if="cartStore.count > 0" class="bg-brand-primary text-white text-xs px-2 py-0.5 rounded-full font-bold">{{ cartStore.count }}</span>
          </div>
          <button
            class="p-2 text-brand-primary/40 hover:text-brand-secondary transition-colors rounded-full hover:bg-brand-pale"
            aria-label="Fermer le panier"
            @click="cartStore.isDrawerOpen = false"
          >
            <X :size="20" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-4">
          <div v-if="cartStore.itemsWithProducts.length === 0" class="flex flex-col items-center justify-center h-full gap-4 text-center py-16">
            <ShoppingBag :size="48" class="text-brand-primary-pale" aria-hidden="true" />
            <p class="font-display text-lg text-brand-primary/40">Votre panier est vide</p>
            <button
              class="font-body text-sm text-brand-primary hover:underline"
              @click="cartStore.isDrawerOpen = false"
            >
              Découvrir nos collections →
            </button>
          </div>

          <TransitionGroup name="list" tag="div" class="flex flex-col gap-4">
            <div
              v-for="item in cartStore.itemsWithProducts"
              :key="`${item.productId}-${item.size}-${item.color}`"
              class="flex gap-4 p-3 border border-brand-accent/30/50 rounded-lg bg-brand-light/30"
            >
              <NuxtImg
                :src="item.product.image"
                :alt="item.product.name"
                class="w-16 h-20 object-cover rounded-sm flex-shrink-0"
                loading="lazy"
              />
              <div class="flex-1 min-w-0">
                <p class="font-body text-xs text-brand-primary tracking-wider uppercase mb-0.5">{{ item.product.category }}</p>
                <p class="font-display font-bold text-sm text-brand-primary truncate">{{ item.product.name }}</p>
                <p v-if="item.size || item.color" class="font-body text-xs text-brand-primary/40 mt-0.5">
                  {{ [item.color, item.size].filter(Boolean).join(' / ') }}
                </p>
                <p class="font-display text-brand-primary text-sm font-bold mt-1">{{ item.product.price.toLocaleString('fr-FR') }} FCFA</p>
                <div class="flex items-center justify-between mt-2">
                  <div class="flex items-center border border-brand-accent/30 rounded-sm overflow-hidden">
                    <button
                      class="px-2.5 py-1.5 hover:bg-brand-pale transition-colors text-brand-primary"
                      aria-label="Diminuer la quantité"
                      @click="cartStore.updateQty(item.productId, item.qty - 1, item.size, item.color)"
                    >
                      <Minus :size="11" />
                    </button>
                    <span class="px-3 font-body text-sm font-semibold border-x border-brand-accent/30">{{ item.qty }}</span>
                    <button
                      class="px-2.5 py-1.5 hover:bg-brand-pale transition-colors text-brand-primary"
                      aria-label="Augmenter la quantité"
                      @click="cartStore.updateQty(item.productId, item.qty + 1, item.size, item.color)"
                    >
                      <Plus :size="11" />
                    </button>
                  </div>
                  <button
                    class="p-1.5 text-brand-primary/30 hover:text-red-400 transition-colors"
                    aria-label="Supprimer l'article"
                    @click="cartStore.removeItem(item.productId, item.size, item.color)"
                  >
                    <Trash2 :size="15" />
                  </button>
                </div>
              </div>
            </div>
          </TransitionGroup>
        </div>

        <div v-if="cartStore.itemsWithProducts.length > 0" class="px-6 py-5 border-t border-brand-accent/30 bg-brand-light/50 flex-shrink-0">
          <div class="flex justify-between items-center mb-4">
            <span class="font-body text-sm text-brand-primary/60 font-medium">Total</span>
            <span class="font-display text-xl text-brand-primary font-bold">{{ cartStore.total.toLocaleString('fr-FR') }} FCFA</span>
          </div>
          <button
            class="w-full bg-brand-primary text-white font-body font-semibold text-sm py-4 rounded-sm hover:bg-brand-secondary transition-colors tracking-widest uppercase slide-btn"
            @click="isCheckoutOpen = true"
          >
            Commander
          </button>
        </div>
      </aside>
    </Transition>

    <CheckoutModal v-model="isCheckoutOpen" />
  </Teleport>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.slide-right-enter-active, .slide-right-leave-active { transition: transform 0.35s ease; }
.slide-right-enter-from, .slide-right-leave-to { transform: translateX(100%); }

.list-enter-active, .list-leave-active { transition: all 0.3s ease; }
.list-enter-from, .list-leave-to { opacity: 0; transform: translateX(20px); }
</style>
