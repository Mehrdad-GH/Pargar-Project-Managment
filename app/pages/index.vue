<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div><h2 class="text-2xl font-semibold text-text-primary">داشبورد</h2><p class="mt-1 text-sm text-text-secondary">نمای کلی پروژه‌ها و فعالیت‌های شما</p></div>
      <UiButton class="gap-2" :disabled="!projects.length" @click="quickTaskOpen = true"><Plus class="size-4" />تسک جدید</UiButton>
    </div>
    <CommonErrorState
      v-if="isError"
      :message="getErrorMessage(error, 'خطا در دریافت اطلاعات داشبورد')"
      @retry="refetch()"
    />

    <template v-else>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UiCard v-for="widget in widgets" :key="widget.key">
          <UiCardHeader class="pb-2">
            <UiCardTitle class="flex items-center justify-between text-sm font-medium text-text-secondary">
              {{ widget.label }}
              <component :is="widget.icon" class="size-5 text-primary" />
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
      <UiCard><UiCardHeader><UiCardTitle class="text-text-primary">فعالیت اخیر پروژه‌ها</UiCardTitle></UiCardHeader><UiCardContent><CommonEmptyState v-if="!recentActivity.length" title="هنوز فعالیتی ثبت نشده است" description="آخرین تغییر وضعیت تسک‌ها در این بخش نمایش داده می‌شود." /><ul v-else class="divide-y divide-border"><li v-for="task in recentActivity" :key="task.id" class="flex items-center justify-between gap-4 py-3"><div class="min-w-0"><p class="truncate font-medium text-text-primary">{{ task.title }}</p><p class="truncate text-sm text-text-muted">{{ task.projectName }}</p></div><time class="shrink-0 text-xs text-text-muted">{{ relativeTime(task.updatedAt) }}</time></li></ul></UiCardContent></UiCard>
      <UiDialog v-model:open="quickTaskOpen"><UiDialogContent><UiDialogHeader><UiDialogTitle>تسک جدید</UiDialogTitle><UiDialogDescription>پروژه مقصد را انتخاب کنید.</UiDialogDescription></UiDialogHeader><UiSelect v-model="selectedProjectId"><UiSelectTrigger class="w-full"><UiSelectValue placeholder="انتخاب پروژه" /></UiSelectTrigger><UiSelectContent><UiSelectItem v-for="project in projects" :key="project.id" :value="project.id">{{ project.name }}</UiSelectItem></UiSelectContent></UiSelect><UiDialogFooter><UiButton :disabled="!selectedProjectId" @click="openTaskForm">ادامه</UiButton></UiDialogFooter></UiDialogContent></UiDialog>
      <TaskCreateDialog v-model:open="taskFormOpen" :project-id="selectedProjectId" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { CalendarClock, CheckCircle2, FolderKanban, ListTodo, Plus } from '@lucide/vue'
import dayjs from 'dayjs'
import TaskCreateDialog from '~/components/modules/tasks/TaskCreateDialog.vue'
import { TASK_STATUS_LABELS } from '~/composables/useDashboardSummary'
import { getErrorMessage } from '~/utils/errors'

definePageMeta({
  title: 'داشبورد',
})

const { data, isLoading, isError, error, refetch } = useDashboardSummary()
const { projectsQuery } = useProjects()
const projects = computed(() => projectsQuery.data.value?.projects ?? [])
const quickTaskOpen = ref(false)
const taskFormOpen = ref(false)
const selectedProjectId = ref('')
const emptyStatusBreakdown = { TODO: 0, IN_PROGRESS: 0, DONE: 0 }

const widgets = computed(() => [
  {
    key: 'totalProjects',
    label: 'کل پروژه‌ها',
    value: data.value?.stats.totalProjects ?? 0,
    icon: FolderKanban,
  },
  {
    key: 'openTasks',
    label: 'تسک‌های باز',
    value: data.value?.stats.openTasks ?? 0,
    icon: ListTodo,
  },
  {
    key: 'doneTasks',
    label: 'تسک‌های انجام‌شده',
    value: data.value?.stats.doneTasks ?? 0,
    icon: CheckCircle2,
  },
  {
    key: 'upcomingDeadlines',
    label: 'ددلاین نزدیک (۷ روز)',
    value: data.value?.stats.upcomingDeadlines ?? 0,
    icon: CalendarClock,
  },
])

const recentTasks = computed(() => data.value?.recentTasks ?? [])
const recentActivity = computed(() => data.value?.recentProjectActivity ?? [])
function relativeTime(value: string) { const minutes = Math.max(0, dayjs().diff(dayjs(value), 'minute')); if (minutes < 1) return 'همین حالا'; if (minutes < 60) return `${minutes} دقیقه پیش`; const hours = Math.floor(minutes / 60); if (hours < 24) return `${hours} ساعت پیش`; return `${Math.floor(hours / 24)} روز پیش` }
function openTaskForm() { quickTaskOpen.value = false; taskFormOpen.value = true }
</script>
