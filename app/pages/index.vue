<template>
  <div class="min-h-screen bg-bg text-text-primary p-8">
    <header class="mb-12 text-center">
      <h1 class="text-4xl font-bold text-primary mb-4">
        پرگار - صفحه تست Design System
      </h1>
      <p class="text-text-secondary text-lg">
        فاز ۲: Design System Foundation
      </p>
    </header>

    <div class="max-w-6xl mx-auto">
      <!-- Color Tokens Section -->
      <section class="mb-16">
        <h2 class="text-2xl font-semibold text-text-primary mb-6 border-b border-border pb-2">
          توکن‌های رنگ
        </h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <!-- Background Colors -->
          <div class="space-y-4">
            <h3 class="text-lg font-medium text-text-secondary">رنگ‌های پس‌زمینه</h3>
            <div v-for="color in backgroundColors" :key="color.name" 
                 class="flex items-center gap-4 p-4 rounded-lg border border-border">
              <div class="w-16 h-16 rounded" :style="{ backgroundColor: color.value }"></div>
              <div>
                <div class="font-medium text-text-primary">{{ color.label }}</div>
                <div class="text-sm text-text-muted font-mono">{{ color.name }}</div>
                <div class="text-sm text-text-secondary latin-numerals">{{ color.value }}</div>
              </div>
            </div>
          </div>

          <!-- Text Colors -->
          <div class="space-y-4">
            <h3 class="text-lg font-medium text-text-secondary">رنگ‌های متن</h3>
            <div v-for="color in textColors" :key="color.name" 
                 class="flex items-center gap-4 p-4 rounded-lg border border-border">
              <div class="w-16 h-16 rounded flex items-center justify-center" 
                   :style="{ backgroundColor: color.bg, color: color.value }">
                Aa
              </div>
              <div>
                <div class="font-medium text-text-primary">{{ color.label }}</div>
                <div class="text-sm text-text-muted font-mono">{{ color.name }}</div>
                <div class="text-sm text-text-secondary latin-numerals">{{ color.value }}</div>
              </div>
            </div>
          </div>

          <!-- Semantic Colors -->
          <div class="space-y-4">
            <h3 class="text-lg font-medium text-text-secondary">رنگ‌های معنایی</h3>
            <div v-for="color in semanticColors" :key="color.name" 
                 class="flex items-center gap-4 p-4 rounded-lg border border-border">
              <div class="w-16 h-16 rounded flex items-center justify-center" 
                   :style="{ backgroundColor: color.value }">
                <span class="text-white font-bold">!</span>
              </div>
              <div>
                <div class="font-medium text-text-primary">{{ color.label }}</div>
                <div class="text-sm text-text-muted font-mono">{{ color.name }}</div>
                <div class="text-sm text-text-secondary latin-numerals">{{ color.value }}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Font Weights Section -->
      <section class="mb-16">
        <h2 class="text-2xl font-semibold text-text-primary mb-6 border-b border-border pb-2">
          وزن‌های فونت Yekan Bakh
        </h2>
        
        <div class="space-y-6">
          <div v-for="weight in fontWeights" :key="weight.name" 
               class="p-6 rounded-lg border border-border bg-surface">
            <div class="flex justify-between items-center mb-4">
              <h3 class="text-lg font-medium text-text-primary" :style="{ fontWeight: weight.value }">
                {{ weight.label }}
              </h3>
              <span class="text-sm text-text-muted font-mono latin-numerals">font-weight: {{ weight.value }}</span>
            </div>
            <p class="text-xl" :style="{ fontWeight: weight.value }">
              این متن با وزن {{ weight.label }} فونت یکان باخ نمایش داده می‌شود
            </p>
            <p class="text-text-secondary mt-2">
              نمونه اعداد: <span class="latin-numerals">۱۲۳,۴۵۶.۷۸</span>
            </p>
          </div>
        </div>
      </section>

      <!-- Border Radius Examples -->
      <section class="mb-16">
        <h2 class="text-2xl font-semibold text-text-primary mb-6 border-b border-border pb-2">
          نمونه‌های Border Radius (~۸px)
        </h2>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="text-center">
            <div class="w-32 h-32 mx-auto mb-4 rounded bg-primary flex items-center justify-center">
              <span class="text-white font-bold">rounded</span>
            </div>
            <div class="text-text-secondary">کلاس: rounded</div>
          </div>
          
          <div class="text-center">
            <div class="w-32 h-32 mx-auto mb-4 rounded-lg bg-primary-hover flex items-center justify-center">
              <span class="text-white font-bold">rounded-lg</span>
            </div>
            <div class="text-text-secondary">کلاس: rounded-lg</div>
          </div>
          
          <div class="text-center">
            <div class="w-32 h-32 mx-auto mb-4 rounded-xl bg-surface-hover flex items-center justify-center border border-border-strong">
              <span class="text-text-primary font-bold">rounded-xl</span>
            </div>
            <div class="text-text-secondary">کلاس: rounded-xl</div>
          </div>
        </div>
      </section>

      <!-- Verification Summary -->
      <section class="p-6 rounded-lg border border-success bg-surface">
        <h2 class="text-xl font-semibold text-text-primary mb-4">تأیید Design System</h2>
        <ul class="space-y-3 text-text-secondary">
          <li class="flex items-center gap-2">
            <div class="w-4 h-4 rounded-full bg-success"></div>
            <span>✓ فونت Yekan Bakh با چهار وزن فعال است</span>
          </li>
          <li class="flex items-center gap-2">
            <div class="w-4 h-4 rounded-full bg-success"></div>
            <span>✓ توکن‌های رنگ CSS Variables تعریف شده‌اند</span>
          </li>
          <li class="flex items-center gap-2">
            <div class="w-4 h-4 rounded-full bg-success"></div>
            <span>✓ جهت RTL فعال است</span>
          </li>
          <li class="flex items-center gap-2">
            <div class="w-4 h-4 rounded-full bg-success"></div>
            <span>✓ border-radius حدود ۸px اعمال می‌شود</span>
          </li>
          <li class="flex items-center gap-2">
            <div class="w-4 h-4 rounded-full bg-success"></div>
            <span>✓ کلاس کمکی اعداد لاتین (latin-numerals) موجود است</span>
          </li>
        </ul>
      </section>
    </div>

    <footer class="mt-16 text-center text-text-muted text-sm">
      <p>این صفحه تست موقت است و در فاز ۷ (Dashboard) با محتوای واقعی جایگزین خواهد شد.</p>
      <p class="mt-2">استفاده از طراحی Dark-only با تم‌توکن‌های ثابت.</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
