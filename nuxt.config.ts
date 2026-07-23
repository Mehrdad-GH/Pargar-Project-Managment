// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  
  future: {
    compatibilityVersion: 4
  },

  modules: [
    '@pinia/nuxt',
    '@vueuse/nuxt',
    // '@tanstack/vue-query', // Temporarily disabled for build test
    'nuxt-auth-utils',
    '@nuxt/eslint',
  ],

  css: [
    '~/assets/css/main.css'
  ],

  vite: {
    plugins: [tailwindcss()]
  },

  typescript: {
    strict: true
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'fa',
        dir: 'rtl'
      },
      title: 'پرگار',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'سیستم مدیریت پروژه پرگار' }
      ]
    }
  },

  runtimeConfig: {
    // Server-side only
    databaseUrl: process.env.DATABASE_URL,
    // Public (exposed to client)
    public: {}
  }
})