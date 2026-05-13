<script setup lang="ts">
import { X } from 'lucide-vue-next'

const props = defineProps<{
  productId: number
  productName: string
}>()

const emit = defineEmits<{
  confirm: [{ size: string; color: string }]
  close: []
}>()

const SIZES = ['S', 'M', 'L', 'XL', 'XXL']

interface StockVariant { size: string; color: string; quantity: number }

const { data: variants, pending } = useFetch<StockVariant[]>(`/api/products/${props.productId}/stock`)

const availableVariants = computed(() => variants.value ?? [])

const colors = computed(() => [...new Set(availableVariants.value.map(v => v.color))])

const selectedColor = ref('')
const selectedSize = ref('')

watch(colors, (cols) => {
  if (cols.length > 0 && !selectedColor.value) selectedColor.value = cols[0]
}, { immediate: true })

const sizesForColor = computed(() => {
  const available = new Set(
    availableVariants.value.filter(v => v.color === selectedColor.value).map(v => v.size),
  )
  return SIZES.map(s => ({ size: s, available: available.has(s) }))
})

watch(selectedColor, () => {
  selectedSize.value = ''
})

const canConfirm = computed(() => selectedColor.value !== '' && selectedSize.value !== '')

function selectColor(color: string) {
  selectedColor.value = color
}

function selectSize(size: string, available: boolean) {
  if (!available) return
  selectedSize.value = size
}

function confirm() {
  if (!canConfirm.value) return
  emit('confirm', { size: selectedSize.value, color: selectedColor.value })
}
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      @click.self="emit('close')"
    >
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-sm border-2 border-brand-primary">
        <div class="flex items-center justify-between px-5 py-4 border-b border-brand-accent/30">
          <span class="text-[10px] font-bold tracking-[2px] text-brand-primary uppercase">Choisir taille &amp; couleur</span>
          <button class="text-gray-400 hover:text-gray-600 transition" @click="emit('close')">
            <X :size="18" />
          </button>
        </div>

        <div class="p-5">
          <p class="font-semibold text-sm text-gray-800 mb-4 truncate">{{ productName }}</p>

          <div v-if="pending" class="flex justify-center py-6">
            <div class="w-6 h-6 border-2 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" />
          </div>

          <div v-else-if="availableVariants.length === 0" class="text-center py-6 text-gray-400 text-sm">
            Aucune variante disponible en stock.
          </div>

          <template v-else>
            <!-- Color selection -->
            <div class="mb-5">
              <p class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-2">Couleur</p>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="color in colors"
                  :key="color"
                  class="px-4 py-1.5 rounded-full text-xs font-semibold transition border"
                  :class="selectedColor === color
                    ? 'bg-brand-primary text-white border-brand-primary'
                    : 'border-gray-200 text-gray-600 hover:border-brand-primary'"
                  @click="selectColor(color)"
                >
                  {{ color }}
                </button>
              </div>
            </div>

            <!-- Size selection -->
            <div class="mb-6">
              <p class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-2">
                Taille <span v-if="selectedColor">— {{ selectedColor }}</span>
              </p>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="{ size, available } in sizesForColor"
                  :key="size"
                  class="w-12 h-10 rounded-md text-xs font-bold transition border"
                  :class="[
                    !available ? 'border-gray-100 text-gray-300 line-through cursor-not-allowed' :
                    selectedSize === size ? 'bg-brand-primary text-white border-brand-primary' :
                    'border-brand-primary text-brand-primary hover:bg-brand-pale'
                  ]"
                  :disabled="!available"
                  @click="selectSize(size, available)"
                >
                  {{ size }}
                </button>
              </div>
              <p class="text-[10px] text-gray-400 mt-2">Tailles barrées = épuisé pour cette couleur</p>
            </div>

            <button
              class="w-full py-3 rounded-lg text-sm font-bold tracking-wide transition"
              :class="canConfirm
                ? 'bg-brand-primary text-white hover:bg-brand-secondary'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'"
              :disabled="!canConfirm"
              @click="confirm"
            >
              {{ canConfirm ? `Confirmer — ${selectedSize} / ${selectedColor}` : 'Choisir taille et couleur' }}
            </button>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>
