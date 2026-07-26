<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <div>
      <h2 class="text-2xl font-semibold text-text-primary">تنظیمات</h2>
      <p class="mt-1 text-sm text-text-secondary">اطلاعات حساب و رمز عبور خود را مدیریت کنید.</p>
    </div>

    <UiCard>
      <UiCardHeader>
        <UiCardTitle>پروفایل</UiCardTitle>
        <UiCardDescription>نام و تصویر نمایشی شما در پرگار</UiCardDescription>
      </UiCardHeader>
      <UiCardContent>
        <form class="space-y-5" @submit.prevent="submitProfile">
          <div class="flex items-center gap-4">
            <UiAvatar class="size-16">
              <UiAvatarImage v-if="avatarUrl" :src="avatarUrl" :alt="name || 'آواتار کاربر'" />
              <UiAvatarFallback class="bg-surface-hover text-text-secondary">{{ initials }}</UiAvatarFallback>
            </UiAvatar>
            <p class="text-sm text-text-secondary">پیش‌نمایش آواتار</p>
          </div>

          <div class="space-y-2">
            <UiLabel for="settings-name">نام</UiLabel>
            <UiInput id="settings-name" v-model="name" autocomplete="name" :aria-invalid="Boolean(profileErrors.name)" />
            <p v-if="profileErrors.name" class="text-sm text-danger">{{ profileErrors.name }}</p>
          </div>

          <div class="space-y-2">
            <UiLabel for="settings-email">ایمیل</UiLabel>
            <UiInput id="settings-email" :model-value="user?.email ?? ''" type="email" readonly disabled />
          </div>

          <div class="space-y-2">
            <UiLabel for="settings-avatar">آدرس آواتار</UiLabel>
            <UiInput id="settings-avatar" v-model="avatarUrl" type="url" inputmode="url" placeholder="https://example.com/avatar.jpg" :aria-invalid="Boolean(profileErrors.avatarUrl)" />
            <p v-if="profileErrors.avatarUrl" class="text-sm text-danger">{{ profileErrors.avatarUrl }}</p>
          </div>

          <p v-if="profileError" class="text-sm text-danger">{{ profileError }}</p>
          <UiButton type="submit" :disabled="savingProfile">{{ savingProfile ? 'در حال ذخیره...' : 'ذخیره پروفایل' }}</UiButton>
        </form>
      </UiCardContent>
    </UiCard>

    <UiCard>
      <UiCardHeader>
        <UiCardTitle>تغییر رمز عبور</UiCardTitle>
        <UiCardDescription>برای امنیت حساب، ابتدا رمز فعلی را وارد کنید.</UiCardDescription>
      </UiCardHeader>
      <UiCardContent>
        <form class="space-y-5" @submit.prevent="submitPassword">
          <div class="space-y-2">
            <UiLabel for="current-password">رمز فعلی</UiLabel>
            <UiInput id="current-password" v-model="currentPassword" type="password" autocomplete="current-password" :aria-invalid="Boolean(passwordErrors.currentPassword)" />
            <p v-if="passwordErrors.currentPassword" class="text-sm text-danger">{{ passwordErrors.currentPassword }}</p>
          </div>
          <div class="space-y-2">
            <UiLabel for="new-password">رمز جدید</UiLabel>
            <UiInput id="new-password" v-model="newPassword" type="password" autocomplete="new-password" :aria-invalid="Boolean(passwordErrors.newPassword)" />
            <p v-if="passwordErrors.newPassword" class="text-sm text-danger">{{ passwordErrors.newPassword }}</p>
          </div>
          <p v-if="passwordError" class="text-sm text-danger">{{ passwordError }}</p>
          <UiButton type="submit" :disabled="savingPassword">{{ savingPassword ? 'در حال تغییر...' : 'تغییر رمز عبور' }}</UiButton>
        </form>
      </UiCardContent>
    </UiCard>
  </div>
</template>

<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import { getErrorMessage } from '~/utils/errors'

definePageMeta({ title: 'تنظیمات' })

const { user } = useAuthUser()
const { fetch: refreshSession } = useUserSession()
const { success } = useToast()
const profileError = ref('')
const passwordError = ref('')
const savingProfile = ref(false)
const savingPassword = ref(false)

const profileForm = useForm({
  validationSchema: toTypedSchema(z.object({
    name: z.string().trim().min(1, 'نام الزامی است').max(100, 'نام نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
    avatarUrl: z.string().trim().url('آدرس آواتار معتبر نیست').or(z.literal('')),
  })),
  initialValues: { name: user.value?.name ?? '', avatarUrl: user.value?.avatarUrl ?? '' },
})
const { value: name } = useField<string>('name', undefined, { form: profileForm })
const { value: avatarUrl } = useField<string>('avatarUrl', undefined, { form: profileForm })
const profileErrors = profileForm.errors

const passwordForm = useForm({
  validationSchema: toTypedSchema(z.object({
    currentPassword: z.string().min(1, 'رمز فعلی الزامی است'),
    newPassword: z.string().min(8, 'رمز جدید باید حداقل ۸ کاراکتر باشد'),
  })),
  initialValues: { currentPassword: '', newPassword: '' },
})
const { value: currentPassword } = useField<string>('currentPassword', undefined, { form: passwordForm })
const { value: newPassword } = useField<string>('newPassword', undefined, { form: passwordForm })
const passwordErrors = passwordForm.errors

const initials = computed(() => name.value.trim().split(/\s+/).filter(Boolean).map(part => part[0]).slice(0, 2).join('') || '?')

const submitProfile = profileForm.handleSubmit(async (values) => {
  profileError.value = ''
  savingProfile.value = true
  try {
    await $fetch('/api/users/me', { method: 'PATCH', body: values })
    await refreshSession()
    success('پروفایل با موفقیت ذخیره شد')
  } catch (error) {
    profileError.value = getErrorMessage(error, 'خطا در ذخیره پروفایل')
  } finally {
    savingProfile.value = false
  }
})

const submitPassword = passwordForm.handleSubmit(async (values) => {
  passwordError.value = ''
  savingPassword.value = true
  try {
    await $fetch('/api/users/me', { method: 'PATCH', body: values })
    passwordForm.resetForm({ values: { currentPassword: '', newPassword: '' } })
    success('رمز عبور با موفقیت تغییر کرد')
  } catch (error) {
    passwordError.value = getErrorMessage(error, 'خطا در تغییر رمز عبور')
  } finally {
    savingPassword.value = false
  }
})
</script>
