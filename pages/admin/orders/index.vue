<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-xl font-black text-gray-800 tracking-wide">Commandes</h1>
        <p class="text-xs text-gray-400 mt-0.5">{{ total }} commande{{ total > 1 ? 's' : '' }} au total</p>
      </div>
      <div class="flex gap-2">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          class="px-3 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5"
          :class="activeStatus === tab.value
            ? 'bg-brand-primary text-white shadow-sm'
            : 'bg-white border border-gray-200 text-gray-500 hover:border-brand-primary hover:text-brand-secondary'"
          @click="setStatus(tab.value)"
        >
          <span v-if="tab.dot" class="w-1.5 h-1.5 rounded-full" :class="tab.dot" />
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Search -->
    <div class="relative">
      <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
      <input
        v-model="searchInput"
        type="text"
        placeholder="Référence, nom client, téléphone…"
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
            <th class="px-5 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase">Référence</th>
            <th class="px-4 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase">Client</th>
            <th class="px-4 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase">Articles</th>
            <th class="px-4 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase">Total</th>
            <th class="px-4 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase">Statut</th>
            <th class="px-4 py-3 text-left text-[10px] font-bold tracking-widest text-gray-400 uppercase">Date</th>
            <th class="px-4 py-3 w-8" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="o in orders"
            :key="o.id"
            class="border-b border-gray-50 last:border-0 hover:bg-brand-pale transition cursor-pointer group"
            @click="navigateTo(`/admin/orders/${o.id}`)"
          >
            <td class="px-5 py-4">
              <span class="font-black text-brand-primary text-sm tracking-wide">{{ o.order_ref }}</span>
            </td>
            <td class="px-4 py-4">
              <p class="font-semibold text-gray-800 text-sm">{{ o.first_name }} {{ o.last_name ?? '' }}</p>
              <p class="text-xs text-gray-400 mt-0.5">{{ o.phone }}</p>
            </td>
            <td class="px-4 py-4">
              <span class="inline-flex items-center gap-1 bg-gray-100 text-gray-600 text-xs font-semibold px-2.5 py-1 rounded-full">
                <Package class="w-3 h-3" />
                {{ o.item_count }}
              </span>
            </td>
            <td class="px-4 py-4 font-black text-gray-800 text-sm">
              {{ o.total.toLocaleString('fr-FR') }}
              <span class="text-[10px] font-normal text-gray-400"> FCFA</span>
            </td>
            <td class="px-4 py-4">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold" :class="statusClass(o.status)">
                <span class="w-1.5 h-1.5 rounded-full" :class="statusDot(o.status)" />
                {{ statusLabel(o.status) }}
              </span>
            </td>
            <td class="px-4 py-4">
              <p class="text-sm text-gray-600">{{ formatDate(o.created_at) }}</p>
              <p class="text-xs text-gray-400 mt-0.5">{{ timeAgo(o.created_at) }}</p>
            </td>
            <td class="px-4 py-4 text-gray-300 group-hover:text-brand-secondary transition">
              <ChevronRight class="w-4 h-4" />
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty state -->
      <div v-if="orders.length === 0" class="flex flex-col items-center justify-center py-16 text-gray-400">
        <ShoppingBag class="w-10 h-10 mb-3 text-gray-200" />
        <p class="text-sm font-medium">Aucune commande trouvée</p>
        <p v-if="searchInput || activeStatus" class="text-xs mt-1">Essayez de modifier vos filtres</p>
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
import { Search, X, Package, ChevronRight, ShoppingBag } from 'lucide-vue-next'

definePageMeta({ middleware: 'admin', layout: 'admin' })

interface OrderRow {
  id: number; order_ref: string; first_name: string; last_name: string | null; phone: string
  total: number; status: string; item_count: number; created_at: string
}
interface PagedOrders { data: OrderRow[]; total: number; page: number; totalPages: number }

const route        = useRoute()
const page         = ref(1)
const activeStatus = ref(String(route.query.status ?? ''))
const searchInput  = ref('')
const search       = refDebounced(searchInput, 300)

const tabs = [
  { label: 'Toutes',     value: '',          dot: '' },
  { label: 'En attente', value: 'pending',   dot: 'bg-yellow-400' },
  { label: 'Confirmées', value: 'confirmed', dot: 'bg-green-400' },
  { label: 'Livrées',    value: 'delivered', dot: 'bg-blue-400' },
]

function setStatus(v: string) { activeStatus.value = v; page.value = 1 }
watch(search, () => { page.value = 1 })

const { data } = await useFetch<PagedOrders>('/api/admin/orders', {
  query: computed(() => ({ page: page.value, status: activeStatus.value, search: search.value })),
})

const orders     = computed(() => data.value?.data       ?? [])
const total      = computed(() => data.value?.total      ?? 0)
const totalPages = computed(() => data.value?.totalPages ?? 1)

function statusLabel(s: string) {
  return { pending: 'En attente', confirmed: 'Confirmée', delivered: 'Livrée' }[s] ?? s
}
function statusClass(s: string) {
  return {
    pending:   'bg-yellow-50 text-yellow-700',
    confirmed: 'bg-green-50 text-green-700',
    delivered: 'bg-blue-50 text-blue-700',
  }[s] ?? 'bg-gray-100 text-gray-500'
}
function statusDot(s: string) {
  return { pending: 'bg-yellow-400', confirmed: 'bg-green-400', delivered: 'bg-blue-400' }[s] ?? 'bg-gray-400'
}
function formatDate(dt: string) {
  return new Date(dt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}
function timeAgo(dt: string) {
  const diff = Date.now() - new Date(dt).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 60) return `il y a ${m} min`
  const h = Math.floor(m / 60)
  if (h < 24) return `il y a ${h}h`
  const d = Math.floor(h / 24)
  return `il y a ${d}j`
}
</script>
