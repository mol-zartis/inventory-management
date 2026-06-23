---
name: saas-redesign
description: This skill should be used when the user asks to "redesign the UI", "modernize the layout", "convert to sidebar navigation", "make it look like a SaaS app", "add a sidebar", "polish the design", or otherwise requests a vertical-sidebar SaaS-style refresh of this Vue 3 inventory-management app. Restructures App.vue into a sidebar + top header shell, introduces :root design tokens, installs lucide-vue-next for nav icons, and applies responsive sidebar behavior (icon-rail on tablet, slide-out drawer on mobile).
---

# SaaS Sidebar Redesign

Transform this app's horizontal top-nav layout into a modern SaaS dashboard: fixed vertical sidebar for navigation, slim app-header for page context, horizontal FilterBar beneath the header, and a `:root` CSS token system replacing all inline hex values. The result matches the aesthetic of tools like Linear, Vercel, or Planetscale.

## When This Skill Applies

- User says "redesign the UI", "modernise the layout", "convert to sidebar"
- User says "make it look like a SaaS app", "add a left sidebar", "polish the design"
- User references Notion/Linear/Vercel-style navigation
- Any request to overhaul the global layout of this Vue 3 app

## Pre-flight Checks

Before starting, verify:

1. Read `client/src/App.vue` — confirm the current `<header class="top-nav">` structure exists.
2. Read `client/package.json` — note current dependencies; `lucide-vue-next` will be added.
3. Read `client/src/views/Dashboard.vue` lines 280–300 — there is a dead reference to `<PurchaseOrderModal>` in the template with no matching `import`. Remove that markup during this pass.
4. The `useFilters` composable at `client/src/composables/useFilters.js` must remain **untouched** — this redesign is layout-only.

## Procedure

### Step 1 — Install Lucide Icons

```bash
cd client && npm install lucide-vue-next
```

Lucide is MIT-licensed, tree-shakable, and ships ~3 KB per icon. It is the only new dependency.

### Step 2 — Introduce Design Tokens

Replace the `*` reset at the top of `App.vue`'s global `<style>` block (the un-scoped block) with the following `:root` declaration. Place it **before** any rule that uses a color or spacing value.

```css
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

  --color-accent:         #2563eb;
  --color-accent-hover:   #1d4ed8;
  --color-accent-light:   #eff6ff;
  --color-accent-text:    #1e40af;

  --color-success:        #10b981;
  --color-success-bg:     #d1fae5;
  --color-success-text:   #065f46;
  --color-warning:        #f59e0b;
  --color-warning-bg:     #fef3c7;
  --color-warning-text:   #92400e;
  --color-danger:         #ef4444;
  --color-danger-bg:      #fecaca;
  --color-danger-text:    #991b1b;
  --color-info:           #3b82f6;
  --color-info-bg:        #dbeafe;
  --color-info-text:      #1e40af;

  /* ── Sidebar ── */
  --sidebar-width:        240px;
  --sidebar-rail-width:   64px;
  --sidebar-bg:           #0f172a;
  --sidebar-text:         #94a3b8;
  --sidebar-text-active:  #ffffff;
  --sidebar-item-hover:   rgba(255,255,255,0.06);
  --sidebar-item-active:  rgba(59,130,246,0.15);
  --sidebar-border:       rgba(255,255,255,0.08);

  /* ── Layout ── */
  --header-height:        56px;
  --filterbar-height:     52px;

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
```

After adding the `:root` block, update the key rules in the same global style block to use tokens instead of hex. Prioritise: `body`, `.main-content`, `.card`, `.stat-card`, `.badge`, `table`, `.loading`, `.error`. Scoped styles inside view files may stay as inline hex in v1 — note as a follow-up cleanup.

### Step 3 — Restructure App.vue Template

Replace the entire `<template>` in `App.vue` with the shell below. Preserve all existing props, emits, and conditional logic for the modals — only the outer structural markup changes.

