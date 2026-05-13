export default defineNuxtRouteMiddleware(async () => {
  try {
    await $fetch('/api/admin/auth/check')
  }
  catch {
    return navigateTo('/admin/login')
  }
})
