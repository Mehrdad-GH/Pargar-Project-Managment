<template>
  <section class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold text-foreground">تسک‌ها و کانبان</h2>
        <p class="mt-1 text-sm text-muted-foreground">برای تغییر وضعیت، کارت‌ها را بین ستون‌ها جابه‌جا کنید.</p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <UiButton class="gap-2" @click="createDialogOpen = true">
          <Plus class="size-4" />
          تسک جدید
        </UiButton>
        <UiSelect v-model="selectedAssigneeId">
          <UiSelectTrigger class="w-44" aria-label="فیلتر بر اساس مسئول">
            <UiSelectValue placeholder="همه مسئولان" />
          </UiSelectTrigger>
          <UiSelectContent>
            <UiSelectItem value="all">همه مسئولان</UiSelectItem>
            <UiSelectItem value="unassigned">بدون مسئول</UiSelectItem>
            <UiSelectItem v-for="member in assigneeOptions" :key="member.userId" :value="member.userId">
              {{ member.name }}
            </UiSelectItem>
          </UiSelectContent>
        </UiSelect>
        <div class="inline-flex rounded-lg border border-border bg-card p-1" aria-label="فیلتر تسک‌ها">
          <button
            type="button"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            :class="!onlyMine ? 'bg-primary text-primary-foreground' : 'text-secondary-foreground hover:bg-muted'"
            :aria-pressed="!onlyMine"
            @click="onlyMine = false"
          >
            همه تسک‌ها
          </button>
          <button
            type="button"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            :class="onlyMine ? 'bg-primary text-primary-foreground' : 'text-secondary-foreground hover:bg-muted'"
            :aria-pressed="onlyMine"
            @click="onlyMine = true"
          >
            فقط تسک‌های من
          </button>
        </div>
        <span v-if="tasksQuery.data.value" class="latin-numerals text-xs text-muted-foreground">
          {{ visibleTasks.length }} تسک
        </span>
      </div>
    </div>

    <div v-if="tasksQuery.isLoading.value" class="grid gap-4 lg:grid-cols-3">
      <UiSkeleton v-for="index in 3" :key="index" class="h-[28rem] w-full" />
    </div>

    <CommonErrorState
      v-else-if="tasksQuery.isError.value"
      :message="getErrorMessage(tasksQuery.error.value, 'خطا در دریافت تسک‌ها')"
      @retry="tasksQuery.refetch()"
    />

    <template v-else>
      <p v-if="mutationError" class="rounded-lg border border-destructive/30 bg-card p-3 text-sm text-destructive">
        {{ mutationError }}
      </p>

      <CommonEmptyState
        v-if="!visibleTasks.length"
        :title="hasActiveFilter ? 'تسکی با این فیلتر پیدا نشد' : 'این پروژه تسکی ندارد'"
        :description="hasActiveFilter ? 'فیلتر مسئول یا گزینه «فقط تسک‌های من» را تغییر دهید.' : 'تسک‌های این پروژه در اینجا نمایش داده می‌شوند.'"
      />
      <div v-else class="grid items-start gap-4 overflow-x-auto pb-2 lg:grid-cols-3">
        <KanbanColumn
          v-for="column in columns"
          :key="column.status"
          v-model="groupedTasks[column.status]"
          :title="column.title"
          :status="column.status"
          :accent-class="column.accentClass"
          :disabled="updateTask.isPending.value"
          @task-dropped="handleTaskDropped"
          @task-click="openTaskDetails"
          @drag-state="isDragging = $event"
        />
      </div>

      <TaskDetailDialog
        v-model:open="detailDialogOpen"
        :task="selectedTask"
        :project-id="projectId"
        :members="projectQuery.data.value?.project.members ?? []"
      />
      <TaskCreateDialog v-model:open="createDialogOpen" :project-id="projectId" />
    </template>
  </section>
</template>

<script setup lang="ts">
import { Plus } from '@lucide/vue'
import type { Task } from '~/composables/useTasks'
import type { TaskStatus } from '~~/shared/schemas/task.schema'
import { filterTasks } from '~/utils/taskFilters'
import TaskCreateDialog from '../tasks/TaskCreateDialog.vue'
import TaskDetailDialog from '../tasks/TaskDetailDialog.vue'
import KanbanColumn from './KanbanColumn.vue'
import { getErrorMessage } from '~/utils/errors'

const props = defineProps<{ projectId: string }>()
const { tasksQuery, updateTask } = useTasks(toRef(props, 'projectId'))
const { projectQuery } = useProjectDetails(toRef(props, 'projectId'))
const { user } = useAuthUser()
const mutationError = ref('')
const onlyMine = ref(false)
const selectedAssigneeId = ref('all')
const selectedTaskId = ref<string | null>(null)
const detailDialogOpen = ref(false)
const createDialogOpen = ref(false)
const isDragging = ref(false)
const { success } = useToast()
const assigneeOptions = computed(() => [...(projectQuery.data.value?.project.members ?? [])]
  .sort((left, right) => left.name.localeCompare(right.name, 'fa')))
const hasActiveFilter = computed(() => onlyMine.value || selectedAssigneeId.value !== 'all')
const selectedTask = computed(() => tasksQuery.data.value?.tasks.find(task => task.id === selectedTaskId.value) ?? null)
const visibleTasks = computed(() => filterTasks(
  tasksQuery.data.value?.tasks ?? [],
  {
    onlyMine: onlyMine.value,
    userId: user.value?.id,
    assigneeId: selectedAssigneeId.value,
  },
))

const columns: Array<{ status: TaskStatus, title: string, accentClass: string }> = [
  { status: 'TODO', title: 'در انتظار', accentClass: 'bg-text-muted' },
  { status: 'IN_PROGRESS', title: 'در حال انجام', accentClass: 'bg-primary' },
  { status: 'DONE', title: 'انجام شده', accentClass: 'bg-success' },
]

const groupedTasks = reactive<Record<TaskStatus, Task[]>>({
  TODO: [],
  IN_PROGRESS: [],
  DONE: [],
})

watch(
  visibleTasks,
  tasks => syncColumns(tasks),
  { immediate: true },
)

function syncColumns(tasks: Task[]) {
  for (const column of columns) {
    groupedTasks[column.status] = tasks.filter(task => task.status === column.status)
  }
}

async function handleTaskDropped(task: Task, status: TaskStatus) {
  if (task.status === status) return

  mutationError.value = ''
  const previousStatus = task.status
  task.status = status

  try {
    await updateTask.mutateAsync({ id: task.id, payload: { status } })
    success('وضعیت تسک با موفقیت تغییر کرد')
  } catch (error: unknown) {
    task.status = previousStatus
    syncColumns(visibleTasks.value)
    mutationError.value = getErrorMessage(error, 'خطا در تغییر وضعیت تسک')
  }
}

function openTaskDetails(task: Task) {
  if (isDragging.value) return
  selectedTaskId.value = task.id
  detailDialogOpen.value = true
}

</script>