```html
<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': isRail, 'sidebar-open': isMobileOpen }">

    <!-- ── Sidebar ── -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <span class="brand-icon">
          <!-- Replace with an inline SVG logo mark if desired -->
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="7" fill="#2563eb"/>
            <path d="M7 10h14M7 14h10M7 18h12" stroke="white" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="brand-name">FactoryOS</span>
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

    <!-- ── Mobile overlay ── -->
    <div class="sidebar-overlay" @click="isMobileOpen = false" />

    <!-- ── Main column ── -->
    <div class="app-main">

      <!-- Slim header -->
      <header class="app-header">
        <button class="hamburger" @click="isMobileOpen = !isMobileOpen" aria-label="Toggle menu">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
          </svg>
        </button>
        <h1 class="header-title">{{ currentPageTitle }}</h1>
        <div class="header-actions">
          <!-- slot for future per-page actions -->
        </div>
      </header>

      <!-- Global filter bar (sits directly below header) -->
      <FilterBar />

      <!-- Page content -->
      <main class="main-content">
        <RouterView />
      </main>
    </div>

    <!-- Modals (unchanged) -->
    <ProfileDetailsModal
      :is-open="showProfileDetails"
      @close="showProfileDetails = false"
    />
    <TasksModal
      :is-open="showTasks"
      :tasks="tasks"
      @close="showTasks = false"
      @add-task="addTask"
      @toggle-task="toggleTask"
      @delete-task="deleteTask"
    />
  </div>
</template>
```

In `<script>`, add these imports and setup additions:

```js
// Icon imports (add to existing import list)
import {
  LayoutDashboard, Package, ShoppingCart,
  DollarSign, TrendingUp, BarChart3
} from 'lucide-vue-next'

// Breakpoint composable (create in Step 5)
import { useBreakpoint } from '@/composables/useBreakpoint'

// Inside setup():
const { isRail, isMobile } = useBreakpoint()
const isMobileOpen = ref(false)

// Page title derived from route meta
const route = useRoute()
const currentPageTitle = computed(() => route.meta?.title ?? '')

// Close mobile drawer on route change
watch(() => route.path, () => { isMobileOpen.value = false })
```

Add `useRoute` and `useRouter` to the `vue-router` import if not already present. Add `computed` and `watch` to the `vue` import.

### Step 4 — Update main.js Routes with meta.title

In `client/src/main.js`, add `meta: { title: '...' }` to each route:

```js
const routes = [
  { path: '/',          component: Dashboard,  meta: { title: 'Overview'         } },
  { path: '/inventory', component: Inventory,  meta: { title: 'Inventory'        } },
  { path: '/orders',    component: Orders,     meta: { title: 'Orders'           } },
  { path: '/spending',  component: Spending,   meta: { title: 'Finance'          } },
  { path: '/demand',    component: Demand,     meta: { title: 'Demand Forecast'  } },
  { path: '/reports',   component: Reports,    meta: { title: 'Reports'          } },
]
```

### Step 5 — Create useBreakpoint Composable

Create `client/src/composables/useBreakpoint.js`:

```js
import { ref, onMounted, onUnmounted } from 'vue'

// Breakpoints: rail at < 1024px, mobile drawer at < 768px
export function useBreakpoint() {
  const isRail   = ref(false)
  const isMobile = ref(false)

  const railMQ   = window.matchMedia('(max-width: 1023px)')
  const mobileMQ = window.matchMedia('(max-width: 767px)')

  const update = () => {
    isRail.value   = railMQ.matches
    isMobile.value = mobileMQ.matches
  }

  onMounted(() => {
    update()
    railMQ.addEventListener('change', update)
    mobileMQ.addEventListener('change', update)
  })

  onUnmounted(() => {
    railMQ.removeEventListener('change', update)
    mobileMQ.removeEventListener('change', update)
  })

  return { isRail, isMobile }
}
```

### Step 6 — Write App.vue Shell CSS

