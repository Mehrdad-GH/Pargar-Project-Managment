<template>
  <section class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold text-text-primary">تسک‌ها و کانبان</h2>
        <p class="mt-1 text-sm text-text-muted">برای تغییر وضعیت، کارت‌ها را بین ستون‌ها جابه‌جا کنید.</p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <div class="inline-flex rounded-lg border border-border bg-surface p-1" aria-label="فیلتر تسک‌ها">
          <button
            type="button"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            :class="!onlyMine ? 'bg-primary text-primary-foreground' : 'text-text-secondary hover:bg-surface-hover'"
            :aria-pressed="!onlyMine"
            @click="onlyMine = false"
          >
            همه تسک‌ها
          </button>
          <button
            type="button"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            :class="onlyMine ? 'bg-primary text-primary-foreground' : 'text-text-secondary hover:bg-surface-hover'"
            :aria-pressed="onlyMine"
            @click="onlyMine = true"
          >
            فقط تسک‌های من
          </button>
        </div>
        <span v-if="tasksQuery.data.value" class="latin-numerals text-xs text-text-muted">
          {{ visibleTasks.length }} تسک
        </span>
      </div>
    </div>

    <div v-if="tasksQuery.isLoading.value" class="grid gap-4 lg:grid-cols-3">
      <UiSkeleton v-for="index in 3" :key="index" class="h-[28rem] w-full" />
    </div>

    <div v-else-if="tasksQuery.isError.value" class="rounded-lg border border-danger/30 bg-surface p-4 text-sm text-danger">
      {{ getErrorMessage(tasksQuery.error.value, 'خطا در دریافت تسک‌ها') }}
    </div>

    <template v-else>
      <p v-if="mutationError" class="rounded-lg border border-danger/30 bg-surface p-3 text-sm text-danger">
        {{ mutationError }}
      </p>

      <div class="grid items-start gap-4 overflow-x-auto pb-2 lg:grid-cols-3">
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
    </template>
  </section>
</template>

<script setup lang="ts">
import type { Task } from '~/composables/useTasks'
import type { TaskStatus } from '~~/shared/schemas/task.schema'
import { filterTasksByAssignee } from '~/utils/taskFilters'
import TaskDetailDialog from '../tasks/TaskDetailDialog.vue'
import KanbanColumn from './KanbanColumn.vue'

const props = defineProps<{ projectId: string }>()
const { tasksQuery, updateTask } = useTasks(toRef(props, 'projectId'))
const { projectQuery } = useProjectDetails(toRef(props, 'projectId'))
const { user } = useAuthUser()
const mutationError = ref('')
const onlyMine = ref(false)
const selectedTaskId = ref<string | null>(null)
const detailDialogOpen = ref(false)
const isDragging = ref(false)
const selectedTask = computed(() => tasksQuery.data.value?.tasks.find(task => task.id === selectedTaskId.value) ?? null)
const visibleTasks = computed(() => filterTasksByAssignee(
  tasksQuery.data.value?.tasks ?? [],
  onlyMine.value,
  user.value?.id,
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

function getErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: { message?: string } }).data
    if (data?.message) return data.message
  }
  return error instanceof Error ? error.message : fallback
}
</script>
