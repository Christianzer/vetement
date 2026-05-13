<script setup lang="ts">
const productStore = useProductStore()
const activeCategory = ref<string>('Tous')
const page = ref(1)
const PER_PAGE = 6

const filteredProducts = computed(() => productStore.getByCategory(activeCategory.value))
const totalPages = computed(() => Math.ceil(filteredProducts.value.length / PER_PAGE))
const paginatedProducts = computed(() => {
  const start = (page.value - 1) * PER_PAGE
  return filteredProducts.value.slice(start, start + PER_PAGE)
})

function setCategory(cat: string) {
  activeCategory.value = cat
  page.value = 1
}
</script>

<template>
  <section id="collections" class="bg-white py-20 px-4 sm:px-6 lg:px-8" aria-label="Nos collections">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-12">
        <span class="font-body text-xs text-brand-primary tracking-widest uppercase font-semibold">Découvrez</span>
        <h2 class="font-display text-3xl sm:text-4xl font-bold text-brand-primary mt-2 mb-4">Nos Collections</h2>
        <div class="w-16 h-0.5 bg-brand-primary mx-auto" />
      </div>

      <div class="flex flex-wrap justify-center gap-2 mb-10" role="tablist" aria-label="Filtres catégories">
        <button
          v-for="cat in productStore.categories"
          :key="cat"
          class="font-body text-sm font-medium px-5 py-2 rounded-sm border transition-all duration-200 tracking-wide"
          :class="activeCategory === cat
            ? 'bg-brand-primary text-white border-brand-primary'
            : 'bg-white text-brand-primary border-brand-accent/30 hover:border-brand-primary hover:text-brand-secondary'"
          role="tab"
          :aria-selected="activeCategory === cat"
          @click="setCategory(cat)"
        >
          {{ cat }}
        </button>
      </div>

      <TransitionGroup
        name="grid-fade"
        tag="div"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <ProductCard
          v-for="product in paginatedProducts"
          :key="product.id"
          :product="product"
        />
      </TransitionGroup>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="flex items-center justify-center gap-3 mt-12">
        <button
          :disabled="page <= 1"
          class="px-5 py-2 text-sm font-semibold border transition-all duration-200"
          :class="page <= 1
            ? 'border-brand-accent/30 text-brand-accent cursor-not-allowed'
            : 'border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white'"
          @click="page--"
        >
          ← Préc.
        </button>

        <div class="flex items-center gap-2">
          <button
            v-for="p in totalPages"
            :key="p"
            class="w-9 h-9 text-sm font-bold border transition-all duration-200"
            :class="p === page
              ? 'bg-brand-primary text-white border-brand-primary'
              : 'bg-white text-brand-primary border-brand-accent/30 hover:border-brand-primary'"
            @click="page = p"
          >
            {{ p }}
          </button>
        </div>

        <button
          :disabled="page >= totalPages"
          class="px-5 py-2 text-sm font-semibold border transition-all duration-200"
          :class="page >= totalPages
            ? 'border-brand-accent/30 text-brand-accent cursor-not-allowed'
            : 'border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white'"
          @click="page++"
        >
          Suiv. →
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid-fade-enter-active, .grid-fade-leave-active { transition: all 0.3s ease; }
.grid-fade-enter-from, .grid-fade-leave-to { opacity: 0; transform: scale(0.95); }
</style>
