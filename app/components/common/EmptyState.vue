<template>
  <div class="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
    <div class="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
      <slot name="icon">
        <Inbox class="size-6" />
      </slot>
    </div>
    <h3 class="text-base font-semibold text-foreground">{{ title }}</h3>
    <p v-if="description" class="mt-2 max-w-md text-sm leading-6 text-secondary-foreground">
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