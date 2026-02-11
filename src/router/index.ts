import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { getUserRoutesApi } from '../api'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { guest: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { guest: true },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()
  const token = auth.token || localStorage.getItem('token')

  if (token) {
    if (to.name === 'Login') {
      next({ name: 'Home' })
    } else {
      // 检查是否已经加载过动态路由
      if (!auth.isRoutesLoaded) {
        try {
          // 1. 从后端获取路由表 (示例接口)
          const result = await getUserRoutesApi()
          const menuData = result.data // 假设后端返回 { data: [...] }
          
          // 2. 递归生成路由并 addRoute
          generateDynamicRoutes(menuData)
          
          // 3. 标记已加载
          auth.isRoutesLoaded = true
          
          // 4. 重要：使用 next({ ...to, replace: true }) 
          // 确保路由表更新后再重新进入当前路由，否则可能会白屏或 404
          next({ ...to, replace: true })
        } catch (error) {
          auth.logout() // 加载失败则强制退出
          next({ name: 'Login' })
        }
      } else {
        next() // 已经加载过路由，直接放行
      }
    }
  } else {
    // 未登录
    if (to.meta.requiresAuth) {
      next({ name: 'Login' })
    } else {
      next()
    }
  }
})


// router.beforeEach((to, from, next) => {
//   const auth = useAuthStore()
//   const hasToken = !!(auth.token || localStorage.getItem('token'))

//   const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
//   const isGuestOnly = to.matched.some(record => record.meta.guest)

//   if (requiresAuth && !hasToken) {
//     // 未登录且访问需授权页面 -> 去登录页
//     next({ name: 'Login' })
//   } else if (isGuestOnly && hasToken) {
//     // 已登录且访问访客页面（如登录页） -> 去首页
//     next('/') 
//   } else {
//     // 正常放行
//     next()
//   }
// })

// router.beforeEach((to, from, next) => {
//   const auth = useAuthStore()
//   const hasToken = !!(auth.token || localStorage.getItem('token'))
//   const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
//   const isGuestOnly = to.matched.some(record => record.meta.guest)
//   if (requiresAuth && !hasToken) {
//     // 未登录且访问需授权页面 -> 去登录页
//     next({ name: 'Login' })
//   } else if (isGuestOnly && hasToken) {
//     // 已登录且访问访客页面（如登录页） -> 去首页
//     next('/') 
//   } else {
//     // 正常放行
//     next()
//   }
// })
import type { RouteRecordRaw } from 'vue-router'

// 假设这是 Vite 的组件导入方式
const modules = import.meta.glob('../views/**/*.vue')

function generateDynamicRoutes(menuData: any[]) {
  menuData.forEach(item => {
    // 关键点：显式标注类型为 RouteRecordRaw
    const route: RouteRecordRaw = {
      path: item.path,
      name: item.name,
      // 这里的类型转换是为了适配 Vite 的 glob 导入
      component: modules[`../views/${item.componentPath}.vue`] as () => Promise<any>,
      meta: { 
        title: item.title 
      }
    }
    
    router.addRoute('MainLayout', route) 
  })

  // 404 路由也需要标注类型
  const notFoundRoute: RouteRecordRaw = {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/404.vue')
  }
  router.addRoute(notFoundRoute)
}

export default router