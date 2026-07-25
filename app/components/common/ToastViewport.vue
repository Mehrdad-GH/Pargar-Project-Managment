<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2" aria-live="polite" aria-atomic="true">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          role="status"
          class="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-success/30 bg-surface px-4 py-3 text-sm text-text-primary shadow-xl"
        >
          <CircleCheck class="size-5 shrink-0 text-success" />
          <span class="flex-1">{{ toast.message }}</span>
          <button type="button" class="rounded-md p-1 text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary" aria-label="بستن اعلان" @click="dismiss(toast.id)">
            <X class="size-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { CircleCheck, X } from '@lucide/vue'

const { toasts, dismiss } = useToast()
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: opacity 150ms ease, transform 150ms ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}
</style>