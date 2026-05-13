<script setup lang="ts">
import { X, Upload, RotateCcw, ShoppingBag, ImageOff, Sparkles } from 'lucide-vue-next'

const tryOnStore = useTryOnStore()
const cartStore = useCartStore()
const fileInputRef = ref<HTMLInputElement | null>(null)
const previewUrl = ref<string | null>(null)
const validationError = ref<string | null>(null)
const validationWarning = ref<string | null>(null)
const isValidating = ref(false)

const goodTips = [
  'Corps entier visible (tête aux pieds)',
  'Debout, face à l\'appareil',
  'Fond uni et clair (blanc, beige)',
  'Bonne luminosité, pas de contre-jour',
]

const badTips = [
  'Photo floue ou trop sombre',
  'De dos ou de profil',
  'Bras ou jambes coupés',
  'Fond très chargé ou coloré',
]

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => resolve(e.target?.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function getImageDimensions(dataUrl: string): Promise<{ width: number, height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => reject(new Error())
    img.src = dataUrl
  })
}

async function validateAndLoad(file: File) {
  validationError.value = null
  validationWarning.value = null
  isValidating.value = true
  await nextTick()

  const allowedMime = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  const allowedExt = ['.jpg', '.jpeg', '.png', '.webp']
  const ext = '.' + (file.name.split('.').pop()?.toLowerCase() ?? '')
  const mimeOk = file.type === '' || allowedMime.includes(file.type)
  const extOk = allowedExt.includes(ext)
  if (!mimeOk || !extOk) {
    validationError.value = 'Format non supporté — utilisez JPG, PNG ou WEBP.'
    isValidating.value = false
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    validationError.value = `Fichier trop lourd (${(file.size / 1024 / 1024).toFixed(1)} Mo) — maximum 5 Mo.`
    isValidating.value = false
    return
  }

  let dataUrl: string
  try {
    dataUrl = await readFileAsDataUrl(file)
  }
  catch {
    validationError.value = 'Impossible de lire le fichier. Essayez un autre.'
    isValidating.value = false
    return
  }

  let dims: { width: number, height: number }
  try {
    dims = await getImageDimensions(dataUrl)
  }
  catch {
    validationError.value = "Impossible de charger l'image. Essayez un autre fichier."
    isValidating.value = false
    return
  }

  if (dims.width < 200 || dims.height < 200) {
    validationError.value = `Image trop petite (${dims.width}×${dims.height}px) — minimum 200×200 px.`
    isValidating.value = false
    return
  }

  if (Math.max(dims.width, dims.height) > 2000) {
    validationWarning.value = `Image très grande (${dims.width}×${dims.height}px) — elle sera redimensionnée automatiquement.`
  }
  else if (dims.width > dims.height) {
    validationWarning.value = 'Photo horizontale détectée — une photo verticale (portrait) donne de meilleurs résultats.'
  }

  previewUrl.value = dataUrl
  tryOnStore.personImageBase64 = dataUrl.split(',')[1] ?? dataUrl
  isValidating.value = false
}

const step = computed(() => {
  if (tryOnStore.resultUrl || tryOnStore.error) return 'result'
  if (tryOnStore.isLoading) return 'loading'
  if (previewUrl.value) return 'preview'
  return 'upload'
})

function onFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  validateAndLoad(file)
}

function onDrop(event: DragEvent) {
  event.preventDefault()
  const file = event.dataTransfer?.files?.[0]
  if (!file) return
  validateAndLoad(file)
}

function reset() {
  previewUrl.value = null
  validationError.value = null
  validationWarning.value = null
  tryOnStore.reset()
  if (fileInputRef.value) fileInputRef.value.value = ''
}

const showVariantPicker = ref(false)

function addToCart() {
  showVariantPicker.value = true
}

