<template>
  <Suspense>
    <div style="padding:2rem;">
      <h1>欢迎</h1>
      <p>这是主页，登录后可以在这里显示用户信息。</p>
    </div>
  </Suspense>
  
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { getUserRoutesApi } from '../api';
import router from '../router';
onMounted(() => {
  getRouters();
})

const getRouters = () => {
  getUserRoutesApi().then(res => {
    console.log('用户路由信息:', res);
  }).catch(err => {
    console.error('获取路由信息失败:', err);
    localStorage.removeItem('token');
    router.push('/login');
  });
};
</script>