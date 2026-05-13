<script setup lang="ts">
const steps = [
  { num: '01', label: 'Choisissez une tenue' },
  { num: '02', label: 'Chargez votre photo' },
  { num: '03', label: 'Voyez le résultat' },
]

function scrollToCollections() {
  document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' })
}

function openTryOn() {
  document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section
    class="min-h-screen bg-brand-light pt-16 flex flex-col items-center justify-center relative overflow-hidden"
    aria-label="Section principale"
  >
    <!-- Watermark -->
    <div class="absolute bottom-[-4%] left-0 pointer-events-none select-none overflow-hidden z-0 w-full flex justify-center">
      <span class="font-display font-bold leading-none watermark">2026</span>
    </div>

    <!-- Filigrane lignes décoratives -->
    <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <div class="absolute top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-brand-accent/20 to-transparent" style="left: 20%" />
      <div class="absolute top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-brand-accent/20 to-transparent" style="right: 20%" />
    </div>

    <!-- Contenu principal centré -->
    <div class="relative z-10 flex flex-col items-center text-center px-4 max-w-4xl mx-auto w-full">

      <!-- Médaillon logo -->
      <div class="hero-item relative w-24 h-24 mb-10" style="animation-delay:0.05s">
        <div class="absolute inset-0 rounded-full border border-brand-primary/10 animate-spin-slow" />
        <div class="absolute inset-[4px] rounded-full border border-dashed border-brand-accent/40 animate-spin-reverse" />
        <div class="absolute inset-[10px] rounded-full border border-brand-accent/30 bg-white overflow-hidden flex items-center justify-center">
          <NuxtImg
            src="/images/logo.jpg"
            alt="SB Luxury"
            class="w-full h-full object-contain"
            loading="eager"
          />
        </div>
      </div>

      <!-- Overline -->
      <div class="hero-item flex items-center gap-3 mb-10" style="animation-delay:0.12s">
        <div class="w-8 h-px bg-brand-primary" />
        <span class="font-body text-brand-primary font-bold uppercase tracking-[0.38em]" style="font-size:10px">
          SB Luxury ® · Collection 2026
        </span>
        <div class="w-8 h-px bg-brand-primary" />
      </div>

      <!-- Titre 3 lignes -->
      <h1 class="hero-item font-display font-bold leading-[0.95] mb-8" style="animation-delay:0.22s">
        <span class="block text-brand-primary" style="font-size:clamp(46px,6vw,90px)">L'Élégance</span>
        <span class="block title-outlined" style="font-size:clamp(46px,6vw,90px)">à votre</span>
        <span class="block text-brand-secondary" style="font-size:clamp(46px,6vw,90px)">mesure.</span>
      </h1>

      <!-- Description -->
      <p
        class="hero-item font-body text-brand-primary/55 leading-relaxed mb-10 max-w-sm tracking-wide"
        style="animation-delay:0.34s; font-size:13px"
      >
        Collections exclusives — Style, Prestige &amp; Authenticité.<br>
        Confection artisanale pour l'homme d'exception.
      </p>

      <!-- CTAs horizontaux -->
      <div class="hero-item flex flex-wrap justify-center gap-3 mb-16" style="animation-delay:0.46s">
        <button
          class="bg-brand-primary text-white font-body font-bold uppercase tracking-[0.2em] hover:bg-brand-secondary transition-colors duration-200 px-8 py-4"
          style="font-size:11px"
          @click="scrollToCollections"
        >
          Découvrir la Collection
        </button>
        <button
          class="border border-brand-primary/30 text-brand-primary font-body font-semibold uppercase tracking-[0.2em] hover:border-brand-secondary hover:text-brand-secondary transition-colors duration-200 px-8 py-4"
          style="font-size:11px"
          @click="openTryOn"
        >
          Essayer Maintenant
        </button>
      </div>

      <!-- Séparateur + étapes AI -->
      <div class="hero-item w-full max-w-md border-t border-brand-accent/30 pt-8" style="animation-delay:0.58s">
        <div class="flex items-center justify-center gap-2 mb-6">
          <span class="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
          <span class="font-body text-brand-primary font-bold uppercase tracking-[0.38em]" style="font-size:10px">
            IA · Essayage virtuel
          </span>
        </div>
        <div class="flex w-full">
          <div
            v-for="(step, i) in steps"
            :key="i"
            class="flex-1 flex flex-col items-center gap-2"
          >
            <span class="font-body text-brand-primary font-bold tracking-widest" style="font-size:10px">{{ step.num }}</span>
            <div class="w-full h-px bg-brand-primary/12" />
            <span class="font-body text-brand-primary/45 leading-snug tracking-wide text-center px-1" style="font-size:10px">
              {{ step.label }}
            </span>
          </div>
        </div>
      </div>

      <!-- Scroll indicator -->
      <div class="hero-item hidden md:flex items-center gap-4 mt-10" style="animation-delay:0.7s">
        <div class="relative w-14 h-px bg-brand-primary/15 overflow-hidden">
          <div class="absolute inset-y-0 left-0 w-5 bg-brand-primary animate-scroll-h" />
        </div>
        <span class="font-body text-brand-primary/30 uppercase tracking-[0.4em]" style="font-size:10px">Défiler</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.watermark {
  font-size: clamp(90px, 16vw, 220px);
  color: transparent;
  -webkit-text-stroke: 1px rgba(13, 30, 58, 0.05);
}

.title-outlined {
  color: transparent;
  -webkit-text-stroke: 1.5px rgba(13, 30, 58, 0.28);
}

.hero-item {
  opacity: 0;
  transform: translateY(20px);
  animation: reveal 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes reveal {
  to { opacity: 1; transform: translateY(0); }
}

@keyframes scrollH {
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(500%); }
}
.animate-scroll-h { animation: scrollH 2s ease-in-out infinite; }

@keyframes spinSlow    { to { transform: rotate(360deg); } }
@keyframes spinReverse { to { transform: rotate(-360deg); } }
.animate-spin-slow    { animation: spinSlow    16s linear infinite; }
.animate-spin-reverse { animation: spinReverse 11s linear infinite; }
</style>
