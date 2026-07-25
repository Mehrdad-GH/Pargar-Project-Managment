<template>
  <div class="min-h-72" aria-label="نمودار روند تکمیل تسک‌ها">
    <ClientOnly>
      <VueApexCharts type="line" height="288" :options="chartOptions" :series="series" />
      <template #fallback><UiSkeleton class="h-72 w-full" /></template>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import type { ApexOptions } from 'apexcharts'
import type { DashboardSummaryResponse } from '~/composables/useDashboardSummary'

const props = defineProps<{ trend: DashboardSummaryResponse['completionTrend'] }>()
const VueApexCharts = defineAsyncComponent(() => import('vue3-apexcharts'))
const series = computed(() => [{ name: 'تسک‌های تکمیل‌شده', data: props.trend.map(point => point.completed) }])
const chartOptions = computed<ApexOptions>(() => ({
  chart: { background: 'transparent', foreColor: 'var(--color-text-secondary)', toolbar: { show: false }, zoom: { enabled: false } },
  colors: ['var(--color-success)'],
  stroke: { curve: 'smooth', width: 3 },
  markers: { size: 4, colors: ['var(--color-success)'], strokeColors: 'var(--color-surface)' },
  dataLabels: { enabled: false },
  grid: { borderColor: 'var(--color-border)', strokeDashArray: 4 },
  xaxis: {
    categories: props.trend.map(point => formatDate(point.date)),
    labels: { style: { colors: 'var(--color-text-muted)' } },
    axisBorder: { color: 'var(--color-border)' },
    axisTicks: { color: 'var(--color-border)' },
  },
  yaxis: { min: 0, forceNiceScale: true, labels: { formatter: value => Math.round(value).toString(), style: { colors: ['var(--color-text-muted)'] } } },
  theme: { mode: 'dark' },
  tooltip: { theme: 'dark' },
  noData: { text: 'داده‌ای برای نمایش نیست', style: { color: 'var(--color-text-muted)' } },
}))

function formatDate(date: string) {
  return new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
}
</script>