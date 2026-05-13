<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-xl font-black text-gray-800 tracking-wide">Produits</h1>
        <p class="text-xs text-gray-400 mt-0.5">{{ total }} produit{{ total > 1 ? 's' : '' }} au catalogue</p>
      </div>
      <NuxtLink
        to="/admin/products/new"
        class="flex items-center gap-2 bg-brand-primary text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-brand-secondary transition shadow-sm"
      >
        <Plus class="w-4 h-4" /> Nouveau produit
      </NuxtLink>
    </div>

    <!-- Search -->
    <div class="relative">
      <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
      <input
        v-model="searchInput"
        type="text"
        placeholder="Nom ou catégorie…"
        class="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 transition"
      />
      <button
        v-if="searchInput"
        class="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition"
        @click="searchInput = ''"
      ><X class="w-4 h-4" /></button>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="bg-gray-50 border-b border-gray-100">
            <th class="px-5 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase w-16">Image</th>
            <th class="px-4 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase">Produit</th>
            <th class="px-4 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase">Catégorie</th>
            <th class="px-4 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase">Prix</th>
            <th class="px-4 py-3 text-right text-[10px] font-bold tracking-widest text-gray-400 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="p in products"
            :key="p.id"
            class="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition group"
          >
            <td class="px-5 py-3">
              <img
                v-if="p.image"
                :src="p.image"
                class="w-11 h-14 object-cover rounded-lg border border-gray-100 shadow-sm"
                :alt="p.name"
              />
              <div
                v-else
                class="w-11 h-14 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center"
              >
                <ImageOff class="w-4 h-4 text-gray-300" />
              </div>
            </td>
            <td class="px-4 py-3">
              <p class="font-bold text-gray-800 text-sm">{{ p.name }}</p>
              <span
                v-if="p.badge"
                class="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                :class="p.badge === 'Bestseller'
                  ? 'bg-amber-50 text-amber-600 border border-amber-200'
                  : 'bg-emerald-50 text-emerald-600 border border-emerald-200'"
              >{{ p.badge }}</span>
            </td>
            <td class="px-4 py-3">
              <span class="text-xs font-semibold bg-brand-pale text-brand-primary border border-brand-accent/40 px-2.5 py-1 rounded-full">
                {{ p.category }}
              </span>
            </td>
            <td class="px-4 py-3">
              <span class="font-black text-gray-800 text-sm">{{ p.price.toLocaleString('fr-FR') }}</span>
              <span class="text-[10px] text-gray-400 ml-1">FCFA</span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center justify-end gap-1">
                <NuxtLink
                  :to="`/admin/products/${p.id}`"
                  class="flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-pale px-3 py-1.5 rounded-lg transition"
                >
                  <Pencil class="w-3.5 h-3.5" /> Éditer
                </NuxtLink>
                <button
                  class="flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:bg-red-50 px-3 py-1.5 rounded-lg transition"
                  @click="deleteProduct(p.id, p.name)"
                >
                  <Trash2 class="w-3.5 h-3.5" /> Supprimer
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty state -->
      <div v-if="products.length === 0" class="flex flex-col items-center justify-center py-16 text-gray-400">
        <Shirt class="w-10 h-10 mb-3 text-gray-200" />
        <p class="text-sm font-medium">Aucun produit trouvé</p>
        <p v-if="searchInput" class="text-xs mt-1">Essayez un autre terme de recherche</p>
      </div>

      <AdminPagination
        v-if="totalPages > 1"
        :page="page"
        :total-pages="totalPages"
        :total="total"
        @update:page="page = $event"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search, X, Plus, Pencil, Trash2, ImageOff, Shirt } from 'lucide-vue-next'

definePageMeta({ middleware: 'admin', layout: 'admin' })

interface AdminProduct {
  id: number; name: string; category: string; price: number; image: string | null; badge: string | null
}
interface PagedProducts { data: AdminProduct[]; total: number; page: number; totalPages: number }

const page        = ref(1)
const searchInput = ref('')
const search      = refDebounced(searchInput, 300)

watch(search, () => { page.value = 1 })

const { data, refresh } = await useFetch<PagedProducts>('/api/admin/products', {
  query: computed(() => ({ page: page.value, search: search.value })),
})

const products   = computed(() => data.value?.data       ?? [])
const total      = computed(() => data.value?.total      ?? 0)
const totalPages = computed(() => data.value?.totalPages ?? 1)

async function deleteProduct(id: number, name: string) {
  if (!confirm(`Supprimer "${name}" ?`)) return
  await $fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
  await refresh()
}
</script>
