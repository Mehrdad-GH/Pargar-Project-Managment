<template>
  <header class="flex h-14 shrink-0 items-center border-b border-border bg-card px-6">
    <nav v-if="breadcrumbs.length" class="flex items-center gap-2 text-sm">
      <template v-for="(crumb, index) in breadcrumbs" :key="index">
        <span v-if="index > 0" class="text-muted-foreground">/</span>
        <NuxtLink
          v-if="crumb.to"
          :to="crumb.to"
          class="text-secondary-foreground transition-fast hover:text-foreground"
        >
          {{ crumb.label }}
        </NuxtLink>
        <span v-else class="font-medium text-foreground">
          {{ crumb.label }}
        </span>
      </template>
    </nav>
    <h1 v-else class="text-lg font-semibold text-foreground">
      {{ pageTitle }}
    </h1>
  </header>
</template>

<script setup lang="ts">
const route = useRoute()

const pageTitle = computed(() => (route.meta.title as string) || 'پرگار')

const breadcrumbs = computed(() => {
  if (route.path.startsWith('/projects/') && route.params.id) {
    return [
      { label: 'پروژه‌ها', to: '/projects' },
      { label: pageTitle.value },
    ]
  }
  return []
})
</script>