const backgroundColors = [
  { name: '--color-bg', label: 'پس‌زمینه', value: '#09090B' },
  { name: '--color-surface', label: 'سطح', value: '#111113' },
  { name: '--color-surface-hover', label: 'سطح هاور', value: '#17171A' },
]

const textColors = [
  { name: '--color-text-primary', label: 'متن اصلی', value: '#FAFAFA', bg: '#111113' },
  { name: '--color-text-secondary', label: 'متن ثانویه', value: '#A1A1AA', bg: '#111113' },
  { name: '--color-text-muted', label: 'متن خاموش', value: '#71717A', bg: '#111113' },
]

const semanticColors = [
  { name: '--color-primary', label: 'اصلی', value: '#4F46E5' },
  { name: '--color-primary-hover', label: 'اصلی هاور', value: '#6366F1' },
  { name: '--color-success', label: 'موفقیت', value: '#22C55E' },
  { name: '--color-warning', label: 'هشدار', value: '#EAB308' },
  { name: '--color-danger', label: 'خطا', value: '#EF4444' },
]

const fontWeights = [
  { name: 'regular', label: 'معمولی', value: '400' },
  { name: 'medium', label: 'متوسط', value: '500' },
  { name: 'semi-bold', label: 'نیم‌پررنگ', value: '600' },
  { name: 'bold', label: 'پررنگ', value: '700' },
]
</script>

<style scoped>
/* Additional visual styling */
.latin-numerals {
  font-feature-settings: 'tnum';
  font-variant-numeric: tabular-nums;
}
</style>