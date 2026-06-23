import { ref, onMounted, onUnmounted } from 'vue'

// Drives sidebar rail/drawer behaviour without a full breakpoint library.
// Rail fires at < 1024px; mobile drawer fires at < 768px.
export function useBreakpoint() {
  const isRail   = ref(false)
  const isMobile = ref(false)

  const railMQ   = window.matchMedia('(max-width: 1023px)')
  const mobileMQ = window.matchMedia('(max-width: 767px)')

  const update = () => {
    isRail.value   = railMQ.matches
    isMobile.value = mobileMQ.matches
  }

  onMounted(() => {
    update()
    railMQ.addEventListener('change', update)
    mobileMQ.addEventListener('change', update)
  })

  onUnmounted(() => {
    railMQ.removeEventListener('change', update)
    mobileMQ.removeEventListener('change', update)
  })

  return { isRail, isMobile }
}
