import { defineStore } from 'pinia'
import type { Product } from '~/types'

export const useProductStore = defineStore('products', () => {
  const { data } = useFetch<Product[]>('/api/products', { default: () => [] })
  const products = computed(() => data.value ?? [])

  const categories = computed(() =>
    ['Tous', ...new Set(products.value.map(p => p.category))]
  )

  function getByCategory(category: string) {
    if (category === 'Tous') return products.value
    return products.value.filter(p => p.category === category)
  }

  function getById(id: number) {
    return products.value.find(p => p.id === id)
  }

  return { products, categories, getByCategory, getById }
})
