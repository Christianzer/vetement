import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Product } from '~/types'

export const useTryOnStore = defineStore('tryon', () => {
  const isOpen = ref(false)
  const selectedProduct = ref<Product | null>(null)
  const personImageBase64 = ref<string | null>(null)
  const isLoading = ref(false)
  const resultUrl = ref<string | null>(null)
  const error = ref<string | null>(null)
  const alreadyTried = ref(false)

  // Readable cookie — JSON string { "productId": "resultUrl" }
  const tryonUsedCookie = useCookie('tryon_used', {
    default: () => '{}',
    maxAge: 60 * 60 * 24 * 365,
  })

  const triedProducts = computed<Record<string, string>>(() => {
    try { return JSON.parse(tryonUsedCookie.value ?? '{}') }
    catch { return {} }
  })

  function hasTriedProduct(productId: number): boolean {
    return String(productId) in triedProducts.value
  }

  function getPreviousResult(productId: number): string | null {
    return triedProducts.value[String(productId)] ?? null
  }

  function open(product: Product) {
    selectedProduct.value = product
    personImageBase64.value = null
    error.value = null
    isOpen.value = true

    const prev = getPreviousResult(product.id)
    if (prev) {
      resultUrl.value = prev
      alreadyTried.value = true
    }
    else {
      resultUrl.value = null
      alreadyTried.value = false
    }
  }

  function close() {
    isOpen.value = false
    selectedProduct.value = null
    personImageBase64.value = null
    resultUrl.value = null
    error.value = null
    isLoading.value = false
    alreadyTried.value = false
  }

  function reset() {
    personImageBase64.value = null
    resultUrl.value = null
    error.value = null
    isLoading.value = false
  }

  async function generate() {
    if (!personImageBase64.value || !selectedProduct.value) return
    isLoading.value = true
    error.value = null
    resultUrl.value = null
    try {
      const data = await $fetch<{ resultUrl: string; cached: boolean }>('/api/tryon', {
        method: 'POST',
        body: {
          productId: selectedProduct.value.id,
          personImageBase64: personImageBase64.value,
          garmentImagePath: selectedProduct.value.image,
          garmentDescription: selectedProduct.value.description,
          garmentCategory: selectedProduct.value.category,
        },
      })
      resultUrl.value = data.resultUrl
      // Update local cookie mirror so the button disables immediately without page refresh
      const current = { ...triedProducts.value }
      current[String(selectedProduct.value.id)] = data.resultUrl
      tryonUsedCookie.value = JSON.stringify(current)
    }
    catch (err: any) {
      const raw: string = err?.data?.statusMessage ?? err?.data?.message ?? ''
      if (raw.toLowerCase().includes('person') || raw.toLowerCase().includes('human') || raw.toLowerCase().includes('model')) {
        error.value = 'Aucune personne détectée sur la photo. Uploadez une photo de vous debout, de face, sur fond clair.'
      }
      else if (raw.toLowerCase().includes('garment') || raw.toLowerCase().includes('clothing')) {
        error.value = 'Le vêtement n\'a pas pu être analysé. Réessayez ou contactez le support.'
      }
      else if (raw) {
        error.value = raw
      }
      else {
        error.value = 'Une erreur est survenue. Vérifiez que votre photo montre bien votre corps entier et réessayez.'
      }
    }
    finally {
      isLoading.value = false
    }
  }

  return {
    isOpen, selectedProduct, personImageBase64, isLoading, resultUrl, error, alreadyTried,
    hasTriedProduct, getPreviousResult,
    open, close, reset, generate,
  }
})
