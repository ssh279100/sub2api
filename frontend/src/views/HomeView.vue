<template>
  <!-- Custom Home Content: Full Page Mode -->
  <div v-if="hasHomeContent" class="min-h-screen">
    <!-- iframe mode -->
    <iframe
      v-if="isHomeContentUrl"
      :src="homeContent.trim()"
      class="h-screen w-full border-0"
      allowfullscreen
    ></iframe>
    <!-- HTML mode - SECURITY: homeContent is admin-only setting, XSS risk is acceptable -->
    <div v-else v-html="homeContent"></div>
  </div>

  <!-- Compact Home Page -->
  <div
    v-else-if="compactHomeEnabled"
    data-testid="compact-home"
    class="flex min-h-screen flex-col bg-gray-50 text-gray-900 dark:bg-dark-950 dark:text-white"
  >
    <header class="border-b border-gray-200 px-4 py-4 sm:px-6 dark:border-dark-800">
      <nav class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <img
            :src="siteLogo || '/logo.svg'"
            alt="Logo"
            class="h-9 w-9 shrink-0 rounded-lg object-contain"
          />
          <span class="min-w-0 truncate text-base font-semibold">{{ siteName }}</span>
        </div>
        <div class="flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2">
          <LocaleSwitcher />
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-dark-400 dark:hover:bg-dark-800"
            :title="t('home.viewDocs')"
          >
            <Icon name="book" size="md" />
          </a>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-dark-400 dark:hover:bg-dark-800 dark:hover:text-white"
            :title="t('nav.modelPlaza')"
          >
            <Icon name="grid" size="md" />
            <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
          </router-link>
          <button
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-dark-400 dark:hover:bg-dark-800"
            :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
            @click="toggleTheme"
          >
            <Icon v-if="isDark" name="sun" size="md" />
            <Icon v-else name="moon" size="md" />
          </button>
          <router-link
            :to="isAuthenticated ? dashboardPath : '/login'"
            class="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
          >
            {{ isAuthenticated ? t('home.dashboard') : t('home.login') }}
          </router-link>
        </div>
      </nav>
    </header>

    <main class="flex min-w-0 flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <div class="min-w-0 max-w-2xl text-center">
        <img
          :src="siteLogo || '/logo.svg'"
          alt="Logo"
          class="mx-auto mb-6 h-20 w-20 rounded-2xl object-contain"
        />
        <h1 class="[overflow-wrap:anywhere] text-3xl font-bold md:text-4xl">{{ siteName }}</h1>
        <p class="mt-4 whitespace-pre-wrap [overflow-wrap:anywhere] text-base text-gray-600 dark:text-dark-300">{{ siteSubtitle }}</p>
        <router-link
          :to="isAuthenticated ? dashboardPath : '/login'"
          class="mt-8 inline-flex min-h-10 items-center justify-center rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
        >
          {{ isAuthenticated ? t('home.goToDashboard') : t('home.login') }}
        </router-link>
      </div>
    </main>

    <footer class="min-w-0 border-t border-gray-200 px-4 py-5 text-center text-sm text-gray-500 [overflow-wrap:anywhere] sm:px-6 dark:border-dark-800 dark:text-dark-400">
      &copy; {{ currentYear }} {{ siteName }}
    </footer>
  </div>

  <!-- 默认首页 -->
  <div v-else class="landing" :class="{ 'night-sky': nightSky }">
    <HomeSky :dark="nightSky" @scroll-state="scrolled = $event" />
    <header class="topbar" :class="{ scrolled }">
      <nav class="frame flex items-center justify-between">
        <a class="brand" href="#home" @click.prevent="jumpTo('home')">
          <img :src="siteLogo || '/logo.svg'" alt="" />
          <span class="truncate">{{ siteName }}</span>
        </a>
        <div class="actions flex shrink-0 items-center">
          <LocaleSwitcher />
          <a v-if="docUrl" :href="docUrl" target="_blank" rel="noopener noreferrer"
             class="nav-action" :title="t('home.viewDocs')">
            <Icon name="book" size="sm" />
          </a>
          <router-link v-if="showModelPlazaEntry" to="/model-plaza" class="nav-action" :title="t('nav.modelPlaza')">
            <Icon name="grid" size="sm" />
            <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
          </router-link>
          <button class="nav-action" :title="nightSky ? t('home.switchToLight') : t('home.switchToDark')"
                  @click="toggleTheme">
            <Icon :name="nightSky ? 'sun' : 'moon'" />
          </button>
          <router-link :to="startPath" class="sign-in">
            <span v-if="isAuthenticated && userInitial" class="initial">{{ userInitial }}</span>
            {{ isAuthenticated ? t('home.dashboard') : t('home.login') }}
            <Icon name="arrowRight" size="xs" class="-rotate-45" />
          </router-link>
        </div>
      </nav>
    </header>

    <main class="frame">
      <section id="home" class="scene hero" data-sky="brand">
        <div class="copy-block">
          <h1>{{ t('home.hero.title') }}<br /><span>{{ t('home.hero.accent') }}</span></h1>
          <HomeTicker :key="siteSubtitle" :subtitle="siteSubtitle" />
          <p class="description">{{ t('home.hero.description') }}</p>
          <div class="flex flex-wrap gap-5">
            <router-link :to="startPath" class="pill primary">
              {{ startLabel }} <Icon name="arrowRight" />
            </router-link>
            <a href="#connect" class="pill secondary" @click.prevent="jumpTo('connect')">
              <Icon name="terminal" size="sm" /> {{ t('home.hero.connect') }}
            </a>
          </div>
        </div>
        <button class="explore" @click="jumpTo('orbit')">
          <span aria-hidden="true"></span>{{ t('home.hero.explore') }}
        </button>
      </section>

      <section id="orbit" class="scene" data-sky="orbit">
        <div class="copy-block">
          <p class="eyebrow"><b>01 / 03</b>{{ t('home.routing.label') }}</p>
          <h2>{{ t('home.routing.title') }}<br /><span>{{ t('home.routing.accent') }}</span></h2>
          <p class="description">{{ t('home.routing.description') }}</p>
          <p class="hint">✦ {{ t('home.routing.hint') }}</p>
          <ul class="models">
            <li v-for="model in models" :key="model.name" class="sky-panel">
              <i :style="{ color: model.color }"></i>
              <div>
                <h3>{{ model.name }}</h3>
                <p>{{ t(`home.routing.${model.name}`) }}</p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section class="features" data-sky="field">
        <p class="eyebrow">{{ t('home.features.label') }}</p>
        <h2>{{ t('home.features.title') }}</h2>
        <div class="feature-grid">
          <article v-for="feature in features" :key="feature" class="sky-panel">
            <div class="feature-icon"><Icon :name="feature" size="lg" /></div>
            <h3>{{ t(`home.features.${feature}.title`) }}</h3>
            <p>{{ t(`home.features.${feature}.description`) }}</p>
            <ul v-if="feature === 'key'" class="chips">
              <li v-for="model in models" :key="model.name">
                <i :style="{ color: model.color }"></i>{{ model.name }}
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section class="scene" data-sky="chart">
        <div class="copy-block">
          <p class="eyebrow"><b>02 / 03</b>{{ t('home.billing.label') }}</p>
          <h2>{{ t('home.billing.title') }}<br /><span>{{ t('home.billing.accent') }}</span></h2>
          <p class="description">{{ t('home.billing.description') }}</p>
          <ul class="checks">
            <li v-for="item in ['usage', 'limits', 'details']" :key="item">
              <span><Icon name="check" size="xs" :stroke-width="2" /></span>
              {{ t(`home.billing.${item}`) }}
            </li>
          </ul>
        </div>
      </section>

      <section id="connect" class="scene" data-sky="terminal">
        <div class="copy-block">
          <p class="eyebrow"><b>03 / 03</b>{{ t('home.connect.label') }}</p>
          <h2>{{ t('home.connect.title') }}<br /><span>{{ t('home.connect.accent') }}</span></h2>
          <p class="description">{{ t('home.connect.description') }}</p>
          <HomeTerminal :base-url="baseUrl" />
        </div>
      </section>

      <section class="scene closing" data-sky="star">
        <div class="copy-block">
          <h2>{{ t('home.cta.title') }}<br /><span>{{ t('home.cta.accent') }}</span></h2>
          <p class="description">{{ t('home.cta.description') }}</p>
          <router-link :to="startPath" class="pill primary">
            {{ startLabel }} <Icon name="arrowRight" />
          </router-link>
        </div>
      </section>
    </main>

    <footer>
      <div class="frame flex flex-wrap items-center justify-between gap-4">
        <p>&copy; {{ currentYear }} {{ siteName }}. {{ t('home.footer.allRightsReserved') }}</p>
        <div class="flex gap-4">
          <a v-if="docUrl" :href="docUrl" target="_blank" rel="noopener noreferrer">{{ t('home.docs') }}</a>
          <a :href="githubUrl" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore, useAppStore } from '@/stores'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import Icon from '@/components/icons/Icon.vue'
