<template>
  <div class="min-h-screen bg-brand-pale flex items-center justify-center">
    <div class="bg-white rounded-xl border border-brand-accent/30 shadow-sm p-8 w-full max-w-sm">
      <h1 class="text-brand-primary font-black text-xl tracking-widest text-center mb-1">SB LUXURY</h1>
      <p class="text-gray-400 text-xs tracking-widest text-center mb-8">ADMIN PANEL</p>

      <form @submit.prevent="login">
        <div class="mb-4">
          <label class="admin-label">UTILISATEUR</label>
          <input v-model="form.username" type="text" autocomplete="username" required class="admin-input" />
        </div>
        <div class="mb-6">
          <label class="admin-label">MOT DE PASSE</label>
          <input v-model="form.password" type="password" autocomplete="current-password" required class="admin-input" />
        </div>

        <p v-if="error" class="text-red-500 text-xs text-center mb-4">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-brand-primary text-white font-bold py-2.5 rounded-lg text-sm tracking-widest hover:bg-brand-secondary transition disabled:opacity-50"
        >
          {{ loading ? '...' : 'CONNEXION' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const form = reactive({ username: '', password: '' })
const error = ref('')
const loading = ref(false)

async function login() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/auth/login', { method: 'POST', body: form })
    await navigateTo('/admin')
  } catch {
    error.value = 'Identifiants invalides'
  } finally {
    loading.value = false
  }
}
</script>
