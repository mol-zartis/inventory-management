<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': isCollapsed, 'sidebar-open': isMobileOpen }">

    <!-- ── Sidebar ── -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <span class="brand-icon">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="7" fill="#2563eb"/>
            <path d="M7 10h14M7 14h10M7 18h12" stroke="white" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="brand-name">FactoryOS</span>
        <button
          class="sidebar-toggle-btn"
          @click="isManuallyCollapsed = !isManuallyCollapsed"
          :aria-label="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          :title="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          <PanelLeftOpen v-if="isCollapsed" :size="18" />
          <PanelLeftClose v-else :size="18" />
        </button>
      </div>

      <nav class="sidebar-nav">
        <RouterLink to="/" class="nav-item" exact-active-class="nav-item--active">
          <LayoutDashboard :size="18" class="nav-icon" />
          <span class="nav-label">{{ t('nav.overview') }}</span>
        </RouterLink>
        <RouterLink to="/inventory" class="nav-item" active-class="nav-item--active">
          <Package :size="18" class="nav-icon" />
          <span class="nav-label">{{ t('nav.inventory') }}</span>
        </RouterLink>
        <RouterLink to="/orders" class="nav-item" active-class="nav-item--active">
          <ShoppingCart :size="18" class="nav-icon" />
          <span class="nav-label">{{ t('nav.orders') }}</span>
        </RouterLink>
        <RouterLink to="/spending" class="nav-item" active-class="nav-item--active">
          <DollarSign :size="18" class="nav-icon" />
          <span class="nav-label">{{ t('nav.finance') }}</span>
        </RouterLink>
        <RouterLink to="/demand" class="nav-item" active-class="nav-item--active">
          <TrendingUp :size="18" class="nav-icon" />
          <span class="nav-label">{{ t('nav.demandForecast') }}</span>
        </RouterLink>
        <RouterLink to="/reports" class="nav-item" active-class="nav-item--active">
          <BarChart3 :size="18" class="nav-icon" />
          <span class="nav-label">Reports</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <LanguageSwitcher />
        <ProfileMenu
          @show-profile-details="showProfileDetails = true"
          @show-tasks="showTasks = true"
        />
      </div>
    </aside>

    <!-- ── Mobile overlay — closes drawer on tap ── -->
    <div class="sidebar-overlay" @click="isMobileOpen = false" />

    <!-- ── Main column ── -->
    <div class="app-main">

      <!-- Slim page header -->
      <header class="app-header">
        <button class="hamburger" @click="isMobileOpen = !isMobileOpen" aria-label="Toggle menu">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
          </svg>
        </button>
        <h1 class="header-title">{{ currentPageTitle }}</h1>
        <div class="header-actions"></div>
      </header>

      <!-- Global filter bar sits sticky directly below the header -->
      <FilterBar />

      <main class="main-content">
        <RouterView />
      </main>
    </div>

    <ProfileDetailsModal
      :is-open="showProfileDetails"
      @close="showProfileDetails = false"
    />

    <TasksModal
      :is-open="showTasks"
      :tasks="tasks"
      @close="showTasks = false"
      @add-task="addTask"
      @delete-task="deleteTask"
      @toggle-task="toggleTask"
    />
  </div>
</template>

<script>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { LayoutDashboard, Package, ShoppingCart, DollarSign, TrendingUp, BarChart3, PanelLeftClose, PanelLeftOpen } from 'lucide-vue-next'
import { api } from './api'
import { useAuth } from './composables/useAuth'
import { useI18n } from './composables/useI18n'
import { useBreakpoint } from './composables/useBreakpoint'
import FilterBar from './components/FilterBar.vue'
import ProfileMenu from './components/ProfileMenu.vue'
import ProfileDetailsModal from './components/ProfileDetailsModal.vue'
import TasksModal from './components/TasksModal.vue'
import LanguageSwitcher from './components/LanguageSwitcher.vue'