import HomeSky from '@/components/home/HomeSky.vue'
import HomeTicker from '@/components/home/HomeTicker.vue'
import HomeTerminal from '@/components/home/HomeTerminal.vue'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'

const { t } = useI18n()

const authStore = useAuthStore()
const appStore = useAppStore()

// Site settings - directly from appStore (already initialized from injected config)
const siteName = computed(() => appStore.cachedPublicSettings?.site_name || appStore.siteName || 'Sub2API')
const siteLogo = computed(() => sanitizeUrl(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '', { allowRelative: true, allowDataUrl: true }))
const siteSubtitle = computed(() => appStore.cachedPublicSettings?.site_subtitle || 'AI API Gateway Platform')
const docUrl = computed(() => sanitizeUrl(appStore.cachedPublicSettings?.doc_url || appStore.docUrl || ''))
const homeContent = computed(() => appStore.cachedPublicSettings?.home_content || '')
const hasHomeContent = computed(() => homeContent.value.trim().length > 0)
const compactHomeEnabled = computed(() => appStore.cachedPublicSettings?.compact_home_enabled === true)
const modelPlazaEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.modelPlaza))

// Check if homeContent is a URL (for iframe display)
const isHomeContentUrl = computed(() => {
  const content = homeContent.value.trim()
  return content.startsWith('http://') || content.startsWith('https://')
})

