import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<any>(null)
  const isRoutesLoaded = ref(false) // 关键：记录动态路由是否已挂载
  
  const isAuthenticated = computed(() => {
    // 双重检查：如果 token 为空，尝试再去拿一次本地存储（防止初始化不同步）
    if (!token.value) {
      token.value = localStorage.getItem('token')
    }
    return !!token.value
  })

  function setToken(t: string | null, persist: boolean = true) {
    token.value = t
    if (t && persist) localStorage.setItem('token', t)
    else if (!persist) sessionStorage.setItem('token', t!)
    else {
      isRoutesLoaded.value = false // 重要：清除动态路由加载状态
      localStorage.removeItem('token')
    }
  }

  function setUser(u: any) {
    user.value = u
  }

  function logout() {
    setToken(null)
    setUser(null)
  }

  return { token, user, isAuthenticated, isRoutesLoaded , setToken, setUser, logout }
})