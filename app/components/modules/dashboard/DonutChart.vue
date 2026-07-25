<template>
  <div class="min-h-72" aria-label="نمودار وضعیت تسک‌ها">
    <ClientOnly>
      <VueApexCharts type="donut" height="288" :options="chartOptions" :series="series" />
      <template #fallback><UiSkeleton class="h-72 w-full" /></template>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import type { ApexOptions } from 'apexcharts'
import type { TaskStatus } from '~/composables/useDashboardSummary'

const props = defineProps<{ breakdown: Record<TaskStatus, number> }>()
const VueApexCharts = defineAsyncComponent(() => import('vue3-apexcharts'))
const series = computed(() => [props.breakdown.TODO, props.breakdown.IN_PROGRESS, props.breakdown.DONE])
const chartOptions: ApexOptions = {
  chart: { background: 'transparent', foreColor: 'var(--color-text-secondary)', toolbar: { show: false } },
  colors: ['var(--color-warning)', 'var(--color-primary)', 'var(--color-success)'],
  labels: ['در انتظار', 'در حال انجام', 'انجام شده'],
  legend: { position: 'bottom', labels: { colors: 'var(--color-text-secondary)' } },
  dataLabels: { enabled: true },
  stroke: { colors: ['var(--color-surface)'], width: 2 },
  theme: { mode: 'dark' },
  tooltip: { theme: 'dark' },
  noData: { text: 'داده‌ای برای نمایش نیست', style: { color: 'var(--color-text-muted)' } },
}
</script>