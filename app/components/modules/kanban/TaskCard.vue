<template>
  <article
    class="kanban-task-card cursor-grab rounded-lg border border-border bg-surface p-4 shadow-sm transition-colors hover:border-border-strong hover:bg-surface-hover active:cursor-grabbing"
    role="button"
    tabindex="0"
    @click="emit('task-click', task)"
    @keydown.enter.prevent="emit('task-click', task)"
    @keydown.space.prevent="emit('task-click', task)"
  >
    <h4 class="text-sm font-medium leading-6 text-text-primary">{{ task.title }}</h4>

    <div class="mt-4 flex min-h-7 items-center justify-between gap-3">
      <div
        v-if="deadline"
        class="flex items-center gap-1.5 text-xs"
        :class="deadline.tone === 'danger' ? 'text-danger' : 'text-warning'"
      >
        <CalendarClock class="size-3.5" />
        <span>{{ deadline.label }}</span>
      </div>
      <span v-else />

      <div
        class="group relative"
        :aria-label="assigneeLabel"
        tabindex="0"
      >
        <UiAvatar v-if="task.assignee" class="size-7 border border-border">
          <UiAvatarImage v-if="task.assignee.avatarUrl" :src="task.assignee.avatarUrl" :alt="task.assignee.name" />
          <UiAvatarFallback class="text-[10px] text-text-secondary">{{ getInitials(task.assignee.name) }}</UiAvatarFallback>
        </UiAvatar>
        <div
          v-else
          class="flex size-7 items-center justify-center rounded-full border border-dashed border-border-strong text-text-muted"
        >
          <UserRound class="size-3.5" />
        </div>
        <span
          role="tooltip"
          class="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-text-primary px-2 py-1 text-[11px] text-surface shadow-md group-hover:block group-focus:block"
        >
          {{ assigneeLabel }}
        </span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { CalendarClock, UserRound } from '@lucide/vue'
import dayjs from 'dayjs'
import type { Task } from '~/composables/useTasks'

const props = defineProps<{ task: Task }>()
const emit = defineEmits<{ 'task-click': [task: Task] }>()
const assigneeLabel = computed(() => props.task.assignee?.name ?? 'بدون مسئول')

const deadline = computed(() => {
  if (!props.task.dueDate) return null

  const dueDate = dayjs(props.task.dueDate)
  const today = dayjs().startOf('day')
  const daysLeft = dueDate.startOf('day').diff(today, 'day')

  if (daysLeft < 0) {
    return { label: `${Math.abs(daysLeft)} روز گذشته`, tone: 'danger' as const }
  }

  if (daysLeft > 7) return null
  if (daysLeft === 0) return { label: 'امروز', tone: 'warning' as const }
  return { label: `${daysLeft} روز دیگر`, tone: 'warning' as const }
})

function getInitials(name: string) {
  return name.split(' ').map(part => part[0]).slice(0, 2).join('') || '?'
}
</script>
