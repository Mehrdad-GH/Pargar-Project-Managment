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
  chart: { background: 'transparent', foreColor: 'hsl(var(--secondary-foreground))', toolbar: { show: false } },
  colors: ['hsl(var(--warning))', 'hsl(var(--primary))', 'hsl(var(--success))'],
  labels: ['در انتظار', 'در حال انجام', 'انجام شده'],
  legend: { position: 'bottom', labels: { colors: 'hsl(var(--secondary-foreground))' } },
  dataLabels: { enabled: true },
  stroke: { colors: ['hsl(var(--card))'], width: 2 },
  theme: { mode: 'dark' },
  tooltip: { theme: 'dark' },
  noData: { text: 'داده‌ای برای نمایش نیست', style: { color: 'hsl(var(--muted-foreground))' } },
}
</script>