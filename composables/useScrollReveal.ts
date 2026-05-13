import { useIntersectionObserver } from '@vueuse/core'
import type { Ref } from 'vue'

export function useScrollReveal(target: Ref<HTMLElement | null>) {
  useIntersectionObserver(
    target,
    ([{ isIntersecting }]) => {
      if (isIntersecting && target.value) {
        target.value.classList.add('is-visible')
      }
    },
    { threshold: 0.15 },
  )
}
