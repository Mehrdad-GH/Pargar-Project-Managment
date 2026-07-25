<template>
  <div role="alert" class="flex flex-col items-start gap-4 rounded-xl border border-danger/30 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex items-start gap-3">
      <CircleAlert class="mt-0.5 size-5 shrink-0 text-danger" />
      <div>
        <h3 class="font-medium text-text-primary">{{ title }}</h3>
        <p class="mt-1 text-sm text-text-secondary">{{ message }}</p>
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