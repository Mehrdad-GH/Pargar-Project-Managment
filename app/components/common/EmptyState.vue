<template>
  <div class="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
    <div class="mb-4 flex size-12 items-center justify-center rounded-full bg-surface-hover text-text-muted">
      <slot name="icon">
        <Inbox class="size-6" />
      </slot>
    </div>
    <h3 class="text-base font-semibold text-text-primary">{{ title }}</h3>
    <p v-if="description" class="mt-2 max-w-md text-sm leading-6 text-text-secondary">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-5">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Inbox } from '@lucide/vue'

defineProps<{
  title: string
  description?: string
}>()
</script>