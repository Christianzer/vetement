<template>
  <div class="space-y-5">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-xl font-black text-gray-800 tracking-wide">Catégories</h1>
        <p class="text-xs text-gray-400 mt-0.5">{{ categories.length }} catégorie{{ categories.length > 1 ? 's' : '' }}</p>
      </div>
    </div>

    <div class="grid grid-cols-5 gap-5">
      <!-- Left: form + list -->
      <div class="col-span-3 space-y-4">
        <!-- Add form -->
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p class="text-[10px] font-bold tracking-[2px] text-brand-primary uppercase mb-4">Nouvelle catégorie</p>
          <form class="flex gap-3" @submit.prevent="addCategory">
            <div class="relative flex-1">
              <Tag class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
              <input
                v-model="newName"
                placeholder="Nom de la catégorie"
                required
                class="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 transition"
              />
            </div>
            <button
              type="submit"
              class="flex items-center gap-2 bg-brand-primary text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-brand-secondary transition whitespace-nowrap"
            >
              <Plus class="w-4 h-4" /> Ajouter
            </button>
          </form>
          <p v-if="error" class="text-red-500 text-xs mt-2 flex items-center gap-1.5">
            <AlertCircle class="w-3.5 h-3.5" /> {{ error }}
          </p>
        </div>

        <!-- List -->
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div v-if="categories.length === 0" class="flex flex-col items-center justify-center py-12 text-gray-400">
            <LayoutGrid class="w-8 h-8 mb-2 text-gray-200" />
            <p class="text-sm">Aucune catégorie pour l'instant</p>
          </div>
          <div
            v-for="cat in categories"
            :key="cat.id"
            class="flex items-center gap-4 px-5 py-4 border-b border-gray-50 last:border-0 group"
          >
            <!-- Editing mode -->
            <template v-if="editing === cat.id">
              <div class="flex-1 flex items-center gap-3">
                <input
                  v-model="editName"
                  class="flex-1 text-sm border border-brand-primary rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-brand-primary/30"
                  @keydown.enter.prevent="saveEdit(cat.id)"
                  @keydown.escape="editing = null"
                />
                <button
                  class="bg-brand-primary text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-brand-secondary transition"
                  @click="saveEdit(cat.id)"
                >Enregistrer</button>
                <button class="text-gray-400 hover:text-gray-600 transition p-2" @click="editing = null">
                  <X class="w-4 h-4" />
                </button>
              </div>
            </template>

            <!-- View mode -->
            <template v-else>
              <div class="w-9 h-9 bg-brand-pale rounded-lg flex items-center justify-center flex-shrink-0">
                <LayoutGrid class="w-4 h-4 text-brand-primary" />
              </div>
              <div class="flex-1">
                <p class="font-bold text-gray-800 text-sm">{{ cat.name }}</p>
                <p class="text-xs text-gray-400 mt-0.5">{{ cat.product_count }} produit{{ cat.product_count !== 1 ? 's' : '' }}</p>
              </div>
              <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                <button
                  class="flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-pale px-3 py-1.5 rounded-lg transition"
                  @click="startEdit(cat)"
                >
                  <Pencil class="w-3.5 h-3.5" /> Éditer
                </button>
                <button
                  class="flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:bg-red-50 px-3 py-1.5 rounded-lg transition"
                  @click="deleteCategory(cat.id, cat.name)"
                >
                  <Trash2 class="w-3.5 h-3.5" /> Supprimer
                </button>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- Right: info panel -->
      <div class="col-span-2 space-y-4">
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p class="text-[10px] font-bold tracking-[2px] text-brand-primary uppercase mb-4">Répartition</p>
          <div class="space-y-3">
            <div
              v-for="cat in sortedCategories"
              :key="cat.id"
              class="space-y-1.5"
            >
              <div class="flex justify-between text-sm">
                <span class="text-gray-700 font-medium">{{ cat.name }}</span>
                <span class="text-gray-400 text-xs">{{ cat.product_count }} produit{{ cat.product_count !== 1 ? 's' : '' }}</span>
              </div>
              <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  class="h-full bg-brand-primary rounded-full transition-all"
                  :style="{ width: `${maxCount > 0 ? (cat.product_count / maxCount) * 100 : 0}%` }"
                />
              </div>
            </div>
            <div v-if="categories.length === 0" class="text-gray-400 text-sm text-center py-4">
              Aucune donnée
            </div>
          </div>
        </div>

        <div class="bg-brand-pale rounded-xl border border-brand-accent/40 p-5">
          <p class="text-[10px] font-bold tracking-[2px] text-brand-primary uppercase mb-3">Bon à savoir</p>
          <ul class="text-xs text-brand-secondary space-y-2 leading-relaxed">
            <li class="flex items-start gap-2">
              <span class="mt-0.5 text-brand-primary">•</span>
              Supprimer une catégorie qui contient des produits est impossible.
            </li>
            <li class="flex items-start gap-2">
              <span class="mt-0.5 text-brand-primary">•</span>
              Les produits sans catégorie n'apparaissent pas sur la boutique.
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus, Tag, Pencil, Trash2, X, AlertCircle, LayoutGrid } from 'lucide-vue-next'

definePageMeta({ middleware: 'admin', layout: 'admin' })

interface Category { id: number; name: string; product_count: number }

const { data, refresh } = await useFetch<Category[]>('/api/admin/categories')
const categories = computed(() => data.value ?? [])

const sortedCategories = computed(() =>
  [...categories.value].sort((a, b) => b.product_count - a.product_count)
)
const maxCount = computed(() => Math.max(...categories.value.map(c => c.product_count), 1))

const newName  = ref('')
const editing  = ref<number | null>(null)
const editName = ref('')
const error    = ref('')

async function addCategory() {
  error.value = ''
  try {
    await $fetch('/api/admin/categories', { method: 'POST', body: { name: newName.value } })
    newName.value = ''
    await refresh()
  }
  catch (e: any) { error.value = e.data?.message ?? 'Erreur lors de la création' }
}

function startEdit(cat: Category) {
  editing.value = cat.id
  editName.value = cat.name
  error.value = ''
}

async function saveEdit(id: number) {
  error.value = ''
  try {
    await $fetch(`/api/admin/categories/${id}`, { method: 'PUT', body: { name: editName.value } })
    editing.value = null
    await refresh()
  }
  catch (e: any) { error.value = e.data?.message ?? 'Erreur lors de la modification' }
}

async function deleteCategory(id: number, name: string) {
  error.value = ''
  if (!confirm(`Supprimer la catégorie "${name}" ?`)) return
  try {
    await $fetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
    await refresh()
  }
  catch (e: any) { error.value = e.data?.message ?? 'Impossible de supprimer (produits liés ?)' }
}
</script>
