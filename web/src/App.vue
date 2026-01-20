<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { signOut, user } from './session'

const route = useRoute()
const router = useRouter()

const isAuthed = computed(() => !!user.value)

async function onSignOut() {
  await signOut()
  if (route.name !== 'login') {
    await router.push({ name: 'login' })
  }
}
</script>

<template>
  <div class="app">
    <header class="topbar">
      <div class="brand">图书馆管理系统</div>
      <nav class="nav">
        <RouterLink to="/books">书籍</RouterLink>
        <RouterLink to="/loans">借阅</RouterLink>
      </nav>
      <div class="actions">
        <RouterLink v-if="!isAuthed" to="/login">登录</RouterLink>
        <button v-else type="button" class="linkBtn" @click="onSignOut">退出</button>
      </div>
    </header>

    <main class="container">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  background: #0b1220;
  color: #e8eefc;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.02);
  position: sticky;
  top: 0;
}

.brand {
  font-weight: 700;
}

.nav {
  display: flex;
  gap: 12px;
}

.actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

a {
  color: #e8eefc;
  text-decoration: none;
  padding: 6px 8px;
  border-radius: 8px;
}

a.router-link-active {
  background: rgba(255, 255, 255, 0.08);
}

.linkBtn {
  background: transparent;
  border: 0;
  color: #e8eefc;
  padding: 6px 8px;
  border-radius: 8px;
  cursor: pointer;
}

.linkBtn:hover {
  background: rgba(255, 255, 255, 0.08);
}

.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 18px;
}
</style>
