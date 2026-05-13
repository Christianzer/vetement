import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useNewsletterStore = defineStore('newsletter', () => {
  const email = ref('')
  const loading = ref(false)
  const success = ref(false)
  const error = ref('')

  async function subscribe() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.value)) {
      error.value = 'Adresse email invalide'
      return
    }
    loading.value = true
    error.value = ''
    await new Promise(resolve => setTimeout(resolve, 1000))
    success.value = true
    loading.value = false
  }

  return { email, loading, success, error, subscribe }
})
