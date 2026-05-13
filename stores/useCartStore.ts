import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartItem, CartItemWithProduct } from '~/types'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const isDrawerOpen = ref(false)

  const count = computed(() => items.value.reduce((sum, i) => sum + i.qty, 0))

  const itemsWithProducts = computed<CartItemWithProduct[]>(() => {
    const productStore = useProductStore()
    return items.value
      .map(item => {
        const product = productStore.getById(item.productId)
        if (!product) return null
        return { ...item, product }
      })
      .filter((i): i is CartItemWithProduct => i !== null)
  })

  const total = computed(() =>
    itemsWithProducts.value.reduce((sum, i) => sum + i.product.price * i.qty, 0),
  )

  function isSameVariant(a: CartItem, productId: number, size?: string, color?: string) {
    return a.productId === productId && a.size === size && a.color === color
  }

  function addItem(productId: number, size?: string, color?: string) {
    const existing = items.value.find(i => isSameVariant(i, productId, size, color))
    if (existing) {
      existing.qty++
    }
    else {
      items.value.push({ productId, qty: 1, size, color })
    }
    isDrawerOpen.value = true
  }

  function removeItem(productId: number, size?: string, color?: string) {
    items.value = items.value.filter(i => !isSameVariant(i, productId, size, color))
  }

  function updateQty(productId: number, qty: number, size?: string, color?: string) {
    if (qty <= 0) { removeItem(productId, size, color); return }
    const item = items.value.find(i => isSameVariant(i, productId, size, color))
    if (item) item.qty = qty
  }

  function clear() {
    items.value = []
  }

  return { items, itemsWithProducts, count, total, isDrawerOpen, addItem, removeItem, updateQty, clear }
})
