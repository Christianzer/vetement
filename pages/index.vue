<script setup lang="ts">
useSeoMeta({
  title: 'SB Luxury ® — Mode Masculine Premium',
  description: 'Découvrez les collections exclusives SB Luxury ®. Vêtements masculins premium — Style, Prestige & Authenticité. Essayage virtuel IA disponible.',
  ogTitle: 'SB Luxury ® — Mode Masculine Premium',
  ogDescription: 'Collections exclusives de vêtements masculins SB Luxury. Essayage virtuel IA disponible.',
  ogImage: '/images/image7.jpg',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div class="font-body">
    <AppNavbar />
    <main>
      <HeroSection />
      <TrustBanner />
      <CollectionGrid />
      <WhySection />
      <TestimonialsSection />
      <NewsletterSection />
    </main>
    <AppFooter />
    <TryOnModal />
    <CartDrawer />
  </div>
</template>