Add these rules to `App.vue`'s global `<style>` block, replacing the existing `.app`, `.top-nav`, `.nav-container`, `.nav-tabs`, and `.logo` rules:

```css
/* ── Layout shell ── */
.app-shell {
  display: grid;
  grid-template-columns: var(--sidebar-width) 1fr;
  min-height: 100vh;
  transition: grid-template-columns 0.2s ease;
}

/* Icon-rail mode (tablet 768–1023px) */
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
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-4);
  min-height: var(--header-height);
  border-bottom: 1px solid var(--sidebar-border);
  overflow: hidden;
  white-space: nowrap;
}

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

.nav-icon {
  flex-shrink: 0;
}

.nav-label {
  opacity: 1;
  transition: opacity 0.15s ease;
}

/* Hide labels in rail mode */
.app-shell.sidebar-collapsed .nav-label,
.app-shell.sidebar-collapsed .brand-name {
  opacity: 0;
  pointer-events: none;
}

/* ── Sidebar footer ── */
.sidebar-footer {
  padding: var(--space-3) var(--space-2);
  border-top: 1px solid var(--sidebar-border);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* ── App header ── */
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

/* Hamburger — hidden on desktop, visible on mobile */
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
  min-width: 0; /* prevent grid blowout */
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

  /* Show labels always on mobile drawer */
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

/* ── Tablet rail (768–1023px) ── */
@media (min-width: 768px) and (max-width: 1023px) {
  .hamburger { display: none; }
}
```

### Step 7 — Update FilterBar.vue Sticky Offset

In `client/src/components/FilterBar.vue`, change the sticky `top` value in the scoped style:

```css
/* Before */
.filters-bar {
  top: 70px;
}

/* After */
.filters-bar {
  top: var(--header-height);
}
```

### Step 8 — Fix Dead PurchaseOrderModal Reference in Dashboard.vue

In `client/src/views/Dashboard.vue`, remove or comment out the `<PurchaseOrderModal ...>` markup in the template — the component file does not exist and is not imported. If a purchase-order modal is needed in future, it can be created as a proper component first.

### Step 9 — Remove Old Top-Nav CSS from App.vue

Delete the following rule sets from `App.vue`'s global `<style>` block (they are replaced by the new shell CSS):

- `.app` (the old flex-column wrapper)
- `.top-nav` and all children
- `.nav-container`
- `.nav-tabs` and `.nav-tabs a` and `.nav-tabs a.active` / `::after`
- `.logo` and `.subtitle`

Keep everything else (`.card`, `.badge`, `.stat-card`, `table`, `.loading`, `.error`, `.page-header`).

---

## Reference Data

### Route → Icon Mapping

| Route | Label key | Lucide component | Import name |
|-------|-----------|-----------------|-------------|
| `/` | `nav.overview` | `<LayoutDashboard>` | `LayoutDashboard` |
| `/inventory` | `nav.inventory` | `<Package>` | `Package` |
| `/orders` | `nav.orders` | `<ShoppingCart>` | `ShoppingCart` |
| `/spending` | `nav.finance` | `<DollarSign>` | `DollarSign` |
| `/demand` | `nav.demandForecast` | `<TrendingUp>` | `TrendingUp` |
| `/reports` | (hardcoded "Reports") | `<BarChart3>` | `BarChart3` |

### Breakpoint Table

| Viewport | Sidebar state | Grid columns |
|----------|--------------|--------------|
| >= 1024px | Full (240px, labels visible) | `240px 1fr` |
| 768–1023px | Rail (64px, icons only) | `64px 1fr` |
| < 768px | Hidden (slide-out drawer) | `1fr` |

### Design Token Quick Reference

| Token | Default value | Used for |
|-------|--------------|---------|
| `--sidebar-width` | `240px` | Sidebar and grid column |
| `--sidebar-rail-width` | `64px` | Collapsed sidebar + grid |
| `--header-height` | `56px` | App header + FilterBar sticky offset |
| `--color-bg` | `#f8fafc` | Page background |
| `--color-surface` | `#ffffff` | Card / header backgrounds |
| `--color-accent` | `#2563eb` | Primary blue |
| `--color-border` | `#e2e8f0` | Dividers, card edges |

