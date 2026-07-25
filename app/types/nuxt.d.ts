import type { DehydratedState } from '@tanstack/vue-query'

declare module '#app' {
  interface NuxtPayload {
    vueQueryState?: DehydratedState
  }
}

export {}