// Theme
const isDark = ref(document.documentElement.classList.contains('dark'))

// GitHub URL
const githubUrl = 'https://github.com/Wei-Shaw/sub2api'

// Auth state
const isAuthenticated = computed(() => authStore.isAuthenticated)
const modelPlazaRequiresAuth = computed(
  () => appStore.cachedPublicSettings?.model_plaza_require_auth === true,
)
const showModelPlazaEntry = computed(
  () => modelPlazaEnabled.value && (isAuthenticated.value || !modelPlazaRequiresAuth.value),
)
const isAdmin = computed(() => authStore.isAdmin)
const dashboardPath = computed(() => isAdmin.value ? '/admin/dashboard' : '/dashboard')
const userInitial = computed(() => {
  const user = authStore.user
  if (!user || !user.email) return ''
  return user.email.charAt(0).toUpperCase()
})

// Current year for footer
const currentYear = computed(() => new Date().getFullYear())

// Toggle theme
function toggleTheme() {
  isDark.value = compactHomeEnabled.value ? !isDark.value : !nightSky.value
  nightSky.value = isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

// Initialize theme
function initTheme() {
  const savedTheme = localStorage.getItem('theme')
  if (
    savedTheme === 'dark' ||
    (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)
  ) {
    isDark.value = true
    document.documentElement.classList.add('dark')
  }
}

onMounted(() => {
  initTheme()

  // Check auth state
  authStore.checkAuth()

  // Ensure public settings are loaded (will use cache if already loaded from injected config)
  if (!appStore.publicSettingsLoaded) {
    appStore.fetchPublicSettings()
  }
})

// 默认首页首次展示深色星空，保留用户已选择的主题及其他页面的默认设置。
const nightSky = ref(localStorage.getItem('theme') !== 'light')
const scrolled = ref(false)
const startPath = computed(() => isAuthenticated.value ? dashboardPath.value : '/login')
const startLabel = computed(() => isAuthenticated.value ? t('home.goToDashboard') : t('home.getStarted'))
const baseUrl = computed(() => {
  const configured = sanitizeUrl(appStore.cachedPublicSettings?.api_base_url || '')
  const url = new URL(configured || window.location.origin)
  return url.origin + url.pathname.replace(/\/+$/, '').replace(/\/v1$/, '')
})

const models = [
  { name: 'Claude', color: '#f97316' },
  { name: 'GPT', color: '#10b981' },
  { name: 'Gemini', color: '#478afa' },
  { name: 'Antigravity', color: '#ec4899' }
]
const features = ['key', 'server', 'chartBar', 'shield', 'globe'] as const

function jumpTo(id: string) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
}
</script>

<style scoped src="./home.css"></style>
