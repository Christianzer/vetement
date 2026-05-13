<template>
  <div class="space-y-6">
    <h1 class="text-xl font-black text-gray-800 tracking-wide">Tableau de bord</h1>

    <!-- Commandes stats -->
    <div>
      <p class="text-[10px] font-bold tracking-[2px] text-gray-400 uppercase mb-3">Commandes</p>
      <div class="grid grid-cols-4 gap-4">
        <NuxtLink to="/admin/orders" class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:border-brand-primary transition group">
          <div class="bg-brand-pale p-3 rounded-lg group-hover:bg-brand-primary transition">
            <ShoppingBag class="w-5 h-5 text-brand-primary group-hover:text-white transition" />
          </div>
          <div>
            <div class="text-2xl font-black text-gray-800">{{ stats?.totalOrders ?? 0 }}</div>
            <div class="text-xs text-gray-400 mt-0.5">Total</div>
          </div>
        </NuxtLink>

        <NuxtLink to="/admin/orders?status=pending" class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:border-yellow-300 transition group">
          <div class="bg-yellow-50 p-3 rounded-lg group-hover:bg-yellow-400 transition">
            <Clock class="w-5 h-5 text-yellow-500 group-hover:text-white transition" />
          </div>
          <div>
            <div class="text-2xl font-black text-yellow-500">{{ stats?.pendingOrders ?? 0 }}</div>
            <div class="text-xs text-gray-400 mt-0.5">En attente</div>
          </div>
        </NuxtLink>

        <NuxtLink to="/admin/orders?status=confirmed" class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:border-green-200 transition group">
          <div class="bg-green-50 p-3 rounded-lg group-hover:bg-green-500 transition">
            <CheckCircle class="w-5 h-5 text-green-500 group-hover:text-white transition" />
          </div>
          <div>
            <div class="text-2xl font-black text-green-600">{{ stats?.confirmedOrders ?? 0 }}</div>
            <div class="text-xs text-gray-400 mt-0.5">Confirmées</div>
          </div>
        </NuxtLink>

        <NuxtLink to="/admin/orders?status=delivered" class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:border-blue-200 transition group">
          <div class="bg-blue-50 p-3 rounded-lg group-hover:bg-blue-500 transition">
            <PackageCheck class="w-5 h-5 text-blue-500 group-hover:text-white transition" />
          </div>
          <div>
            <div class="text-2xl font-black text-blue-600">{{ stats?.deliveredOrders ?? 0 }}</div>
            <div class="text-xs text-gray-400 mt-0.5">Livrées</div>
          </div>
        </NuxtLink>
      </div>
    </div>

    <!-- Catalogue stats -->
    <div>
      <p class="text-[10px] font-bold tracking-[2px] text-gray-400 uppercase mb-3">Catalogue & Stock</p>
      <div class="grid grid-cols-4 gap-4">
        <NuxtLink to="/admin/products" class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:border-brand-primary transition group">
          <div class="bg-brand-pale p-3 rounded-lg group-hover:bg-brand-primary transition">
            <Shirt class="w-5 h-5 text-brand-primary group-hover:text-white transition" />
          </div>
          <div>
            <div class="text-2xl font-black text-gray-800">{{ stats?.products ?? 0 }}</div>
            <div class="text-xs text-gray-400 mt-0.5">Produits</div>
          </div>
        </NuxtLink>

        <NuxtLink to="/admin/categories" class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:border-brand-primary transition group">
          <div class="bg-brand-pale p-3 rounded-lg group-hover:bg-brand-primary transition">
            <LayoutGrid class="w-5 h-5 text-brand-primary group-hover:text-white transition" />
          </div>
          <div>
            <div class="text-2xl font-black text-gray-800">{{ stats?.categories ?? 0 }}</div>
            <div class="text-xs text-gray-400 mt-0.5">Catégories</div>
          </div>
        </NuxtLink>

        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
          <div class="bg-orange-50 p-3 rounded-lg">
            <AlertTriangle class="w-5 h-5 text-orange-400" />
          </div>
          <div>
            <div class="text-2xl font-black text-orange-400">{{ stats?.lowStockCnt ?? 0 }}</div>
            <div class="text-xs text-gray-400 mt-0.5">Stock bas</div>
          </div>
        </div>

        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
          <div class="bg-red-50 p-3 rounded-lg">
            <PackageX class="w-5 h-5 text-red-400" />
          </div>
          <div>
            <div class="text-2xl font-black text-red-500">{{ stats?.outOfStock ?? 0 }}</div>
            <div class="text-xs text-gray-400 mt-0.5">Épuisé</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom: recent orders + low stock -->
    <div class="grid grid-cols-5 gap-6">
      <!-- Recent orders -->
      <div class="col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div class="flex justify-between items-center px-5 py-4 border-b border-gray-50">
          <p class="text-[10px] font-bold tracking-[2px] text-brand-primary uppercase">Dernières commandes</p>
          <NuxtLink to="/admin/orders" class="text-xs text-gray-400 hover:text-brand-secondary transition">Voir toutes →</NuxtLink>
        </div>
        <div v-if="recentOrders.length === 0" class="px-5 py-8 text-center text-gray-400 text-sm">
          Aucune commande pour l'instant
        </div>
        <table v-else class="w-full text-sm">
          <tbody>
            <tr
              v-for="o in recentOrders"
              :key="o.id"
              class="border-t border-gray-50 hover:bg-gray-50 transition cursor-pointer"
              @click="navigateTo(`/admin/orders/${o.id}`)"
            >
              <td class="px-5 py-3 font-bold text-brand-primary text-xs">{{ o.order_ref }}</td>
              <td class="px-3 py-3 text-gray-700">{{ o.first_name }} {{ o.last_name ?? '' }}</td>
              <td class="px-3 py-3 font-semibold text-gray-600 text-xs">{{ o.total.toLocaleString('fr-FR') }} FCFA</td>
              <td class="px-3 py-3">
                <span class="px-2 py-0.5 rounded-full text-xs font-bold" :class="statusClass(o.status)">
                  {{ statusLabel(o.status) }}
                </span>
              </td>
              <td class="px-5 py-3 text-gray-400 text-xs text-right">{{ formatDate(o.created_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Low stock alerts -->
      <div class="col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div class="px-5 py-4 border-b border-gray-50">
          <p class="text-[10px] font-bold tracking-[2px] text-brand-primary uppercase">Stock bas (1 – 4 unités)</p>
        </div>
        <div class="overflow-y-auto max-h-72">
          <div v-if="lowStock.length === 0" class="px-5 py-8 text-center text-gray-400 text-sm">
            Tout est bien approvisionné
          </div>
          <div
            v-for="item in lowStock"
            :key="`${item.product_id}-${item.size}-${item.color}`"
            class="flex justify-between items-center px-5 py-2.5 border-t border-gray-50 text-sm"
          >
            <div>
              <span class="text-gray-700 font-medium">{{ item.product_name }}</span>
              <span class="text-gray-400 text-xs ml-1">{{ item.size }} / {{ item.color }}</span>
            </div>
            <span
              class="font-bold text-xs px-2 py-0.5 rounded-full"
              :class="item.quantity <= 1 ? 'bg-red-50 text-red-500' : 'bg-orange-50 text-orange-400'"
            >
              {{ item.quantity }} restant{{ item.quantity > 1 ? 's' : '' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ShoppingBag, Clock, CheckCircle, PackageCheck, PackageX,
  Shirt, LayoutGrid, AlertTriangle,
} from 'lucide-vue-next'

definePageMeta({ middleware: 'admin', layout: 'admin' })

interface Stats {
  products: number; categories: number; outOfStock: number; lowStockCnt: number
  totalOrders: number; pendingOrders: number; confirmedOrders: number; deliveredOrders: number
}
interface RecentOrder {
  id: number; order_ref: string; first_name: string; last_name: string | null
  total: number; status: string; item_count: number; created_at: string
}
interface LowStockItem {
  product_id: number; product_name: string; size: string; color: string; quantity: number
}

const { data: stats }          = await useFetch<Stats>('/api/admin/dashboard/stats')
const { data: recentOrdersData } = await useFetch<RecentOrder[]>('/api/admin/dashboard/recent-orders')
const { data: lowStockData }   = await useFetch<LowStockItem[]>('/api/admin/dashboard/low-stock')

const recentOrders = computed(() => recentOrdersData.value ?? [])
const lowStock     = computed(() => lowStockData.value ?? [])

function statusLabel(status: string) {
  return { pending: 'En attente', confirmed: 'Confirmée', delivered: 'Livrée' }[status] ?? status
}
function statusClass(status: string) {
  return {
    pending:   'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-green-100 text-green-700',
    delivered: 'bg-blue-100 text-blue-700',
  }[status] ?? 'bg-gray-100 text-gray-500'
}
function formatDate(dt: string) {
  return new Date(dt).toLocaleDateString('fr-FR')
}
</script>
