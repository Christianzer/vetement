<template>
  <div>
    <div class="flex items-center gap-3 mb-6">
      <NuxtLink to="/admin/products" class="text-brand-primary hover:underline text-sm">← Produits</NuxtLink>
      <h1 class="text-xl font-black text-gray-800 tracking-wide">Éditer le produit</h1>
    </div>

    <div class="grid grid-cols-2 gap-6">
      <!-- Formulaire produit -->
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <div class="text-brand-primary text-xs font-bold tracking-widest mb-4">INFORMATIONS PRODUIT</div>
        <form @submit.prevent="saveProduct">
          <div class="flex flex-col gap-4">
            <div>
              <label class="admin-label">NOM</label>
              <input v-model="form.name" required class="admin-input" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="admin-label">CATÉGORIE</label>
                <select v-model="form.category_id" class="admin-input">
                  <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                </select>
              </div>
              <div>
                <label class="admin-label">BADGE</label>
                <select v-model="form.badge" class="admin-input">
                  <option value="">Aucun</option>
                  <option value="Nouveau">Nouveau</option>
                  <option value="Bestseller">Bestseller</option>
                </select>
              </div>
            </div>
            <div>
              <label class="admin-label">PRIX (FCFA)</label>
              <input v-model.number="form.price" type="number" min="0" class="admin-input" />
            </div>
            <div>
              <label class="admin-label">DESCRIPTION</label>
              <textarea v-model="form.description" rows="3" class="admin-input resize-none" />
            </div>
            <div>
              <label class="admin-label">IMAGE</label>
              <div
                class="border-2 border-dashed border-brand-primary rounded-lg p-4 text-center cursor-pointer bg-brand-pale hover:bg-brand-pale transition"
                @click="fileInput?.click()"
              >
                <img v-if="form.image" :src="form.image" class="h-20 mx-auto object-contain mb-2 rounded" />
                <p class="text-brand-primary text-sm">{{ form.image ? 'Changer l\'image' : 'Uploader une image' }}</p>
              </div>
              <input ref="fileInput" type="file" accept=".jpg,.jpeg,.png,.webp" class="hidden" @change="uploadImage" />
            </div>
            <p v-if="productSuccess" class="text-green-600 text-xs">Produit sauvegardé ✓</p>
            <button
              type="submit"
              :disabled="productLoading"
              class="bg-brand-primary text-white py-2.5 rounded-lg font-bold text-sm tracking-wide hover:bg-brand-secondary transition disabled:opacity-50"
            >{{ productLoading ? 'Enregistrement...' : 'SAUVEGARDER' }}</button>
          </div>
        </form>
      </div>

      <!-- Grille stock -->
      <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <div class="text-brand-primary text-xs font-bold tracking-widest mb-4">STOCK PAR VARIANTE</div>

        <div class="flex gap-2 mb-4">
          <input
            v-model="newColor"
            placeholder="Nouvelle couleur (ex: Blanc)..."
            class="admin-input flex-1"
            @keydown.enter.prevent="addColor"
          />
          <button @click="addColor" class="bg-brand-primary text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-brand-secondary">OK</button>
        </div>

        <div v-if="colors.length === 0" class="text-gray-400 text-sm text-center py-6">
          Ajoutez une couleur pour commencer.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="bg-brand-pale">
                <th class="px-3 py-2 text-left text-brand-primary tracking-widest font-bold">COULEUR</th>
                <th v-for="size in SIZES" :key="size" class="px-2 py-2 text-center text-brand-primary tracking-widest font-bold">{{ size }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="color in colors" :key="color" class="border-t border-gray-50">
                <td class="px-3 py-2 font-semibold text-gray-700">{{ color }}</td>
                <td v-for="size in SIZES" :key="size" class="px-2 py-1.5 text-center">
                  <input
                    v-model.number="stockGrid[color][size]"
                    type="number"
                    min="0"
                    class="w-12 text-center border rounded px-1 py-1 text-xs transition"
                    :class="(stockGrid[color][size] ?? 0) === 0
                      ? 'border-red-300 text-red-500 bg-red-50'
                      : 'border-brand-accent/30 bg-brand-pale text-gray-800'"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p v-if="stockSuccess" class="text-green-600 text-xs mt-3">Stock sauvegardé ✓</p>
        <button
          :disabled="stockLoading || colors.length === 0"
          class="mt-4 w-full bg-brand-primary text-white py-2.5 rounded-lg font-bold text-sm tracking-wide hover:bg-brand-secondary transition disabled:opacity-50"
          @click="saveStock"
        >{{ stockLoading ? 'Enregistrement...' : 'SAUVEGARDER LE STOCK' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: 'admin' })

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const

const route = useRoute()
const productId = route.params.id as string

interface AdminProduct { id: number; name: string; category_id: number; price: number; image: string | null; badge: string | null; description: string | null }
interface StockRow { size: string; color: string; quantity: number }
interface Category { id: number; name: string }

const { data: productData }    = await useFetch<AdminProduct>(`/api/admin/products/${productId}`)
const { data: categoriesData } = await useFetch<Category[]>('/api/admin/categories')
const { data: stockData }      = await useFetch<StockRow[]>(`/api/admin/stock/${productId}`)

const categories = computed(() => categoriesData.value ?? [])

const form = reactive({
  name:        productData.value?.name        ?? '',
  category_id: productData.value?.category_id ?? 0,
  price:       productData.value?.price       ?? 0,
  badge:       productData.value?.badge       ?? '',
  description: productData.value?.description ?? '',
  image:       productData.value?.image       ?? '',
})

const colors = ref<string[]>([])
const stockGrid = ref<Record<string, Record<string, number>>>({})

watchEffect(() => {
  if (!stockData.value) return
  const colorSet = [...new Set(stockData.value.map(s => s.color))]
  colors.value = colorSet
  const grid: Record<string, Record<string, number>> = {}
  for (const color of colorSet) {
    grid[color] = {}
    for (const size of SIZES) {
      const entry = stockData.value.find(s => s.color === color && s.size === size)
      grid[color][size] = entry?.quantity ?? 0
    }
  }
  stockGrid.value = grid
})

const newColor = ref('')
function addColor() {
  const c = newColor.value.trim()
  if (!c || colors.value.includes(c)) return
  colors.value.push(c)
  stockGrid.value[c] = Object.fromEntries(SIZES.map(s => [s, 0]))
  newColor.value = ''
}

const fileInput = ref<HTMLInputElement>()
async function uploadImage(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const fd = new FormData()
  fd.append('file', file)
  const result = await $fetch<{ path: string }>('/api/admin/upload', { method: 'POST', body: fd })
  form.image = result.path
}

const productLoading = ref(false)
const productSuccess = ref(false)
async function saveProduct() {
  productLoading.value = true
  productSuccess.value = false
  try {
    await $fetch(`/api/admin/products/${productId}`, {
      method: 'PUT',
      body: { ...form, badge: form.badge || null, image: form.image || null },
    })
    productSuccess.value = true
    setTimeout(() => { productSuccess.value = false }, 3000)
  } finally {
    productLoading.value = false
  }
}

const stockLoading = ref(false)
const stockSuccess = ref(false)
async function saveStock() {
  stockLoading.value = true
  stockSuccess.value = false
  const entries = colors.value.flatMap(color =>
    SIZES.map(size => ({ color, size, quantity: stockGrid.value[color]?.[size] ?? 0 }))
  )
  try {
    await $fetch(`/api/admin/stock/${productId}`, { method: 'PUT', body: { entries } })
    stockSuccess.value = true
    setTimeout(() => { stockSuccess.value = false }, 3000)
  } finally {
    stockLoading.value = false
  }
}
</script>