export default {
  name: 'App',
  components: {
    FilterBar,
    ProfileMenu,
    ProfileDetailsModal,
    TasksModal,
    LanguageSwitcher,
    LayoutDashboard,
    Package,
    ShoppingCart,
    DollarSign,
    TrendingUp,
    BarChart3,
    PanelLeftClose,
    PanelLeftOpen
  },
  setup() {
    const { currentUser } = useAuth()
    const { t } = useI18n()
    const route = useRoute()

    const { isRail } = useBreakpoint()
    const isMobileOpen = ref(false)

    // Persisted to localStorage so the user's collapse preference survives page reload
    const isManuallyCollapsed = ref(localStorage.getItem('sidebar-collapsed') === 'true')
    watch(isManuallyCollapsed, val => localStorage.setItem('sidebar-collapsed', val))

    // Sidebar collapses when viewport is narrow OR user manually toggled it
    const isCollapsed = computed(() => isRail.value || isManuallyCollapsed.value)

    // Derive page title from route meta so the slim header stays contextual
    const currentPageTitle = computed(() => route.meta?.title ?? '')

    // Close the mobile drawer when navigating to a new route
    watch(() => route.path, () => { isMobileOpen.value = false })

    const showProfileDetails = ref(false)
    const showTasks = ref(false)
    const apiTasks = ref([])

    const tasks = computed(() => {
      return [...currentUser.value.tasks, ...apiTasks.value]
    })

    const loadTasks = async () => {
      try {
        apiTasks.value = await api.getTasks()
      } catch (err) {
        console.error('Failed to load tasks:', err)
      }
    }

    const addTask = async (taskData) => {
      try {
        const newTask = await api.createTask(taskData)
        apiTasks.value.unshift(newTask)
      } catch (err) {
        console.error('Failed to add task:', err)
      }
    }

    const deleteTask = async (taskId) => {
      try {
        const isMockTask = currentUser.value.tasks.some(t => t.id === taskId)
        if (isMockTask) {
          const index = currentUser.value.tasks.findIndex(t => t.id === taskId)
          if (index !== -1) currentUser.value.tasks.splice(index, 1)
        } else {
          await api.deleteTask(taskId)
          apiTasks.value = apiTasks.value.filter(t => t.id !== taskId)
        }
      } catch (err) {
        console.error('Failed to delete task:', err)
      }
    }

    const toggleTask = async (taskId) => {
      try {
        const mockTask = currentUser.value.tasks.find(t => t.id === taskId)
        if (mockTask) {
          mockTask.status = mockTask.status === 'pending' ? 'completed' : 'pending'
        } else {
          const updatedTask = await api.toggleTask(taskId)
          const index = apiTasks.value.findIndex(t => t.id === taskId)
          if (index !== -1) apiTasks.value[index] = updatedTask
        }
      } catch (err) {
        console.error('Failed to toggle task:', err)
      }
    }

    onMounted(loadTasks)

    return {
      t,
      isCollapsed,
      isManuallyCollapsed,
      isMobileOpen,
      currentPageTitle,
      showProfileDetails,
      showTasks,
      tasks,
      addTask,
      deleteTask,
      toggleTask
    }
  }
}
</script>

