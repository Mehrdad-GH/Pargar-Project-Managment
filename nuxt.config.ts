// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'


export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@pinia/nuxt',
    '@vueuse/nuxt',
    'nuxt-auth-utils',
    '@nuxt/eslint'
  ],
  css: ['~/assets/css/tailwind.css','~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()]
  }
})