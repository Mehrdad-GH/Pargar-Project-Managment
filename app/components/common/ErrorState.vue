<template>
  <div role="alert" class="flex flex-col items-start gap-4 rounded-xl border border-destructive/30 bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex items-start gap-3">
      <CircleAlert class="mt-0.5 size-5 shrink-0 text-destructive" />
      <div>
        <h3 class="font-medium text-foreground">{{ title }}</h3>
        <p class="mt-1 text-sm text-secondary-foreground">{{ message }}</p>
      </div>
    </div>
    <UiButton type="button" variant="outline" size="sm" class="shrink-0 gap-2" @click="$emit('retry')">
      <RefreshCw class="size-4" />
      تلاش دوباره
    </UiButton>
  </div>
</template>

<script setup lang="ts">
import { CircleAlert, RefreshCw } from '@lucide/vue'

withDefaults(defineProps<{
  title?: string
  message: string
}>(), {
  title: 'مشکلی پیش آمد',
})

defineEmits<{ retry: [] }>()
</script>