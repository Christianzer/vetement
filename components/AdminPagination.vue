<template>
  <div class="flex items-center justify-between px-4 py-3 border-t border-gray-100">
    <span class="text-xs text-gray-400">
      {{ total }} résultat{{ total > 1 ? 's' : '' }} · Page {{ page }} / {{ totalPages || 1 }}
    </span>
    <div class="flex gap-2">
      <button
        :disabled="page <= 1"
        class="px-3 py-1.5 text-xs font-bold rounded-lg border transition"
        :class="page <= 1
          ? 'border-gray-100 text-gray-300 cursor-not-allowed'
          : 'border-brand-primary text-brand-primary hover:bg-brand-pale'"
        @click="$emit('update:page', page - 1)"
      >← Préc.</button>
      <button
        :disabled="page >= totalPages"
        class="px-3 py-1.5 text-xs font-bold rounded-lg border transition"
        :class="page >= totalPages
          ? 'border-gray-100 text-gray-300 cursor-not-allowed'
          : 'border-brand-primary text-brand-primary hover:bg-brand-pale'"
        @click="$emit('update:page', page + 1)"
      >Suiv. →</button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ page: number; totalPages: number; total: number }>()
defineEmits<{ 'update:page': [value: number] }>()
</script>
