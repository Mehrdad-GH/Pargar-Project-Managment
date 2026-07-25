<template>
  <div class="space-y-6">
    <NuxtLink to="/projects" class="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary">
      <ArrowRight class="size-4" />
      بازگشت به پروژه‌ها
    </NuxtLink>

    <div v-if="projectQuery.isLoading.value" class="space-y-4">
      <UiSkeleton class="h-32 w-full" />
      <UiSkeleton class="h-72 w-full" />
    </div>

    <div v-else-if="projectQuery.isError.value" class="rounded-lg border border-danger/30 bg-surface p-4 text-sm text-danger">
      {{ getErrorMessage(projectQuery.error.value, 'خطا در دریافت اطلاعات پروژه') }}
    </div>

    <template v-else-if="project">
      <UiCard>
        <UiCardHeader>
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div class="flex items-center gap-3">
                <UiCardTitle class="text-2xl">{{ project.name }}</UiCardTitle>
                <UiBadge :variant="project.role === 'OWNER' ? 'default' : 'secondary'">
                  {{ project.role === 'OWNER' ? 'مالک' : 'عضو' }}
                </UiBadge>
              </div>
              <UiCardDescription class="mt-2 text-base">
                {{ project.description || 'توضیحی برای این پروژه ثبت نشده است.' }}
              </UiCardDescription>
            </div>
            <FolderKanban class="size-10 text-primary/70" />
          </div>
        </UiCardHeader>
      </UiCard>

      <UiCard>
        <UiCardHeader class="flex-row items-center justify-between gap-4">
          <div>
            <UiCardTitle>اعضای پروژه</UiCardTitle>
            <UiCardDescription class="mt-1">{{ project.members.length }} عضو در این پروژه</UiCardDescription>
          </div>
          <UiButton v-if="project.role === 'OWNER'" class="gap-2" @click="openAddMemberDialog">
            <UserPlus class="size-4" />
            افزودن عضو
          </UiButton>
        </UiCardHeader>
        <UiCardContent>
          <div v-if="!project.members.length" class="py-8 text-center text-sm text-text-muted">
            هنوز عضوی به این پروژه اضافه نشده است.
          </div>
          <ul v-else class="divide-y divide-border">
            <li v-for="member in project.members" :key="member.userId" class="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <UiAvatar class="size-10">
                <UiAvatarImage v-if="member.avatarUrl" :src="member.avatarUrl" :alt="member.name" />
                <UiAvatarFallback>{{ getInitials(member.name) }}</UiAvatarFallback>
              </UiAvatar>
              <div class="min-w-0 flex-1">
                <p class="truncate font-medium text-text-primary">{{ member.name }}</p>
                <p class="truncate text-sm text-text-muted">{{ member.email }}</p>
              </div>
              <UiBadge :variant="member.role === 'OWNER' ? 'default' : 'outline'">
                {{ member.role === 'OWNER' ? 'مالک' : 'عضو' }}
              </UiBadge>
              <UiButton
                v-if="project.role === 'OWNER' && member.role !== 'OWNER'"
                variant="ghost"
                size="icon"
                :disabled="removeMember.isPending.value"
                aria-label="حذف عضو"
                @click="confirmRemoveMember(member)"
              >
                <UserMinus class="size-4 text-danger" />
              </UiButton>
            </li>
          </ul>
          <p v-if="memberError" class="mt-4 text-sm text-danger">{{ memberError }}</p>
        </UiCardContent>
      </UiCard>

      <UiCard class="border-dashed">
        <UiCardContent class="flex flex-col items-center py-12 text-center">
          <LayoutDashboard class="mb-4 size-10 text-text-muted" />
          <UiCardTitle>تسک‌ها و کانبان</UiCardTitle>
          <UiCardDescription class="mt-2">به‌زودی در فازهای ۱۰ و ۱۱</UiCardDescription>
        </UiCardContent>
      </UiCard>
    </template>

    <UiDialog :open="dialogOpen" @update:open="handleDialogOpenChange">
      <UiDialogContent>
        <UiDialogHeader>
          <UiDialogTitle>افزودن عضو</UiDialogTitle>
          <UiDialogDescription>ایمیل کاربری که باید به پروژه اضافه شود را وارد کنید.</UiDialogDescription>
        </UiDialogHeader>
        <form class="space-y-4" @submit.prevent="submitMember">
          <div class="space-y-2">
            <UiLabel for="member-email">ایمیل</UiLabel>
            <UiInput id="member-email" v-model="email" type="email" placeholder="user@example.com" :aria-invalid="Boolean(errors.email)" autofocus />
            <p v-if="errors.email" class="text-sm text-danger">{{ errors.email }}</p>
          </div>
          <p v-if="dialogError" class="text-sm text-danger">{{ dialogError }}</p>
          <UiDialogFooter>
            <UiButton type="button" variant="outline" @click="dialogOpen = false">انصراف</UiButton>
            <UiButton type="submit" :disabled="addMember.isPending.value">
              {{ addMember.isPending.value ? 'در حال افزودن...' : 'افزودن عضو' }}
            </UiButton>
          </UiDialogFooter>
        </form>
      </UiDialogContent>
    </UiDialog>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight, FolderKanban, LayoutDashboard, UserMinus, UserPlus } from '@lucide/vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import type { ProjectMember } from '~/composables/useProjectDetails'

definePageMeta({ title: 'جزئیات پروژه' })

const route = useRoute()
const projectId = computed(() => String(route.params.id))
const { projectQuery, addMember, removeMember } = useProjectDetails(projectId)
const project = computed(() => projectQuery.data.value?.project)
const dialogOpen = ref(false)
const dialogError = ref('')
const memberError = ref('')

const { handleSubmit, errors, resetForm } = useForm({
  validationSchema: toTypedSchema(z.object({
    email: z.string().trim().min(1, 'ایمیل الزامی است').email('ایمیل معتبر نیست'),
  })),
  initialValues: { email: '' },
})
const { value: email } = useField<string>('email')

function openAddMemberDialog() {
  dialogError.value = ''
  resetForm({ values: { email: '' } })
  dialogOpen.value = true
}

function handleDialogOpenChange(open: boolean) {
  if (!addMember.isPending.value) dialogOpen.value = open
}

const submitMember = handleSubmit(async (values) => {
  dialogError.value = ''
  try {
    await addMember.mutateAsync(values.email)
    dialogOpen.value = false
  } catch (error: unknown) {
    dialogError.value = getErrorMessage(error, 'خطا در افزودن عضو')
  }
})

async function confirmRemoveMember(member: ProjectMember) {
  if (!window.confirm(`عضو «${member.name}» از پروژه حذف شود؟`)) return
  memberError.value = ''
  try {
    await removeMember.mutateAsync(member.userId)
  } catch (error: unknown) {
    memberError.value = getErrorMessage(error, 'خطا در حذف عضو')
  }
}

function getInitials(name: string) {
  return name.split(' ').map(part => part[0]).slice(0, 2).join('') || '?'
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: { message?: string } }).data
    if (data?.message) return data.message
  }
  return error instanceof Error ? error.message : fallback
}
</script>
