<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getErrorMessage } from '../lib/errors'
import { supabaseEnvError } from '../lib/supabase'
import { ready, signInWithPassword, user } from '../session'

const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorText = ref<string | null>(null)

const redirectTo = computed(() => (typeof route.query.redirect === 'string' ? route.query.redirect : '/books'))

watchEffect(async () => {
  if (!ready.value) return
  if (!user.value) return
  await router.replace(redirectTo.value)
})

async function onSubmit() {
  errorText.value = null
  loading.value = true
  try {
    if (supabaseEnvError) throw new Error(supabaseEnvError)
    const { error } = await signInWithPassword(email.value.trim(), password.value)
    if (error) throw error
  } catch (e) {
    errorText.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="wrap">
    <h1 class="title">登录</h1>
    <p class="hint">需要登录后才能读写数据（RLS 已启用）。</p>

    <form class="card" @submit.prevent="onSubmit">
      <div v-if="supabaseEnvError" class="error">{{ supabaseEnvError }}</div>
      <label class="field">
        <div class="label">邮箱</div>
        <input v-model="email" type="email" autocomplete="email" required />
      </label>

      <label class="field">
        <div class="label">密码</div>
        <input v-model="password" type="password" autocomplete="current-password" required />
      </label>

      <div v-if="errorText" class="error">{{ errorText }}</div>

      <button class="primary" type="submit" :disabled="loading || !!supabaseEnvError">
        {{ loading ? '登录中…' : '登录' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.wrap {
  max-width: 460px;
  margin: 30px auto;
}

.title {
  margin: 0 0 8px;
}

.hint {
  margin: 0 0 14px;
  opacity: 0.85;
}

.card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 14px;
  display: grid;
  gap: 10px;
}

.field {
  display: grid;
  gap: 6px;
}

.label {
  font-size: 13px;
  opacity: 0.85;
}

input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.22);
  color: #e8eefc;
}

.error {
  color: #ffb4b4;
  background: rgba(255, 0, 0, 0.08);
  border: 1px solid rgba(255, 0, 0, 0.18);
  padding: 10px 12px;
  border-radius: 10px;
}

.primary {
  padding: 10px 12px;
  border-radius: 10px;
  border: 0;
  background: #4f73ff;
  color: white;
  cursor: pointer;
}

.primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
