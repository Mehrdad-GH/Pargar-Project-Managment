<template>
  <UiDialog :open="open" @update:open="handleOpenChange">
    <UiDialogContent>
      <UiDialogHeader>
        <UiDialogTitle>تسک جدید</UiDialogTitle>
        <UiDialogDescription>عنوان تسک جدید را وارد کنید.</UiDialogDescription>
      </UiDialogHeader>
      <form class="space-y-4" @submit.prevent="submitTask">
        <div class="space-y-2">
          <UiLabel for="new-task-title">عنوان</UiLabel>
          <UiInput id="new-task-title" v-model="title" autofocus :aria-invalid="Boolean(errors.title)" />
          <p v-if="errors.title" class="text-sm text-destructive">{{ errors.title }}</p>
        </div>
        <p v-if="formError" class="text-sm text-destructive">{{ formError }}</p>
        <UiDialogFooter>
          <UiButton type="button" variant="outline" :disabled="createTask.isPending.value" @click="emit('update:open', false)">انصراف</UiButton>
          <UiButton type="submit" :disabled="createTask.isPending.value">
            {{ createTask.isPending.value ? 'در حال ایجاد...' : 'ایجاد تسک' }}
          </UiButton>
        </UiDialogFooter>
      </form>
    </UiDialogContent>
  </UiDialog>
</template>

<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import { getErrorMessage } from '~/utils/errors'

const props = defineProps<{ open: boolean, projectId: string }>()
const emit = defineEmits<{ 'update:open': [open: boolean], created: [] }>()
const { createTask } = useTasks(toRef(props, 'projectId'))
const { success } = useToast()
const formError = ref('')
const { errors, handleSubmit, resetForm } = useForm({
  validationSchema: toTypedSchema(z.object({
    title: z.string().trim().min(1, 'عنوان تسک الزامی است').max(200, 'عنوان تسک نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد'),
  })),
  initialValues: { title: '' },
})
const { value: title } = useField<string>('title')

watch(() => props.open, (open) => {
  if (open) {
    formError.value = ''
    resetForm({ values: { title: '' } })
  }
})

function handleOpenChange(open: boolean) {
  if (!createTask.isPending.value) emit('update:open', open)
}

const submitTask = handleSubmit(async (values) => {
  formError.value = ''
  try {
    await createTask.mutateAsync({ title: values.title })
    emit('update:open', false)
    emit('created')
    success('تسک با موفقیت ایجاد شد')
  } catch (error) {
    formError.value = getErrorMessage(error, 'خطا در ایجاد تسک')
  }
})
</script>
