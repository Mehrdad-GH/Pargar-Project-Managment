<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-semibold text-foreground">پروژه‌ها</h2>
        <p class="mt-1 text-sm text-secondary-foreground">پروژه‌های خود را ایجاد و مدیریت کنید.</p>
      </div>
      <UiButton class="gap-2" @click="openCreateDialog">
        <Plus class="size-4" />
        پروژه جدید
      </UiButton>
    </div>

    <div v-if="!projectsQuery.isLoading.value && !projectsQuery.isError.value && projects.length" class="relative max-w-md">
      <Search class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <UiInput v-model="projectSearch" type="search" class="pr-9" placeholder="جست‌وجو در نام پروژه‌ها..." aria-label="جست‌وجوی پروژه‌ها" />
    </div>

    <div v-if="projectsQuery.isLoading.value" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <UiSkeleton v-for="index in 6" :key="index" class="h-44 w-full" />
    </div>

    <CommonErrorState
      v-else-if="projectsQuery.isError.value"
      :message="getErrorMessage(projectsQuery.error.value, 'خطا در دریافت پروژه‌ها')"
      @retry="projectsQuery.refetch()"
    />

    <CommonEmptyState
      v-else-if="!projects.length"
      title="هنوز پروژه‌ای ندارید"
      description="اولین پروژه خود را بسازید و کار را شروع کنید."
    >
      <template #icon><FolderKanban class="size-6" /></template>
      <template #action><UiButton @click="openCreateDialog">پروژه جدید</UiButton></template>
    </CommonEmptyState>

    <CommonEmptyState
      v-else-if="!filteredProjects.length"
      title="پروژه‌ای پیدا نشد"
      description="عبارت جست‌وجو را تغییر دهید و دوباره امتحان کنید."
    >
      <template #icon><SearchX class="size-6" /></template>
      <template #action><UiButton variant="outline" @click="projectSearch = ''">پاک‌کردن جست‌وجو</UiButton></template>
    </CommonEmptyState>

    <div v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <UiCard v-for="project in filteredProjects" :key="project.id" class="transition-fast hover:border-primary/40">
        <UiCardHeader class="flex-row items-start justify-between gap-3">
          <div class="min-w-0">
            <NuxtLink :to="`/projects/${project.id}`" class="block truncate hover:text-primary">
              <UiCardTitle>{{ project.name }}</UiCardTitle>
            </NuxtLink>
            <UiCardDescription class="mt-1">{{ project.role === 'OWNER' ? 'مالک' : 'عضو' }}</UiCardDescription>
          </div>
          <UiDropdownMenu>
            <UiDropdownMenuTrigger as-child>
              <UiButton variant="ghost" size="icon" aria-label="عملیات پروژه">
                <EllipsisVertical class="size-4" />
              </UiButton>
            </UiDropdownMenuTrigger>
            <UiDropdownMenuContent align="end">
              <UiDropdownMenuItem @click="openEditDialog(project)">
                <Pencil class="size-4" />
                ویرایش
              </UiDropdownMenuItem>
              <UiDropdownMenuItem
                v-if="project.role === 'OWNER'"
                variant="destructive"
                :disabled="deleteProject.isPending.value"
                @click="confirmDelete(project)"
              >
                <Trash2 class="size-4" />
                حذف
              </UiDropdownMenuItem>
            </UiDropdownMenuContent>
          </UiDropdownMenu>
        </UiCardHeader>
        <UiCardContent>
          <p class="line-clamp-3 min-h-15 text-sm leading-6 text-secondary-foreground">
            {{ project.description || 'توضیحی برای این پروژه ثبت نشده است.' }}
          </p>
        </UiCardContent>
      </UiCard>
    </div>

    <p v-if="deleteError" class="text-sm text-destructive">{{ deleteError }}</p>

    <UiDialog :open="dialogOpen" @update:open="handleDialogOpenChange">
      <UiDialogContent>
        <UiDialogHeader>
          <UiDialogTitle>{{ editingProject ? 'ویرایش پروژه' : 'پروژه جدید' }}</UiDialogTitle>
          <UiDialogDescription>
            {{ editingProject ? 'نام و توضیحات پروژه را ویرایش کنید.' : 'اطلاعات پروژه جدید را وارد کنید.' }}
          </UiDialogDescription>
        </UiDialogHeader>

        <form class="space-y-4" @submit.prevent="submitProject">
          <div class="space-y-2">
            <UiLabel for="project-name">نام پروژه</UiLabel>
            <UiInput
              id="project-name"
              v-model="name"
              :aria-invalid="Boolean(errors.name)"
              placeholder="مثلاً وب‌سایت شرکت"
              autofocus
            />
            <p v-if="errors.name" class="text-sm text-destructive">{{ errors.name }}</p>
          </div>

          <div class="space-y-2">
            <UiLabel for="project-description">توضیحات</UiLabel>
            <UiTextarea
              id="project-description"
              v-model="description"
              :aria-invalid="Boolean(errors.description)"
              placeholder="توضیح کوتاهی درباره پروژه"
              rows="4"
            />
            <p v-if="errors.description" class="text-sm text-destructive">{{ errors.description }}</p>
          </div>

          <p v-if="formError" class="text-sm text-destructive">{{ formError }}</p>

          <UiDialogFooter>
            <UiButton type="button" variant="outline" @click="closeDialog">انصراف</UiButton>
            <UiButton type="submit" :disabled="isSaving">
              {{ isSaving ? 'در حال ذخیره...' : 'ذخیره' }}
            </UiButton>
          </UiDialogFooter>
        </form>
      </UiDialogContent>
    </UiDialog>
  </div>