function onVariantConfirmed({ size, color }: { size: string; color: string }) {
  if (tryOnStore.selectedProduct) {
    cartStore.addItem(tryOnStore.selectedProduct.id, size, color)
  }
  showVariantPicker.value = false
  tryOnStore.close()
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="tryOnStore.isOpen"
        class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-brand-dark/50 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Essayage virtuel"
        @click.self="tryOnStore.close()"
      >
        <div class="bg-white rounded-lg w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl">

          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-5 border-b border-brand-accent/30">
            <div>
              <h2 class="font-display text-xl font-bold text-brand-primary">Essayage Virtuel IA</h2>
              <p v-if="tryOnStore.selectedProduct" class="font-body text-sm text-brand-primary/50 mt-0.5">
                {{ tryOnStore.selectedProduct.name }}
              </p>
            </div>
            <button
              class="p-2 text-brand-primary/40 hover:text-brand-secondary transition-colors rounded-full hover:bg-brand-pale"
              aria-label="Fermer"
              @click="tryOnStore.close()"
            >
              <X :size="20" />
            </button>
          </div>

          <div class="p-6">

            <!-- Alertes globales -->
            <div v-if="validationError" class="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-4">
              <svg class="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
              </svg>
              <p class="font-body text-xs text-red-600 leading-relaxed">{{ validationError }}</p>
            </div>
            <div v-if="validationWarning" class="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-4">
              <svg class="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
              </svg>
              <p class="font-body text-xs text-amber-700 leading-relaxed">{{ validationWarning }}</p>
            </div>

            <!-- ═══ UPLOAD — 2 colonnes ═══ -->
            <div v-if="step === 'upload'" class="grid grid-cols-1 md:grid-cols-2 gap-6">

              <!-- Produit sélectionné -->
              <div v-if="tryOnStore.selectedProduct" class="flex flex-col gap-4">
                <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest">Article sélectionné</p>
                <div class="rounded-lg overflow-hidden border border-brand-accent/30 aspect-[3/4] bg-brand-pale">
                  <img
                    :src="tryOnStore.selectedProduct.image"
                    :alt="tryOnStore.selectedProduct.name"
                    class="w-full h-full object-cover object-center"
                  />
                </div>
                <div>
                  <p class="font-display font-bold text-brand-primary text-base">{{ tryOnStore.selectedProduct.name }}</p>
                  <p class="font-body text-sm text-brand-primary/50 mt-0.5">{{ tryOnStore.selectedProduct.price.toLocaleString('fr-FR') }} FCFA</p>
                </div>
              </div>

              <!-- Zone d'upload -->
              <div class="flex flex-col gap-4">
                <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest">Votre photo</p>
                <div
                  class="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors bg-brand-light/30 flex-1 flex flex-col items-center justify-center"
                  :class="validationError ? 'border-red-300 bg-red-50/30' : 'border-brand-accent/30 hover:border-brand-primary'"
                  role="button"
                  aria-label="Zone d'upload de photo"
                  @click="fileInputRef?.click()"
                  @dragover.prevent
                  @drop="onDrop"
                >
                  <div v-if="isValidating" class="flex flex-col items-center gap-3">
                    <div class="w-8 h-8 border-2 border-brand-accent/30 border-t-brand-primary rounded-full animate-spin" />
                    <p class="font-body text-sm text-brand-primary/60">Vérification en cours…</p>
                  </div>
                  <div v-else class="flex flex-col items-center gap-2">
                    <Upload :size="32" :class="validationError ? 'text-red-400' : 'text-brand-primary/40'" aria-hidden="true" />
                    <p class="font-body text-sm font-semibold text-brand-primary">Cliquez ou glissez votre photo</p>
                    <p class="font-body text-xs text-brand-primary/40">JPG, PNG, WEBP — max 5 MB</p>
                  </div>
                  <input
                    ref="fileInputRef"
                    type="file"
                    accept="image/*"
                    class="hidden"
                    aria-label="Sélectionner une photo"
                    @change="onFileChange"
                  />
                </div>

                <!-- Conseils -->
                <div class="border border-brand-accent/30 rounded-lg overflow-hidden text-xs">
                  <div class="bg-brand-pale/40 px-3 py-2 font-body font-bold text-brand-primary uppercase tracking-widest" style="font-size:10px">
                    Conseils pour un meilleur résultat
                  </div>
                  <div class="p-3 grid grid-cols-2 gap-2">
                    <div>
                      <p class="font-bold text-green-700 uppercase tracking-widest mb-1.5 flex items-center gap-1" style="font-size:9px">
                        <span class="w-3 h-3 rounded-full bg-green-100 flex items-center justify-center text-green-600" style="font-size:8px">✓</span>
                        Idéal
                      </p>
                      <ul class="space-y-1">
                        <li v-for="tip in goodTips" :key="tip" class="flex items-start gap-1">
                          <span class="text-green-500 flex-shrink-0">✓</span>
                          <span class="font-body text-brand-primary/70 leading-tight">{{ tip }}</span>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <p class="font-bold text-red-600 uppercase tracking-widest mb-1.5 flex items-center gap-1" style="font-size:9px">
                        <span class="w-3 h-3 rounded-full bg-red-100 flex items-center justify-center text-red-500" style="font-size:8px">✕</span>
                        À éviter
                      </p>
                      <ul class="space-y-1">
                        <li v-for="tip in badTips" :key="tip" class="flex items-start gap-1">
                          <span class="text-red-400 flex-shrink-0">✕</span>
                          <span class="font-body text-brand-primary/70 leading-tight">{{ tip }}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ═══ PREVIEW — 3 colonnes ═══ -->
            <div v-else-if="step === 'preview'" class="grid grid-cols-1 md:grid-cols-3 gap-4">

              <!-- Col 1 : Produit -->
              <div v-if="tryOnStore.selectedProduct" class="flex flex-col gap-3">
                <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest text-center">Article</p>
                <div class="rounded-lg overflow-hidden border border-brand-accent/30 aspect-[3/4] bg-brand-pale">
                  <img :src="tryOnStore.selectedProduct.image" :alt="tryOnStore.selectedProduct.name" class="w-full h-full object-cover" />
                </div>
                <p class="font-display font-bold text-brand-primary text-sm text-center">{{ tryOnStore.selectedProduct.name }}</p>
              </div>

              <!-- Col 2 : Votre photo -->
              <div class="flex flex-col gap-3">
                <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest text-center">Votre photo</p>
                <div class="rounded-lg overflow-hidden border-2 border-brand-accent/30 aspect-[3/4]">
                  <img :src="previewUrl!" alt="Votre photo" class="w-full h-full object-cover" />
                </div>
                <button
                  class="flex items-center justify-center gap-2 border border-brand-accent/30 text-brand-primary font-body text-xs px-3 py-2 rounded-sm hover:border-brand-primary hover:text-brand-secondary transition-colors"
                  @click="reset"
                >
                  <RotateCcw :size="12" />
                  Changer la photo
                </button>
              </div>

              <!-- Col 3 : Résultat (placeholder + bouton générer) -->
              <div class="flex flex-col gap-3">
                <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest text-center">Résultat</p>
                <div class="rounded-lg border-2 border-dashed border-brand-accent/40 aspect-[3/4] bg-brand-pale/50 flex flex-col items-center justify-center gap-4 p-4">
                  <Sparkles :size="36" class="text-brand-primary/20" />
                  <p class="font-body text-xs text-brand-primary/40 text-center leading-relaxed">
                    Cliquez sur Générer pour voir comment cet article vous va
                  </p>
                  <button
                    class="flex items-center justify-center gap-2 bg-brand-primary text-white font-body font-semibold text-xs px-5 py-2.5 rounded-sm hover:bg-brand-secondary transition-colors w-full"
                    @click="tryOnStore.generate()"
                  >
                    <Sparkles :size="13" />
                    Générer l'essayage
                  </button>
                </div>
              </div>
            </div>

            <!-- ═══ LOADING — 3 colonnes ═══ -->
            <div v-else-if="step === 'loading'" class="grid grid-cols-1 md:grid-cols-3 gap-4">

              <!-- Col 1 : Produit -->
              <div v-if="tryOnStore.selectedProduct" class="flex flex-col gap-3">
                <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest text-center">Article</p>
                <div class="rounded-lg overflow-hidden border border-brand-accent/30 aspect-[3/4] bg-brand-pale">
                  <img :src="tryOnStore.selectedProduct.image" :alt="tryOnStore.selectedProduct.name" class="w-full h-full object-cover" />
                </div>
              </div>

              <!-- Col 2 : Votre photo -->
              <div class="flex flex-col gap-3">
                <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest text-center">Votre photo</p>
                <div class="rounded-lg overflow-hidden border-2 border-brand-accent/30 aspect-[3/4]">
                  <img :src="previewUrl!" alt="Votre photo" class="w-full h-full object-cover" />
                </div>
              </div>

              <!-- Col 3 : Génération en cours -->
              <div class="flex flex-col gap-3">
                <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest text-center">Résultat</p>
                <div class="rounded-lg border-2 border-dashed border-brand-primary/20 aspect-[3/4] bg-brand-pale/50 flex flex-col items-center justify-center gap-4">
                  <div class="relative w-14 h-14">
                    <div class="absolute inset-0 border-4 border-brand-accent/30 rounded-full" />
                    <div class="absolute inset-0 border-4 border-transparent border-t-brand-primary rounded-full animate-spin" />
                  </div>
                  <div class="text-center px-4">
                    <p class="font-display text-sm font-bold text-brand-primary">IA en cours…</p>
                    <p class="font-body text-xs text-brand-primary/50 mt-1">5–17 secondes</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- ═══ RESULT — 3 colonnes ═══ -->
            <div v-else-if="step === 'result'">
              <div v-if="tryOnStore.error" class="flex flex-col items-center gap-4 py-8">
                <ImageOff :size="40" class="text-red-300" />
                <p class="font-body text-sm text-red-500 text-center">{{ tryOnStore.error }}</p>
                <button
                  class="border border-brand-primary text-brand-primary font-body text-sm px-6 py-2.5 rounded-sm hover:bg-brand-primary hover:text-white transition-colors"
                  @click="reset"
                >Réessayer</button>
              </div>
              <div v-else class="flex flex-col gap-6">
                <div v-if="tryOnStore.alreadyTried" class="w-full bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-center">
                  <p class="font-body text-xs text-amber-700">Vous avez déjà essayé cet article — voici votre résultat précédent.</p>
                </div>

                <!-- 3 colonnes résultat -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <!-- Col 1 : Produit -->
                  <div v-if="tryOnStore.selectedProduct" class="flex flex-col gap-3">
                    <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest text-center">Article</p>
                    <div class="rounded-lg overflow-hidden border border-brand-accent/30 aspect-[3/4] bg-brand-pale">
                      <img :src="tryOnStore.selectedProduct.image" :alt="tryOnStore.selectedProduct.name" class="w-full h-full object-cover" />
                    </div>
                    <p class="font-display font-bold text-brand-primary text-sm text-center">{{ tryOnStore.selectedProduct.name }}</p>
                  </div>

                  <!-- Col 2 : Votre photo -->
                  <div class="flex flex-col gap-3">
                    <p class="font-body text-xs font-bold text-brand-primary/50 uppercase tracking-widest text-center">Votre photo</p>
                    <div class="rounded-lg overflow-hidden border-2 border-brand-accent/30 aspect-[3/4]">
                      <img :src="previewUrl!" alt="Votre photo originale" class="w-full h-full object-cover" />
                    </div>
                  </div>

                  <!-- Col 3 : Résultat -->
                  <div class="flex flex-col gap-3">
                    <p class="font-body text-xs font-bold text-brand-primary uppercase tracking-widest text-center font-semibold">Résultat ✓</p>
                    <div class="rounded-lg overflow-hidden border-2 border-brand-primary/30 aspect-[3/4] ring-2 ring-brand-primary/10">
                      <img :src="tryOnStore.resultUrl!" alt="Résultat essayage virtuel" class="w-full h-full object-cover" />
                    </div>
                  </div>
                </div>

                <!-- Actions -->
                <div class="flex flex-wrap justify-center gap-3">
                  <button
                    v-if="!tryOnStore.alreadyTried"
                    class="flex items-center gap-2 border border-brand-accent/30 text-brand-primary font-body text-sm px-5 py-2.5 rounded-sm hover:border-brand-primary hover:text-brand-secondary transition-colors"
                    @click="reset"
                  >
                    <RotateCcw :size="14" />
                    Recommencer
                  </button>
                  <button
                    class="flex items-center gap-2 bg-brand-primary text-white font-body font-semibold text-sm px-6 py-2.5 rounded-sm hover:bg-brand-secondary transition-colors"
                    @click="addToCart"
                  >
                    <ShoppingBag :size="14" />
                    Ajouter au panier
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <SizeColorPicker
    v-if="showVariantPicker && tryOnStore.selectedProduct"
    :product-id="tryOnStore.selectedProduct.id"
    :product-name="tryOnStore.selectedProduct.name"
    @confirm="onVariantConfirmed"
    @close="showVariantPicker = false"
  />
</template>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: all 0.3s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.95); }
</style>
