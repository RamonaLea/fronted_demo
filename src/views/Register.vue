<template>
  <div class="page">
    <div class="card">
      <div class="left">
        <h1 class="brand">产品名</h1>
        <p class="lead">创建一个新账号，立即开始使用产品。</p>
        <div class="hero" aria-hidden="true">🚀</div>
      </div>

      <div class="right">
        <h2>注册</h2>
        <form @submit.prevent="onSubmit" class="form" novalidate>
          <label class="field">
            <span>用户名（可选）</span>
            <input v-model="username" type="text" autocomplete="username" />
          </label>

          <label class="field">
            <span>邮箱</span>
            <input v-model="email" type="email" autocomplete="email" />
          </label>

          <label class="field">
            <span>密码（至少 8 位）</span>
            <input v-model="password" type="password" autocomplete="new-password" />
          </label>

          <label class="field">
            <span>确认密码</span>
            <input v-model="confirm" type="password" autocomplete="new-password" />
          </label>

          <div class="row">
            <label class="checkbox">
              <input type="checkbox" v-model="agree" />
              <span>我已阅读并同意 服务条款</span>
            </label>
            <router-link class="forgot" to="/login">已有账号？登录</router-link>
          </div>

          <div class="actions">
            <button type="submit" :disabled="loading">
              <span v-if="loading">提交中…</span>
              <span v-else>创建账号</span>
            </button>
            <router-link class="register" to="/login">返回登录</router-link>
          </div>

          <p class="error" v-if="error">{{ error }}</p>
          <p class="success" v-if="success">{{ success }}</p>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref('')
const email = ref('')
const password = ref('')
const confirm = ref('')
const agree = ref(false)
const loading = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)

const API_BASE = import.meta.env.VITE_API_BASE ?? '/api'

function validateEmail(e: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
}

function validate() {
  if (!email.value) { error.value = '请输入邮箱'; return false }
  if (!validateEmail(email.value)) { error.value = '请输入合法的邮箱地址'; return false }
  if (!password.value) { error.value = '请输入密码'; return false }
  if (password.value.length < 8) { error.value = '密码至少 8 位'; return false }
  if (password.value !== confirm.value) { error.value = '两次输入的密码不一致'; return false }
  if (!agree.value) { error.value = '请同意服务条款'; return false }
  error.value = null
  return true
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  error.value = null
  success.value = null
  try {
    const payload = {
      username: username.value || undefined,
      email: email.value,
      password: password.value,
    }
    const res = await fetch(`${API_BASE}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'include',
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(body.message || `请求失败: ${res.status}`)
    }
    success.value = '注册成功，正在跳转到登录页…'
    setTimeout(() => router.push('/login'), 800)
  } catch (e: any) {
    error.value = e.message || '网络错误'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  background: linear-gradient(180deg,#f6f8ff,#ffffff);
}
.card {
  display: flex;
  width: 100%;
  max-width: 1000px;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 12px 40px rgba(16,24,40,0.08);
}
.left {
  flex: 1.1;
  padding: 3rem;
  background: linear-gradient(180deg,#eef2ff,#f8fafc);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1rem;
}
.brand { margin: 0; font-size: 1.6rem; color: #111827; }
.lead { margin: 0; color: #374151; }
.hero { font-size: 3rem; margin-top: 1rem; }

.right {
  flex: 0.9;
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.right h2 { margin: 0 0 1rem 0; font-size: 1.25rem; color: #111827; }

.form { width: 100%; }
.field { display:block; margin-bottom: 1rem }
.field span { display:block; font-size: 0.9rem; margin-bottom: 0.4rem; color:#374151 }
input[type="text"], input[type="email"], input[type="password"] {
  width:100%;
  padding:0.7rem 0.85rem;
  border:1px solid #e6e9ef;
  border-radius:8px;
  font-size:1rem;
  background: white;
}

.row {
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-top:0.25rem;
}
.checkbox { display:flex; align-items:center; gap:0.5rem; color:#6b7280; font-size:0.9rem }
.forgot { color:#4f46e5; text-decoration:none; font-size:0.9rem }

.actions {
  display:flex;
  align-items:center;
  gap:0.75rem;
  margin-top:1rem;
}
button {
  background:#4f46e5; color:white; border:none; padding:0.6rem 1.2rem; border-radius:8px;
  cursor:pointer; font-weight:600;
}
button:disabled { opacity:0.6; cursor:not-allowed }
.register {
  display:inline-flex;
  align-items:center;
  justify-content:center;
  padding:0.6rem 1rem;
  border-radius:8px;
  text-decoration:none;
  color:#4f46e5;
  border:1px solid #e6e9ef;
  background:transparent;
}

.error { color:#ef4444; margin-top:0.75rem; text-align:left }
.success { color:#16a34a; margin-top:0.75rem; text-align:left }

@media (max-width: 820px) {
  .card { flex-direction: column; max-width: 560px; }
  .left { display: none; }
  .right { padding: 2rem; }
}
</style>