</template>

<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { EllipsisVertical, FolderKanban, Pencil, Plus, Search, SearchX, Trash2 } from '@lucide/vue'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import type { Project } from '~/composables/useProjects'
import { getErrorMessage } from '~/utils/errors'
import { filterProjectsByName } from '~/utils/projectFilters'

definePageMeta({ title: 'پروژه‌ها' })

const { projectsQuery, createProject, updateProject, deleteProject } = useProjects()
const projects = computed(() => projectsQuery.data.value?.projects ?? [])
const projectSearch = ref('')
const filteredProjects = computed(() => filterProjectsByName(projects.value, projectSearch.value))
const dialogOpen = ref(false)
const editingProject = ref<Project | null>(null)
const formError = ref('')
const deleteError = ref('')
const { success } = useToast()

const projectSchema = toTypedSchema(z.object({
  name: z.string().trim().min(1, 'نام پروژه الزامی است').max(100, 'نام پروژه نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
  description: z.string().trim().max(1000, 'توضیحات نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد'),
}))

const { handleSubmit, errors, resetForm } = useForm({
  validationSchema: projectSchema,
  initialValues: { name: '', description: '' },
})
const { value: name } = useField<string>('name')
const { value: description } = useField<string>('description')
const isSaving = computed(() => createProject.isPending.value || updateProject.isPending.value)

function openCreateDialog() {
  editingProject.value = null
  formError.value = ''
  resetForm({ values: { name: '', description: '' } })
  dialogOpen.value = true
}

function openEditDialog(project: Project) {
  editingProject.value = project
  formError.value = ''
  resetForm({ values: { name: project.name, description: project.description ?? '' } })
  dialogOpen.value = true
}

function closeDialog() {
  if (!isSaving.value) dialogOpen.value = false
}

function handleDialogOpenChange(open: boolean) {
  if (!open && isSaving.value) return
  dialogOpen.value = open
}

const submitProject = handleSubmit(async (values) => {
  formError.value = ''
  const payload = { name: values.name, description: values.description || null }

  try {
    if (editingProject.value) {
      await updateProject.mutateAsync({ id: editingProject.value.id, payload })
    } else {
      await createProject.mutateAsync(payload)
    }
    dialogOpen.value = false
    success(editingProject.value ? 'پروژه با موفقیت ویرایش شد' : 'پروژه با موفقیت ایجاد شد')
  } catch (error: unknown) {
    formError.value = getErrorMessage(error, 'خطا در ذخیره پروژه')
  }
})

async function confirmDelete(project: Project) {
  if (!window.confirm(`پروژه «${project.name}» حذف شود؟ این عملیات قابل بازگشت نیست.`)) return
  deleteError.value = ''
  try {
    await deleteProject.mutateAsync(project.id)
    success('پروژه با موفقیت حذف شد')
  } catch (error: unknown) {
    deleteError.value = getErrorMessage(error, 'خطا در حذف پروژه')
  }
}

</script>
