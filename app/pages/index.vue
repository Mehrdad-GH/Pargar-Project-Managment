<template>
  <div class="space-y-6">
    <CommonErrorState
      v-if="isError"
      :message="getErrorMessage(error, 'خطا در دریافت اطلاعات داشبورد')"
      @retry="refetch()"
    />

    <template v-else>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UiCard v-for="widget in widgets" :key="widget.key">
          <UiCardHeader class="pb-2">
            <UiCardTitle class="text-sm font-medium text-text-secondary">
              {{ widget.label }}
            </UiCardTitle>
          </UiCardHeader>
          <UiCardContent>
            <UiSkeleton v-if="isLoading" class="h-8 w-16" />
            <p
              v-else
              class="text-3xl font-bold tabular-nums text-text-primary"
            >
              {{ widget.value }}
            </p>
          </UiCardContent>
        </UiCard>
      </div>

      <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <UiCard>
          <UiCardHeader><UiCardTitle class="text-text-primary">وضعیت تسک‌های شما</UiCardTitle></UiCardHeader>
          <UiCardContent>
            <UiSkeleton v-if="isLoading" class="h-72 w-full" />
            <DashboardDonutChart v-else :breakdown="data?.taskStatusBreakdown ?? emptyStatusBreakdown" />
          </UiCardContent>
        </UiCard>
        <UiCard>
          <UiCardHeader><UiCardTitle class="text-text-primary">روند تکمیل در ۷ روز اخیر</UiCardTitle></UiCardHeader>
          <UiCardContent>
            <UiSkeleton v-if="isLoading" class="h-72 w-full" />
            <DashboardLineChart v-else :trend="data?.completionTrend ?? []" />
          </UiCardContent>
        </UiCard>
      </div>

      <UiCard>
        <UiCardHeader>
          <UiCardTitle class="text-text-primary">تسک‌های اخیر شما</UiCardTitle>
        </UiCardHeader>
        <UiCardContent>
          <div v-if="isLoading" class="space-y-3">
            <UiSkeleton v-for="i in 5" :key="i" class="h-12 w-full" />
          </div>

          <CommonEmptyState
            v-else-if="!recentTasks.length"
            title="تسکی به شما اختصاص داده نشده است"
            description="تسک‌های اختصاص‌یافته به شما در این بخش نمایش داده می‌شوند."
          />

          <ul v-else class="divide-y divide-border">
            <li
              v-for="task in recentTasks"
              :key="task.id"
              class="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
            >
              <div class="min-w-0 flex-1">
                <p class="truncate font-medium text-text-primary">
                  {{ task.title }}
                </p>
                <p class="truncate text-sm text-text-muted">
                  {{ task.projectName }}
                </p>
              </div>
              <UiBadge :variant="TASK_STATUS_LABELS[task.status].variant">
                {{ TASK_STATUS_LABELS[task.status].label }}
              </UiBadge>
            </li>
          </ul>
        </UiCardContent>
      </UiCard>
    </template>
  </div>
</template>

<script setup lang="ts">
import { TASK_STATUS_LABELS } from '~/composables/useDashboardSummary'
import { getErrorMessage } from '~/utils/errors'

definePageMeta({
  title: 'داشبورد',
})

const { data, isLoading, isError, error, refetch } = useDashboardSummary()
const emptyStatusBreakdown = { TODO: 0, IN_PROGRESS: 0, DONE: 0 }

const widgets = computed(() => [
  {
    key: 'totalProjects',
    label: 'کل پروژه‌ها',
    value: data.value?.stats.totalProjects ?? 0,
  },
  {
    key: 'openTasks',
    label: 'تسک‌های باز',
    value: data.value?.stats.openTasks ?? 0,
  },
  {
    key: 'doneTasks',
    label: 'تسک‌های انجام‌شده',
    value: data.value?.stats.doneTasks ?? 0,
  },
  {
    key: 'upcomingDeadlines',
    label: 'ددلاین نزدیک (۷ روز)',
    value: data.value?.stats.upcomingDeadlines ?? 0,
  },
])

const recentTasks = computed(() => data.value?.recentTasks ?? [])
</script>
