<template>
  <div class="max-w-2xl">
    <div class="flex items-center gap-3 mb-6">
      <NuxtLink to="/admin/products" class="text-brand-primary hover:underline text-sm">← Produits</NuxtLink>
      <h1 class="text-xl font-black text-gray-800 tracking-wide">Nouveau produit</h1>
    </div>

    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <form @submit.prevent="save">
        <div class="grid grid-cols-2 gap-4">
          <div class="col-span-2">
            <label class="admin-label">NOM</label>
            <input v-model="form.name" required class="admin-input" />
          </div>
          <div>
            <label class="admin-label">CATÉGORIE</label>
            <select v-model="form.category_id" required class="admin-input">
              <option value="" disabled>Choisir...</option>
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="admin-label">PRIX (FCFA)</label>
            <input v-model.number="form.price" type="number" min="0" required class="admin-input" />
          </div>
          <div>
            <label class="admin-label">BADGE</label>
            <select v-model="form.badge" class="admin-input">
              <option value="">Aucun</option>
              <option value="Nouveau">Nouveau</option>
              <option value="Bestseller">Bestseller</option>
            </select>
          </div>
          <div class="col-span-2">
            <label class="admin-label">DESCRIPTION</label>
            <textarea v-model="form.description" rows="3" class="admin-input resize-none" />
          </div>
          <div class="col-span-2">
            <label class="admin-label">IMAGE</label>
            <div
              class="border-2 border-dashed border-brand-primary rounded-lg p-5 text-center cursor-pointer bg-brand-pale hover:bg-brand-pale transition"
              @click="fileInput?.click()"
            >
              <img v-if="form.image" :src="form.image" class="h-24 mx-auto object-contain mb-2 rounded" />
              <p class="text-brand-primary text-sm">{{ form.image ? 'Changer l\'image' : 'Glisser-déposer ou cliquer pour uploader' }}</p>
            </div>
            <input ref="fileInput" type="file" accept=".jpg,.jpeg,.png,.webp" class="hidden" @change="uploadImage" />
          </div>
        </div>

        <p v-if="error" class="text-red-500 text-sm mt-4">{{ error }}</p>

        <div class="mt-6 flex gap-3">
          <button
            type="submit"
            :disabled="loading"
            class="bg-brand-primary text-white px-6 py-2.5 rounded-lg font-bold text-sm tracking-wide hover:bg-brand-secondary transition disabled:opacity-50"
          >{{ loading ? 'Enregistrement...' : 'CRÉER LE PRODUIT' }}</button>
          <NuxtLink to="/admin/products" class="px-6 py-2.5 rounded-lg text-sm text-gray-500 hover:underline">Annuler</NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: 'admin' })

const { data: categoriesData } = await useFetch<{ id: number; name: string }[]>('/api/admin/categories')
const categories = computed(() => categoriesData.value ?? [])

const form = reactive({ name: '', category_id: 0, price: 0, badge: '', description: '', image: '' })
const error = ref('')
const loading = ref(false)
const fileInput = ref<HTMLInputElement>()

async function uploadImage(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const fd = new FormData()
  fd.append('file', file)
  const result = await $fetch<{ path: string }>('/api/admin/upload', { method: 'POST', body: fd })
  form.image = result.path
}

async function save() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/products', {
      method: 'POST',
      body: { ...form, badge: form.badge || null, image: form.image || null },
    })
    await navigateTo('/admin/products')
  } catch (e: any) {
    error.value = e.data?.message ?? 'Erreur lors de la création'
  } finally {
    loading.value = false
  }
}
</script>
