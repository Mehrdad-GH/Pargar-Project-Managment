<template>
  <UiDialog :open="open" @update:open="handleOpenChange">
    <UiDialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
      <UiDialogHeader>
        <UiDialogTitle>جزئیات تسک</UiDialogTitle>
        <UiDialogDescription>اطلاعات تسک را ویرایش یا آن را حذف کنید.</UiDialogDescription>
      </UiDialogHeader>

      <form v-if="task" class="space-y-5" @submit.prevent="submitTask">
        <div class="space-y-2">
          <UiLabel for="task-title">عنوان</UiLabel>
          <UiInput id="task-title" v-model="title" :aria-invalid="Boolean(errors.title)" autofocus />
          <p v-if="errors.title" class="text-sm text-danger">{{ errors.title }}</p>
        </div>

        <div class="space-y-2">
          <UiLabel for="task-description">توضیحات</UiLabel>
          <UiTextarea id="task-description" v-model="description" rows="4" :aria-invalid="Boolean(errors.description)" />
          <p v-if="errors.description" class="text-sm text-danger">{{ errors.description }}</p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-2">
            <UiLabel for="task-status">وضعیت</UiLabel>
            <UiSelect v-model="status">
              <UiSelectTrigger id="task-status" class="w-full">
                <UiSelectValue placeholder="انتخاب وضعیت" />
              </UiSelectTrigger>
              <UiSelectContent>
                <UiSelectItem value="TODO">در انتظار</UiSelectItem>
                <UiSelectItem value="IN_PROGRESS">در حال انجام</UiSelectItem>
                <UiSelectItem value="DONE">انجام شده</UiSelectItem>
              </UiSelectContent>
            </UiSelect>
            <p v-if="errors.status" class="text-sm text-danger">{{ errors.status }}</p>
          </div>

          <div class="space-y-2">
            <UiLabel for="task-assignee">مسئول</UiLabel>
            <UiSelect v-model="assigneeId">
              <UiSelectTrigger id="task-assignee" class="w-full">
                <UiSelectValue placeholder="انتخاب مسئول" />
              </UiSelectTrigger>
              <UiSelectContent>
                <UiSelectItem :value="UNASSIGNED">بدون مسئول</UiSelectItem>
                <UiSelectItem v-for="member in members" :key="member.userId" :value="member.userId">
                  {{ member.name }}
                </UiSelectItem>
              </UiSelectContent>
            </UiSelect>
            <p v-if="errors.assigneeId" class="text-sm text-danger">{{ errors.assigneeId }}</p>
          </div>
        </div>

        <div class="space-y-2">
          <UiLabel for="task-due-date">ددلاین</UiLabel>
          <UiInput id="task-due-date" v-model="dueDate" type="date" :aria-invalid="Boolean(errors.dueDate)" />
          <p v-if="errors.dueDate" class="text-sm text-danger">{{ errors.dueDate }}</p>
        </div>

        <p v-if="formError" class="rounded-md border border-danger/30 p-3 text-sm text-danger">{{ formError }}</p>

        <UiDialogFooter class="border-t border-border pt-4 sm:justify-between">
          <UiButton type="button" variant="destructive" :disabled="isBusy" @click="removeTask">
            <Trash2 class="size-4" />
            {{ deleteTask.isPending.value ? 'در حال حذف...' : 'حذف تسک' }}
          </UiButton>
          <div class="flex gap-2">
            <UiButton type="button" variant="outline" :disabled="isBusy" @click="emit('update:open', false)">انصراف</UiButton>
            <UiButton type="submit" :disabled="isBusy">
              {{ updateTask.isPending.value ? 'در حال ذخیره...' : 'ذخیره تغییرات' }}
            </UiButton>
          </div>
        </UiDialogFooter>
      </form>
    </UiDialogContent>
  </UiDialog>
</template>

<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { Trash2 } from '@lucide/vue'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import type { ProjectMember } from '~/composables/useProjectDetails'
import type { Task } from '~/composables/useTasks'

const UNASSIGNED = '__unassigned__'
const props = defineProps<{
  open: boolean
  task: Task | null
  projectId: string
  members: ProjectMember[]
}>()
const emit = defineEmits<{
  'update:open': [open: boolean]
}>()

const { updateTask, deleteTask } = useTasks(toRef(props, 'projectId'))
const formError = ref('')
const isBusy = computed(() => updateTask.isPending.value || deleteTask.isPending.value)

const formSchema = toTypedSchema(z.object({
  title: z.string().trim().min(1, 'عنوان تسک الزامی است').max(200, 'عنوان تسک نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد'),
  description: z.string().trim().max(2000, 'توضیحات نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']),
  assigneeId: z.string().min(1, 'مسئول معتبر نیست'),
  dueDate: z.string().refine(value => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), 'تاریخ معتبر نیست'),
}))

const { errors, handleSubmit, resetForm } = useForm({
  validationSchema: formSchema,
  initialValues: { title: '', description: '', status: 'TODO' as const, assigneeId: UNASSIGNED, dueDate: '' },
})
const { value: title } = useField<string>('title')
const { value: description } = useField<string>('description')
const { value: status } = useField<'TODO' | 'IN_PROGRESS' | 'DONE'>('status')
const { value: assigneeId } = useField<string>('assigneeId')
const { value: dueDate } = useField<string>('dueDate')

watch(
  () => [props.open, props.task] as const,
  ([open, task]) => {
    if (!open || !task) return
    formError.value = ''
    resetForm({
      values: {
        title: task.title,
        description: task.description ?? '',
        status: task.status,
        assigneeId: task.assignee?.id ?? UNASSIGNED,
        dueDate: task.dueDate?.slice(0, 10) ?? '',
      },
    })
  },
  { immediate: true },
)

const submitTask = handleSubmit(async (values) => {
  if (!props.task) return
  formError.value = ''

  try {
    await updateTask.mutateAsync({
      id: props.task.id,
      payload: {
        title: values.title,
        description: values.description || null,
        status: values.status,
        assigneeId: values.assigneeId === UNASSIGNED ? null : values.assigneeId,
        dueDate: values.dueDate ? new Date(`${values.dueDate}T00:00:00.000Z`).toISOString() : null,
      },
    })
    emit('update:open', false)
  } catch (error: unknown) {
    formError.value = getErrorMessage(error, 'خطا در ذخیره تسک')
  }
})

async function removeTask() {
  if (!props.task || !window.confirm(`تسک «${props.task.title}» حذف شود؟`)) return
  formError.value = ''

  try {
    await deleteTask.mutateAsync(props.task.id)
    emit('update:open', false)
  } catch (error: unknown) {
    formError.value = getErrorMessage(error, 'خطا در حذف تسک')
  }
}

function handleOpenChange(open: boolean) {
  if (!isBusy.value) emit('update:open', open)
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: { message?: string } }).data
    if (data?.message) return data.message
  }
  return error instanceof Error ? error.message : fallback
}
</script>
