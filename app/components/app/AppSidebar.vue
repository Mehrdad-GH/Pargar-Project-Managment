<template>
  <aside class="flex w-64 shrink-0 flex-col border-e border-border bg-card">
    <div class="flex h-14 items-center px-4">
      <NuxtLink to="/" class="text-lg font-semibold text-foreground">
        پرگار
      </NuxtLink>
    </div>

    <UiSeparator />

    <nav class="flex-1 space-y-1 p-3">
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-fast"
        :class="isActive(item)
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'"
      >
        <component :is="item.icon" class="size-4 shrink-0" />
        <span>{{ item.label }}</span>
      </NuxtLink>
    </nav>

    <UiSeparator />

    <div class="p-3 space-y-2">
      <UiDropdownMenu>
        <UiDropdownMenuTrigger as-child>
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-lg p-2 text-start transition-fast hover:bg-muted"
          >
            <UiAvatar class="size-9">
              <UiAvatarImage v-if="user?.avatarUrl" :src="user.avatarUrl" :alt="user.name" />
              <UiAvatarFallback class="bg-muted text-secondary-foreground text-xs">
                {{ userInitials }}
              </UiAvatarFallback>
            </UiAvatar>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-foreground">
                {{ user?.name ?? 'کاربر' }}
              </p>
              <p class="truncate text-xs text-muted-foreground">
                {{ user?.email }}
              </p>
            </div>
          </button>
        </UiDropdownMenuTrigger>
        <UiDropdownMenuContent align="end" class="w-56">
          <UiDropdownMenuLabel class="font-normal">
            <div class="flex flex-col gap-1">
              <p class="text-sm font-medium">{{ user?.name }}</p>
              <p class="text-xs text-muted-foreground">{{ user?.email }}</p>
            </div>
          </UiDropdownMenuLabel>
          <UiDropdownMenuSeparator />
          <UiDropdownMenuItem variant="destructive" @click="handleLogout">
            <LogOut class="size-4" />
            خروج
          </UiDropdownMenuItem>
        </UiDropdownMenuContent>
      </UiDropdownMenu>

      <UiButton
        variant="ghost"
        size="sm"
        class="w-full justify-start gap-2 text-secondary-foreground"
        :disabled="loggingOut"
        @click="handleLogout"
      >
        <LogOut class="size-4" />
        {{ loggingOut ? 'در حال خروج...' : 'خروج' }}
      </UiButton>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { FolderKanban, LayoutDashboard, LogOut, Settings } from '@lucide/vue'

const route = useRoute()
const { user, logout } = useAuthUser()

const loggingOut = ref(false)

const navItems = [
  { label: 'داشبورد', to: '/', icon: LayoutDashboard },
  { label: 'پروژه‌ها', to: '/projects', icon: FolderKanban },
  { label: 'تنظیمات', to: '/settings', icon: Settings },
]

const userInitials = computed(() => {
  const name = user.value?.name
  if (!name) return '?'
  return name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
})

function isActive(item: { to: string }) {
  if (item.to === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(item.to)
}

async function handleLogout() {
  if (loggingOut.value) return
  loggingOut.value = true
  try {
    await logout()
  } finally {
    loggingOut.value = false
  }
}
</script>