<style>
:root {
  /* ── Colors ── */
  --color-bg:           #f8fafc;
  --color-surface:      #ffffff;
  --color-surface-2:    #f1f5f9;
  --color-border:       #e2e8f0;
  --color-border-hover: #cbd5e1;

  --color-text-primary:   #0f172a;
  --color-text-secondary: #475569;
  --color-text-muted:     #64748b;
  --color-text-faint:     #94a3b8;

  --color-accent:       #2563eb;
  --color-accent-hover: #1d4ed8;
  --color-accent-light: #eff6ff;
  --color-accent-text:  #1e40af;

  --color-success:      #10b981;
  --color-success-bg:   #d1fae5;
  --color-success-text: #065f46;
  --color-warning:      #f59e0b;
  --color-warning-bg:   #fef3c7;
  --color-warning-text: #92400e;
  --color-danger:       #ef4444;
  --color-danger-bg:    #fecaca;
  --color-danger-text:  #991b1b;
  --color-info:         #3b82f6;
  --color-info-bg:      #dbeafe;
  --color-info-text:    #1e40af;

  /* ── Sidebar ── */
  --sidebar-width:       240px;
  --sidebar-rail-width:  64px;
  --sidebar-bg:          #0f172a;
  --sidebar-text:        #94a3b8;
  --sidebar-text-active: #ffffff;
  --sidebar-item-hover:  rgba(255,255,255,0.06);
  --sidebar-item-active: rgba(59,130,246,0.15);
  --sidebar-border:      rgba(255,255,255,0.08);

  /* ── Layout ── */
  --header-height:    56px;
  --filterbar-height: 52px;

  /* ── Spacing ── */
  --space-1:  0.25rem;
  --space-2:  0.5rem;
  --space-3:  0.75rem;
  --space-4:  1rem;
  --space-5:  1.25rem;
  --space-6:  1.5rem;
  --space-8:  2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;

  /* ── Border radius ── */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;

  /* ── Shadows ── */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.06);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.08);
  --shadow-lg: 0 10px 25px rgba(0,0,0,0.12);

  /* ── Type scale ── */
  --text-xs:   0.75rem;
  --text-sm:   0.875rem;
  --text-base: 1rem;
  --text-lg:   1.125rem;
  --text-xl:   1.375rem;
  --text-2xl:  1.75rem;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: var(--color-bg);
  color: var(--color-text-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ── Layout shell ── */
.app-shell {
  display: grid;
  grid-template-columns: var(--sidebar-width) 1fr;
  min-height: 100vh;
  transition: grid-template-columns 0.2s ease;
}

/* Icon-rail mode applied when isRail breakpoint fires (768–1023px) */
.app-shell.sidebar-collapsed {
  grid-template-columns: var(--sidebar-rail-width) 1fr;
}

/* ── Sidebar ── */
.sidebar {
  position: fixed;
  top: 0; left: 0; bottom: 0;
  width: var(--sidebar-width);
  background: var(--sidebar-bg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: width 0.2s ease;
  z-index: 200;
  border-right: 1px solid var(--sidebar-border);
}

.app-shell.sidebar-collapsed .sidebar {
  width: var(--sidebar-rail-width);
}

/* ── Brand ── */
.sidebar-brand {
  position: relative; /* needed so the absolutely-positioned toggle button stays within bounds */
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-4);
  min-height: var(--header-height);
  border-bottom: 1px solid var(--sidebar-border);
  overflow: hidden;
  white-space: nowrap;
}

.brand-icon { flex-shrink: 0; display: flex; }

.brand-name {
  font-size: var(--text-base);
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.2px;
}

/* ── Nav items ── */
.sidebar-nav {
  flex: 1;
  padding: var(--space-3) var(--space-2);
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
  overflow-x: hidden;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--sidebar-text);
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-item:hover {
  background: var(--sidebar-item-hover);
  color: #ffffff;
}

.nav-item--active {
  background: var(--sidebar-item-active);
  color: var(--sidebar-text-active);
}

.nav-icon { flex-shrink: 0; }

.nav-label {
  opacity: 1;
  transition: opacity 0.15s ease;
}

/* Hide text labels in rail mode; icons stay visible */
.app-shell.sidebar-collapsed .nav-label,
.app-shell.sidebar-collapsed .brand-name {
  opacity: 0;
  pointer-events: none;
}

/* ── Sidebar footer (language + profile) ── */
.sidebar-footer {
  padding: var(--space-3) var(--space-2);
  border-top: 1px solid var(--sidebar-border);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* ── Slim app header ── */
.app-header {
  height: var(--header-height);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: 0 var(--space-6);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: var(--shadow-sm);
}

.header-title {
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text-primary);
  flex: 1;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

/* Hamburger — hidden on desktop/tablet, shown on mobile */
.hamburger {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-text-secondary);
  padding: var(--space-1);
  border-radius: var(--radius-sm);
}

/* ── Main column ── */
.app-main {
  display: flex;
  flex-direction: column;
  min-width: 0; /* prevent grid cell blowout */
}

.main-content {
  padding: var(--space-6) var(--space-8);
  flex: 1;
}

/* ── Mobile drawer (< 768px) ── */
@media (max-width: 767px) {
  .app-shell {
    grid-template-columns: 1fr;
  }

  .sidebar {
    width: var(--sidebar-width);
    transform: translateX(-100%);
    transition: transform 0.25s ease;
  }

  .app-shell.sidebar-open .sidebar {
    transform: translateX(0);
  }

  /* Dim overlay behind the open drawer */
  .sidebar-overlay {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.4);
    z-index: 190;
  }

  .app-shell.sidebar-open .sidebar-overlay {
    display: block;
  }

  /* Always show labels in the mobile drawer */
  .app-shell .nav-label,
  .app-shell .brand-name {
    opacity: 1;
    pointer-events: auto;
  }

  .hamburger {
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

/* ── Tablet rail (768–1023px) — hamburger not needed ── */
@media (min-width: 768px) and (max-width: 1023px) {
  .hamburger { display: none; }
}

/* ── Global component styles ── */

.page-header {
  margin-bottom: 1.5rem;
}

.page-header h2 {
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--color-text-primary);
  margin-bottom: 0.375rem;
  letter-spacing: -0.025em;
}

.page-header p {
  color: var(--color-text-muted);
  font-size: 0.938rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: var(--color-surface);
  padding: 1.25rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  transition: all 0.2s ease;
}

.stat-card:hover {
  border-color: var(--color-border-hover);
  box-shadow: var(--shadow-md);
}

.stat-label {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.625rem;
}

.stat-value {
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--color-text-primary);
  letter-spacing: -0.025em;
}

