<template>
  <section class="flex min-h-[28rem] min-w-72 flex-1 flex-col rounded-xl border border-border bg-surface/60 p-3">
    <header class="mb-3 flex items-center justify-between gap-3 px-1">
      <div class="flex items-center gap-2">
        <span class="size-2 rounded-full" :class="accentClass" />
        <h3 class="text-sm font-semibold text-text-primary">{{ title }}</h3>
      </div>
      <span class="latin-numerals rounded-full border border-border bg-surface-hover px-2 py-0.5 text-xs text-text-secondary">
        {{ modelValue.length }}
      </span>
    </header>

    <VueDraggable
      :model-value="modelValue"
      tag="div"
      class="flex min-h-36 flex-1 flex-col gap-3 rounded-lg"
      :class="{ 'pointer-events-none opacity-70': disabled }"
      group="kanban-tasks"
      draggable=".kanban-task-card"
      :animation="180"
      ghost-class="kanban-task-ghost"
      drag-class="kanban-task-drag"
      :disabled="disabled"
      @start="emit('drag-state', true)"
      @end="emit('drag-state', false)"
      @update:model-value="emit('update:modelValue', $event)"
      @add="handleAdd"
    >
      <TaskCard v-for="task in modelValue" :key="task.id" :task="task" @task-click="emit('task-click', $event)" />

      <div
        v-if="modelValue.length === 0"
        class="pointer-events-none flex min-h-28 items-center justify-center rounded-lg border border-dashed border-border px-4 text-center text-xs text-text-muted"
      >
        تسکی در این ستون نیست
      </div>
    </VueDraggable>
  </section>
</template>

<script setup lang="ts">
import { VueDraggable, type SortableEvent } from 'vue-draggable-plus'
import type { Task } from '~/composables/useTasks'
import type { TaskStatus } from '~~/shared/schemas/task.schema'
import TaskCard from './TaskCard.vue'

const props = defineProps<{
  title: string
  status: TaskStatus
  modelValue: Task[]
  accentClass: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [tasks: Task[]]
  'task-dropped': [task: Task, status: TaskStatus]
  'task-click': [task: Task]
  'drag-state': [dragging: boolean]
}>()

function handleAdd(event: SortableEvent) {
  const index = event.newIndex
  if (index === undefined) return

  const task = props.modelValue[index]
  if (task) emit('task-dropped', task, props.status)
}
</script>

<style scoped>
:deep(.kanban-task-ghost) {
  opacity: 0.3;
}

:deep(.kanban-task-drag) {
  transform: rotate(1deg);
}
</style>
