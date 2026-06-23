import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Dashboard from './views/Dashboard.vue'
import Inventory from './views/Inventory.vue'
import Orders from './views/Orders.vue'
import Demand from './views/Demand.vue'
import Spending from './views/Spending.vue'
import Reports from './views/Reports.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/',          component: Dashboard, meta: { title: 'Overview'        } },
    { path: '/inventory', component: Inventory, meta: { title: 'Inventory'       } },
    { path: '/orders',    component: Orders,    meta: { title: 'Orders'          } },
    { path: '/demand',    component: Demand,    meta: { title: 'Demand Forecast' } },
    { path: '/spending',  component: Spending,  meta: { title: 'Finance'         } },
    { path: '/reports',   component: Reports,   meta: { title: 'Reports'         } }
  ]
})

const app = createApp(App)
app.use(router)
app.mount('#app')