.stat-card.warning .stat-value { color: #ea580c; }
.stat-card.success .stat-value { color: #059669; }
.stat-card.danger  .stat-value { color: #dc2626; }
.stat-card.info    .stat-value { color: var(--color-accent); }

.card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
  border: 1px solid var(--color-border);
  margin-bottom: 1.25rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.875rem;
  border-bottom: 1px solid var(--color-border);
}

.card-title {
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--color-text-primary);
  letter-spacing: -0.025em;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background: var(--color-bg);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

th {
  text-align: left;
  padding: 0.5rem 0.75rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

td {
  padding: 0.5rem 0.75rem;
  border-top: 1px solid var(--color-surface-2);
  color: #334155;
  font-size: var(--text-sm);
}

tbody tr { transition: background-color 0.15s ease; }
tbody tr:hover { background: var(--color-bg); }

.badge {
  display: inline-block;
  padding: 0.313rem 0.75rem;
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.badge.success    { background: var(--color-success-bg); color: var(--color-success-text); }
.badge.warning    { background: #fed7aa;                 color: var(--color-warning-text); }
.badge.danger     { background: var(--color-danger-bg);  color: var(--color-danger-text);  }
.badge.info       { background: var(--color-info-bg);    color: var(--color-info-text);    }
.badge.increasing { background: var(--color-success-bg); color: var(--color-success-text); }
.badge.decreasing { background: var(--color-danger-bg);  color: var(--color-danger-text);  }
.badge.stable     { background: #e0e7ff;                 color: #3730a3;                   }
.badge.high       { background: var(--color-danger-bg);  color: var(--color-danger-text);  }
.badge.medium     { background: #fed7aa;                 color: var(--color-warning-text); }
.badge.low        { background: var(--color-info-bg);    color: var(--color-info-text);    }

.sidebar-toggle-btn {
  /* Absolute positioning keeps the button visible regardless of how much space
     brand-name occupies (opacity:0 still takes flex space when collapsed) */
  position: absolute;
  right: var(--space-2);
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: none;
  border: none;
  border-radius: var(--radius-md);
  color: var(--sidebar-text);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.sidebar-toggle-btn:hover {
  background: var(--sidebar-item-hover);
  color: #ffffff;
}

/* Hide the manual toggle on mobile — drawer pattern is used there */
@media (max-width: 767px) {
  .sidebar-toggle-btn { display: none; }
}

.loading {
  text-align: center;
  padding: 3rem;
  color: var(--color-text-muted);
  font-size: 0.938rem;
}

.error {
  background: #fef2f2;
  border: 1px solid var(--color-danger-bg);
  color: var(--color-danger-text);
  padding: 1rem;
  border-radius: var(--radius-md);
  margin: 1rem 0;
  font-size: 0.938rem;
}

/* ── Sidebar footer: restyle LanguageSwitcher + ProfileMenu for dark sidebar ── */

/* Make the buttons transparent and full-width to fit the dark sidebar */
.sidebar-footer .language-button,
.sidebar-footer .profile-button {
  background: transparent;
  border-color: rgba(255,255,255,0.1);
  color: var(--sidebar-text);
  width: 100%;
  box-sizing: border-box;
}

.sidebar-footer .language-button:hover,
.sidebar-footer .profile-button:hover {
  background: var(--sidebar-item-hover);
  border-color: rgba(255,255,255,0.15);
  color: #ffffff;
}

/* Avatar initials: keep gradient but make it slightly smaller to fit rail */
.sidebar-footer .avatar {
  flex-shrink: 0;
}

/* Profile name and chevrons: hide in icon-rail / collapsed mode */
.app-shell.sidebar-collapsed .sidebar-footer .language-label,
.app-shell.sidebar-collapsed .sidebar-footer .chevron,
.app-shell.sidebar-collapsed .sidebar-footer .profile-name {
  display: none;
}

/* Globe icon colour in dark sidebar */
.sidebar-footer .globe-icon {
  color: var(--sidebar-text);
}
</style>
