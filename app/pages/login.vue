<template>
  <div class="flex min-h-screen items-center justify-center p-4">
    <UiCard class="w-full max-w-md">
      <UiCardHeader>
        <UiCardTitle class="text-center text-2xl">ورود به پرگار</UiCardTitle>
        <UiCardDescription class="text-center">
          ایمیل و رمز عبور خود را وارد کنید
        </UiCardDescription>
      </UiCardHeader>
      <UiCardContent>
        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <UiLabel for="email">ایمیل</UiLabel>
            <UiInput 
              id="email" 
              v-model="email" 
              type="email" 
              placeholder="email@example.com"
              :class="{ 'border-destructive': errors.email }"
            />
            <p v-if="errors.email" class="text-sm text-destructive mt-1">{{ errors.email }}</p>
          </div>
          
          <div>
            <UiLabel for="password">رمز عبور</UiLabel>
            <UiInput 
              id="password" 
              v-model="password" 
              type="password" 
              placeholder="••••••••"
              :class="{ 'border-destructive': errors.password }"
            />
            <p v-if="errors.password" class="text-sm text-destructive mt-1">{{ errors.password }}</p>
          </div>
          
          <p v-if="loginError" class="text-sm text-destructive text-center">{{ loginError }}</p>
          
          <UiButton type="submit" class="w-full" :disabled="loading">
            {{ loading ? 'در حال ورود...' : 'ورود' }}
          </UiButton>
          <p class="text-center text-sm text-secondary-foreground">
            حساب نداری؟ <NuxtLink to="/register" class="font-medium text-primary hover:underline">ثبت‌نام کن</NuxtLink>
          </p>
        </form>
      </UiCardContent>
    </UiCard>
  </div>
</template>

<script setup lang="ts">
import { useForm, useField } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'

definePageMeta({
  layout: 'auth',
})

const { login } = useAuthUser()

const loginSchema = toTypedSchema(
  z.object({
    email: z.string().min(1, 'ایمیل الزامی است').email('ایمیل معتبر نیست'),
    password: z.string().min(1, 'رمز عبور الزامی است')
  })
)

const { handleSubmit, errors } = useForm({
  validationSchema: loginSchema
})

const { value: email } = useField('email')
const { value: password } = useField('password')

const loading = ref(false)
const loginError = ref('')

const handleLogin = handleSubmit(async (values) => {
  loading.value = true
  loginError.value = ''
  
  try {
    await login(values.email, values.password)
    await navigateTo('/')
  } catch (error: unknown) {
    loginError.value = error instanceof Error ? error.message : 'خطا در ورود'
  } finally {
    loading.value = false
  }
})
</script>
