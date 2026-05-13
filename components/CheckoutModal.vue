<script setup lang="ts">
import { X, CheckCircle } from 'lucide-vue-next'
import type { CustomerInfo } from '~/types'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const cartStore = useCartStore()

const isOpen = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
})

const customer = ref<CustomerInfo>({
  firstName: '',
  lastName: '',
  phone: '',
  city: '',
  address: '',
  notes: '',
})

const isLoading = ref(false)
const orderId = ref<string | null>(null)
const error = ref('')

async function submitOrder() {
  isLoading.value = true
  error.value = ''
  try {
    const data = await $fetch<{ orderId: string }>('/api/checkout', {
      method: 'POST',
      body: {
        customer: customer.value,
        items: cartStore.itemsWithProducts.map(i => ({
          productId: i.productId,
          name: i.product.name,
          qty: i.qty,
          price: i.product.price,
          size: i.size,
          color: i.color,
        })),
        total: cartStore.total,
      },
    })
    orderId.value = data.orderId
    cartStore.clear()
  }
  catch (err: any) {
    error.value = err?.data?.statusMessage ?? 'Une erreur est survenue. Veuillez réessayer.'
  }
  finally {
    isLoading.value = false
  }
}

function closeAll() {
  isOpen.value = false
  cartStore.isDrawerOpen = false
  orderId.value = null
  customer.value = { firstName: '', lastName: '', phone: '', city: '', address: '', notes: '' }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-brand-dark/60 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Passer commande"
        @click.self="isOpen = false"
      >
        <div class="bg-white rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
          <div class="flex items-center justify-between px-6 py-5 border-b border-brand-accent/30 bg-brand-light sticky top-0">
            <h2 class="font-display text-xl font-bold text-brand-primary">
              {{ orderId ? 'Commande confirmée !' : 'Finaliser ma commande' }}
            </h2>
            <button
              class="p-2 text-brand-primary/40 hover:text-brand-secondary transition-colors rounded-full hover:bg-brand-pale"
              aria-label="Fermer"
              @click="isOpen = false"
            >
              <X :size="20" />
            </button>
          </div>

          <Transition name="fade" mode="out-in">
            <div v-if="orderId" class="p-8 text-center flex flex-col items-center gap-4">
              <CheckCircle :size="56" class="text-brand-primary" aria-hidden="true" />
              <h3 class="font-display text-2xl font-bold text-brand-primary">Merci pour votre commande !</h3>
              <p class="font-body text-sm text-brand-primary/60 leading-relaxed">
                Votre commande <strong class="text-brand-primary">{{ orderId }}</strong> a bien été reçue.<br>
                Notre équipe vous contactera dans les plus brefs délais.
              </p>
              <button
                class="mt-2 bg-brand-primary text-white font-body font-semibold text-sm px-8 py-3 rounded-sm hover:bg-brand-secondary transition-colors tracking-wide slide-btn"
                @click="closeAll"
              >
                Retour aux collections
              </button>
            </div>

            <form v-else class="p-6 flex flex-col gap-5" @submit.prevent="submitOrder">
              <div class="bg-brand-light rounded-lg p-4 border border-brand-accent/30">
                <p class="font-body text-xs text-brand-primary tracking-widest uppercase font-semibold mb-3">Récapitulatif</p>
                <div
                  v-for="item in cartStore.itemsWithProducts"
                  :key="`${item.productId}-${item.size}-${item.color}`"
                  class="flex justify-between items-center py-1.5 border-b border-brand-accent/30/50 last:border-0"
                >
                  <div>
                    <span class="font-body text-sm text-brand-primary">{{ item.product.name }} × {{ item.qty }}</span>
                    <span v-if="item.size || item.color" class="block font-body text-xs text-brand-primary/40">
                      {{ [item.color, item.size].filter(Boolean).join(' / ') }}
                    </span>
                  </div>
                  <span class="font-body text-sm text-brand-primary font-semibold">{{ (item.product.price * item.qty).toLocaleString('fr-FR') }} FCFA</span>
                </div>
                <div class="flex justify-between items-center mt-3 pt-2 border-t border-brand-accent/30">
                  <span class="font-body text-sm font-bold text-brand-primary">Total</span>
                  <span class="font-display text-brand-primary font-bold text-lg">{{ cartStore.total.toLocaleString('fr-FR') }} FCFA</span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="font-body text-xs font-semibold text-brand-primary tracking-wide mb-1.5 block" for="firstName">Prénom *</label>
                  <input id="firstName" v-model="customer.firstName" type="text" required placeholder="Jean" class="w-full font-body text-sm px-4 py-2.5 border-2 border-brand-accent/30 rounded-sm focus:outline-none focus:border-brand-primary transition-colors" />
                </div>
                <div>
                  <label class="font-body text-xs font-semibold text-brand-primary tracking-wide mb-1.5 block" for="lastName">Nom *</label>
                  <input id="lastName" v-model="customer.lastName" type="text" required placeholder="Dupont" class="w-full font-body text-sm px-4 py-2.5 border-2 border-brand-accent/30 rounded-sm focus:outline-none focus:border-brand-primary transition-colors" />
                </div>
              </div>
              <div>
                <label class="font-body text-xs font-semibold text-brand-primary tracking-wide mb-1.5 block" for="phone">Téléphone *</label>
                <input id="phone" v-model="customer.phone" type="tel" required placeholder="+225 07 00 00 00 00" class="w-full font-body text-sm px-4 py-2.5 border-2 border-brand-accent/30 rounded-sm focus:outline-none focus:border-brand-primary transition-colors" />
              </div>
              <div>
                <label class="font-body text-xs font-semibold text-brand-primary tracking-wide mb-1.5 block" for="city">Ville *</label>
                <input id="city" v-model="customer.city" type="text" required placeholder="Abidjan" class="w-full font-body text-sm px-4 py-2.5 border-2 border-brand-accent/30 rounded-sm focus:outline-none focus:border-brand-primary transition-colors" />
              </div>
              <div>
                <label class="font-body text-xs font-semibold text-brand-primary tracking-wide mb-1.5 block" for="address">Adresse de livraison *</label>
                <input id="address" v-model="customer.address" type="text" required placeholder="Quartier, Rue, Numéro..." class="w-full font-body text-sm px-4 py-2.5 border-2 border-brand-accent/30 rounded-sm focus:outline-none focus:border-brand-primary transition-colors" />
              </div>
              <div>
                <label class="font-body text-xs font-semibold text-brand-primary tracking-wide mb-1.5 block" for="notes">Notes (optionnel)</label>
                <textarea id="notes" v-model="customer.notes" rows="2" placeholder="Instructions spéciales, taille préférée..." class="w-full font-body text-sm px-4 py-2.5 border-2 border-brand-accent/30 rounded-sm focus:outline-none focus:border-brand-primary transition-colors resize-none" />
              </div>

              <p v-if="error" class="font-body text-xs text-red-500 text-center">{{ error }}</p>

              <button
                type="submit"
                class="w-full bg-brand-primary text-white font-body font-semibold text-sm py-4 rounded-sm hover:bg-brand-secondary transition-colors tracking-widest uppercase flex items-center justify-center gap-2 slide-btn"
                :disabled="isLoading"
              >
                <span v-if="isLoading" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span v-else>Confirmer la commande</span>
              </button>
            </form>
          </Transition>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: all 0.3s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.95); }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
