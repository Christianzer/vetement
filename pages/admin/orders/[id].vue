<template>
  <div class="space-y-5">
    <!-- Breadcrumb + status -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <NuxtLink to="/admin/orders" class="flex items-center gap-1.5 text-gray-400 hover:text-brand-secondary text-sm transition">
          <ArrowLeft class="w-4 h-4" /> Commandes
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-gray-200" />
        <span class="text-sm font-black text-gray-800">{{ order?.order_ref }}</span>
      </div>
      <div v-if="order" class="flex items-center gap-2 text-xs text-gray-400">
        <Clock class="w-3.5 h-3.5" />
        {{ formatDateTime(order.created_at) }}
      </div>
    </div>

    <div v-if="order" class="grid grid-cols-3 gap-5">
      <!-- Client info -->
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <p class="text-[10px] font-bold tracking-[2px] text-brand-primary uppercase">Client</p>
        <div>
          <p class="font-black text-gray-800 text-base">{{ order.first_name }} {{ order.last_name ?? '' }}</p>
        </div>
        <div class="space-y-2.5">
          <div class="flex items-center gap-2.5 text-sm text-gray-600">
            <div class="w-7 h-7 bg-brand-pale rounded-lg flex items-center justify-center flex-shrink-0">
              <Phone class="w-3.5 h-3.5 text-brand-primary" />
            </div>
            <a :href="`tel:${order.phone}`" class="hover:text-brand-secondary transition">{{ order.phone }}</a>
          </div>
          <div v-if="order.city" class="flex items-center gap-2.5 text-sm text-gray-600">
            <div class="w-7 h-7 bg-brand-pale rounded-lg flex items-center justify-center flex-shrink-0">
              <MapPin class="w-3.5 h-3.5 text-brand-primary" />
            </div>
            <span>{{ order.city }}</span>
          </div>
          <div class="flex items-start gap-2.5 text-sm text-gray-600">
            <div class="w-7 h-7 bg-brand-pale rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
              <Navigation class="w-3.5 h-3.5 text-brand-primary" />
            </div>
            <span class="leading-relaxed">{{ order.address }}</span>
          </div>
          <div v-if="order.notes" class="flex items-start gap-2.5 text-sm text-gray-400 italic">
            <div class="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
              <MessageSquare class="w-3.5 h-3.5 text-gray-300" />
            </div>
            <span class="leading-relaxed">{{ order.notes }}</span>
          </div>
        </div>
      </div>

      <!-- Articles -->
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <p class="text-[10px] font-bold tracking-[2px] text-brand-primary uppercase mb-4">Articles commandés</p>
        <div class="space-y-3">
          <div
            v-for="item in order.items"
            :key="item.id"
            class="flex items-start justify-between gap-3 pb-3 border-b border-gray-50 last:border-0 last:pb-0"
          >
            <div class="flex-1">
              <p class="font-semibold text-gray-800 text-sm leading-snug">{{ item.product_name }}</p>
              <div class="flex items-center gap-1.5 mt-1 flex-wrap">
                <span v-if="item.color" class="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">{{ item.color }}</span>
                <span v-if="item.size" class="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">{{ item.size }}</span>
                <span class="text-[10px] text-gray-400">× {{ item.qty }}</span>
              </div>
            </div>
            <span class="text-sm font-bold text-gray-700 whitespace-nowrap">{{ item.price.toLocaleString('fr-FR') }} F</span>
          </div>
        </div>
        <div class="flex justify-between items-center pt-4 mt-2 border-t border-gray-100">
          <span class="text-xs text-gray-400 uppercase tracking-widest">Total</span>
          <span class="text-xl font-black text-brand-primary">{{ order.total.toLocaleString('fr-FR') }} FCFA</span>
        </div>
      </div>

      <!-- Status update -->
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <p class="text-[10px] font-bold tracking-[2px] text-brand-primary uppercase">Statut de la commande</p>

        <div class="space-y-2">
          <button
            v-for="opt in statusOptions"
            :key="opt.value"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition"
            :class="newStatus === opt.value
              ? `${opt.activeBg} ${opt.activeBorder} ${opt.activeText}`
              : 'border-gray-100 hover:border-gray-200 text-gray-500'"
            @click="newStatus = opt.value"
          >
            <component :is="opt.icon" class="w-4 h-4 flex-shrink-0" />
            <div>
              <p class="font-bold text-sm">{{ opt.label }}</p>
              <p class="text-xs opacity-70">{{ opt.desc }}</p>
            </div>
            <div class="ml-auto">
              <div
                class="w-4 h-4 rounded-full border-2 flex items-center justify-center transition"
                :class="newStatus === opt.value ? `${opt.activeBorder} ${opt.activeBg}` : 'border-gray-200'"
              >
                <div v-if="newStatus === opt.value" class="w-2 h-2 rounded-full bg-white" />
              </div>
            </div>
          </button>
        </div>

        <button
          class="w-full bg-brand-primary text-white font-bold text-sm py-3 rounded-xl hover:bg-brand-secondary transition disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="saving || newStatus === order.status"
          @click="updateStatus"
        >
          {{ saving ? 'Mise à jour…' : newStatus === order.status ? 'Statut actuel' : 'Appliquer le statut' }}
        </button>

        <div v-if="saveMsg" class="flex items-center gap-2 text-green-600 text-xs justify-center">
          <CheckCircle class="w-3.5 h-3.5" />
          {{ saveMsg }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeft, ChevronRight, Clock, Phone, MapPin, Navigation, MessageSquare, CheckCircle,
  Timer, BadgeCheck, PackageCheck,
} from 'lucide-vue-next'

definePageMeta({ middleware: 'admin', layout: 'admin' })

interface OrderItem {
  id: number; product_name: string; size: string | null; color: string | null; qty: number; price: number
}
interface OrderDetail {
  id: number; order_ref: string; first_name: string; last_name: string | null
  phone: string; city: string | null; address: string; notes: string | null
  total: number; status: string; created_at: string; items: OrderItem[]
}

const statusOptions = [
  {
    value: 'pending',
    label: 'En attente',
    desc: 'Commande reçue, non traitée',
    icon: Timer,
    activeBg: 'bg-yellow-50',
    activeBorder: 'border-yellow-400',
    activeText: 'text-yellow-700',
  },
  {
    value: 'confirmed',
    label: 'Confirmée',
    desc: 'Commande validée et en préparation',
    icon: BadgeCheck,
    activeBg: 'bg-green-50',
    activeBorder: 'border-green-400',
    activeText: 'text-green-700',
  },
  {
    value: 'delivered',
    label: 'Livrée',
    desc: 'Commande remise au client',
    icon: PackageCheck,
    activeBg: 'bg-blue-50',
    activeBorder: 'border-blue-400',
    activeText: 'text-blue-700',
  },
]

const route  = useRoute()
const { data: order } = await useFetch<OrderDetail>(`/api/admin/orders/${route.params.id}`)

const newStatus = ref(order.value?.status ?? 'pending')
const saving    = ref(false)
const saveMsg   = ref('')

async function updateStatus() {
  saving.value = true
  saveMsg.value = ''
  try {
    await $fetch(`/api/admin/orders/${route.params.id}`, {
      method: 'PATCH',
      body: { status: newStatus.value },
    })
    if (order.value) order.value.status = newStatus.value
    saveMsg.value = 'Statut mis à jour avec succès'
    setTimeout(() => { saveMsg.value = '' }, 3000)
  }
  finally { saving.value = false }
}

function formatDateTime(dt: string) {
  return new Date(dt).toLocaleString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}
</script>
