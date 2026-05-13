<template>
  <div class="flex min-h-screen bg-gray-50">
    <aside class="w-48 bg-white border-r-2 border-brand-primary flex flex-col shadow-sm flex-shrink-0">
      <div class="p-5">
        <div class="text-brand-primary font-black text-sm tracking-widest mb-1">SB LUXURY</div>
        <div class="text-gray-400 text-xs tracking-widest">ADMIN PANEL</div>
      </div>
      <nav class="flex flex-col gap-1 px-3 flex-1">
        <NuxtLink
          to="/admin"
          class="px-3 py-2 rounded-md text-sm text-gray-600 hover:bg-brand-pale transition"
          active-class="bg-brand-primary text-white font-bold hover:bg-brand-primary"
          exact
        >Dashboard</NuxtLink>
        <NuxtLink
          to="/admin/orders"
          class="px-3 py-2 rounded-md text-sm text-gray-600 hover:bg-brand-pale transition"
          active-class="text-brand-primary font-semibold bg-brand-pale"
        >Commandes</NuxtLink>
        <NuxtLink
          to="/admin/products"
          class="px-3 py-2 rounded-md text-sm text-gray-600 hover:bg-brand-pale transition"
          active-class="text-brand-primary font-semibold bg-brand-pale"
        >Produits</NuxtLink>
        <NuxtLink
          to="/admin/categories"
          class="px-3 py-2 rounded-md text-sm text-gray-600 hover:bg-brand-pale transition"
          active-class="text-brand-primary font-semibold bg-brand-pale"
        >Catégories</NuxtLink>
      </nav>
      <div class="p-4 border-t border-gray-100">
        <button class="text-brand-primary text-sm hover:underline" @click="logout">
          Se déconnecter
        </button>
      </div>
    </aside>
    <main class="flex-1 p-6 overflow-y-auto">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
async function logout() {
  await $fetch('/api/admin/auth/logout', { method: 'POST' })
  await navigateTo('/admin/login')
}
</script>
