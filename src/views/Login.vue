<template>
  <div class="page">
    <div class="card">
      <div class="left">
        <h1 class="brand">产品名</h1>
        <p class="lead">欢迎回来，请使用你的账号登录以继续使用产品。</p>
        <!-- 可放置插图或宣传文案 -->
        <div class="hero" aria-hidden="true">🎯</div>
      </div>

      <div class="right">
        <h2>登录</h2>
        <form @submit.prevent="onSubmit" class="form">
          <label class="field">
            <span>邮箱 / 用户名</span>
            <input v-model="email" type="text" autocomplete="username" />
          </label>

          <label class="field">
            <span>密码</span>
            <input v-model="password" type="password" autocomplete="current-password" />
          </label>

          <div class="row">
            <label class="checkbox">
              <input type="checkbox" v-model="remember" />
              <span>记住我</span>
            </label>

            <router-link class="forgot" to="/forgot">忘记密码?</router-link>
          </div>

          <div class="actions">
            <button type="submit" :disabled="loading">
              <span v-if="loading">登录中…</span>
              <span v-else @click="onSubmit">登录</span>
            </button>

            <router-link class="register" to="/register">创建账号</router-link>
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
import { loginApi } from '../api'
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';


const router = useRouter();
const email = ref('test2@example.com')
const password = ref('12345678')
const remember = ref(true)
const loading = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)
const auth = useAuthStore()

function validate() {
  if (!email.value) { error.value = '请输入邮箱或用户名'; return false }
  if (!password.value) { error.value = '请输入密码'; return false }
  error.value = null
  return true
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  error.value = null
  success.value = null
  try {
    loginApi({ email: email.value, password: password.value }).then((res) => {
      console.log("登录成功:", res);
      if (res.code === 200 && res.data) {
        // 持久化 token（根据 remember 决定是否长期保存）
        auth.setToken(res.data.access_token, remember.value);
      }
      success.value = '登录成功，即将跳转…'
      router.push('/')
    })
  } catch (e: any) {
    error.value = e.message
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

/* 宽屏卡片，两栏布局 */
.card {
  display: flex;
  width: 100%;
  max-width: 1000px;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 12px 40px rgba(16,24,40,0.08);
}

/* 左侧介绍区 */
.left {
  flex: 1.1;
  padding: 3rem;
  background: linear-gradient(180deg,#eef2ff,#f8fafc);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1rem;
}
.brand {
  margin: 0;
  font-size: 1.6rem;
  color: #111827;
}
.lead {
  margin: 0;
  color: #374151;
}
.hero {
  font-size: 3rem;
  margin-top: 1rem;
}

/* 右侧表单区 */
.right {
  flex: 0.9;
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.right h2 {
  margin: 0 0 1rem 0;
  font-size: 1.25rem;
  color: #111827;
}

.form { width: 100%; }
.field { display:block; margin-bottom: 1rem }
.field span { display:block; font-size: 0.9rem; margin-bottom: 0.4rem; color:#374151 }
input[type="text"], input[type="password"] {
  width:100%;
  padding:0.7rem 0.85rem;
  border:1px solid #e6e9ef;
  border-radius:8px;
  font-size:1rem;
  background: white;
}

/* 行内布局 */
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

/* 状态提示 */
.error { color:#ef4444; margin-top:0.75rem; text-align:left }
.success { color:#16a34a; margin-top:0.75rem; text-align:left }

/* 响应式：小屏时堆叠 */
@media (max-width: 820px) {
  .card { flex-direction: column; max-width: 560px; }
  .left { display: none; }
  .right { padding: 2rem; }
}
</style>