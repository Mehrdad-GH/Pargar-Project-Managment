<template>
  <div class="flex min-h-screen items-center justify-center p-4">
    <UiCard class="w-full max-w-md">
      <UiCardHeader><UiCardTitle class="text-center text-2xl">ساخت حساب پرگار</UiCardTitle><UiCardDescription class="text-center">برای شروع مدیریت پروژه ثبت‌نام کنید</UiCardDescription></UiCardHeader>
      <UiCardContent>
        <form class="space-y-4" @submit.prevent="submit">
          <div class="space-y-1"><UiLabel for="name">نام</UiLabel><UiInput id="name" v-model="name" autocomplete="name" /><p v-if="errors.name" class="text-sm text-destructive">{{ errors.name }}</p></div>
          <div class="space-y-1"><UiLabel for="email">ایمیل</UiLabel><UiInput id="email" v-model="email" type="email" autocomplete="email" /><p v-if="errors.email" class="text-sm text-destructive">{{ errors.email }}</p></div>
          <div class="space-y-1"><UiLabel for="password">رمز عبور</UiLabel><UiInput id="password" v-model="password" type="password" autocomplete="new-password" /><p v-if="errors.password" class="text-sm text-destructive">{{ errors.password }}</p></div>
          <div class="space-y-1"><UiLabel for="confirmPassword">تکرار رمز عبور</UiLabel><UiInput id="confirmPassword" v-model="confirmPassword" type="password" autocomplete="new-password" /><p v-if="errors.confirmPassword" class="text-sm text-destructive">{{ errors.confirmPassword }}</p></div>
          <p v-if="formError" class="text-center text-sm text-destructive">{{ formError }}</p>
          <UiButton type="submit" class="w-full" :disabled="loading">{{ loading ? 'در حال ساخت حساب...' : 'ثبت‌نام' }}</UiButton>
          <p class="text-center text-sm text-secondary-foreground">حساب داری؟ <NuxtLink to="/login" class="text-primary hover:underline">وارد شو</NuxtLink></p>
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
definePageMeta({ layout: 'auth' })
const schema = toTypedSchema(z.object({ name: z.string().trim().min(1, 'نام الزامی است').max(100), email: z.string().trim().email('ایمیل معتبر نیست'), password: z.string().min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد'), confirmPassword: z.string().min(1, 'تکرار رمز عبور الزامی است') }).refine(v => v.password === v.confirmPassword, { message: 'رمز عبور و تکرار آن یکسان نیستند', path: ['confirmPassword'] }))
const { handleSubmit, errors } = useForm({ validationSchema: schema, initialValues: { name: '', email: '', password: '', confirmPassword: '' } })
const { value: name } = useField<string>('name'); const { value: email } = useField<string>('email'); const { value: password } = useField<string>('password'); const { value: confirmPassword } = useField<string>('confirmPassword')
const loading = ref(false); const formError = ref(''); const { fetch: refreshSession } = useUserSession()
const submit = handleSubmit(async (values) => { loading.value = true; formError.value = ''; try { await $fetch('/api/auth/register', { method: 'POST', body: values }); await refreshSession(); await navigateTo('/') } catch (error) { formError.value = getErrorMessage(error, 'خطا در ثبت‌نام') } finally { loading.value = false } })
</script>