---

## Best Practices

**Do:**
- Keep `useFilters.js` completely untouched — this redesign changes only layout, not data flow.
- Use Vue Router's built-in `active-class` / `exact-active-class` props on `<RouterLink>` instead of manual `:class="{ active: $route.path === ... }"` checks.
- Define `--header-height` as a token and reference it in both `.app-header` and `FilterBar.vue` — the single source of truth prevents the sticky bar from misaligning.
- Use `grid-template-columns` on `.app-shell` to drive the layout; avoid `margin-left` hacks on `.app-main`.

**Don't:**
- Don't refactor per-view scoped styles to use tokens in this pass — that is a follow-up task.
- Don't replace inline SVGs inside modals with Lucide; modal close buttons are unrelated to nav and changing them risks introducing regressions.
- Don't introduce Pinia or Vuex for sidebar open/close state — a local `ref` in `App.vue` is sufficient.
- Don't add `position: fixed` to `.app-main` — the sidebar is fixed, the main column scrolls naturally.
- Don't remove `overflow: hidden` from `.sidebar` — it prevents labels from overflowing during the width transition in rail mode.

---

## Verification

After applying the redesign:

1. Install dependencies:
   ```bash
   cd client && npm install
   ```

2. Start both servers:
   ```bash
   cd server && python3 main.py &
   cd client && npm run dev &
   ```

3. Open `http://localhost:3000` and check visually:
   - Dark sidebar visible on the left, 240px wide, with 6 nav items each showing a Lucide icon + text label.
   - Active route is highlighted with a blue tint.
   - Slim white app-header (56px) above the main content column; page title renders from `route.meta.title`.
   - FilterBar appears directly below the app-header, sticky at `top: 56px` (var `--header-height`), not overlapping anything.
   - All 6 routes render without blank pages or Vue console warnings.
   - Clicking a nav item navigates correctly; KPI cards, tables, and modals still work on Dashboard and Inventory.

4. Resize the browser viewport:
   - At 1023px: sidebar collapses to the 64px icon rail; labels disappear; icons remain; active item still highlighted.
   - At 767px: sidebar slides off-screen; a hamburger icon appears in the app-header; clicking it opens the full-width drawer; the overlay closes it on tap.

5. Check browser console:
   - No Vue warning about unknown component `PurchaseOrderModal` (confirms Step 8 cleanup).
   - No missing icon component errors (confirms Lucide imports).

6. Spot-check token usage: open DevTools → Elements and confirm that key rules in `App.vue`'s global stylesheet reference `var(--color-*)` and `var(--space-*)` rather than raw hex where you updated them.

**If the sticky FilterBar overlaps content:** Check that `FilterBar.vue` uses `top: var(--header-height)` (not `top: 70px`) and that `--header-height` matches the rendered height of `.app-header`.

**If the root `/` route nav item stays highlighted on all routes:** Use `exact-active-class="nav-item--active"` (not `active-class`) on the Dashboard `<RouterLink to="/">` entry — Vue Router 4's `active-class` matches any route whose path starts with `/`.

**If the grid layout breaks on tablet:** Verify `.app-shell.sidebar-collapsed` is applied (check `isRail` reactive value in Vue DevTools) and that `grid-template-columns` is transitioning correctly.

---

## Out of Scope

The following are explicitly **not** part of this skill:

- Refactoring per-view `<style scoped>` blocks to use CSS tokens.
- Replacing modal-close inline SVGs with Lucide equivalents.
- Adding new routes, views, or data-fetching logic.
- Backend changes of any kind.
- Internationalising new sidebar text (use existing `t('nav.*')` keys for nav labels; "Reports" is already hardcoded in English in the current app).
- Full mobile-first overhaul of the per-view layouts (grids, table widths, etc.).
