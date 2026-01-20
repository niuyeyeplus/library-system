<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { createBook } from '../lib/api'
import { getErrorMessage } from '../lib/errors'

const router = useRouter()

const title = ref('')
const author = ref('')
const isbn = ref('')
const category = ref('')
const publisher = ref('')
const description = ref('')
const totalCopies = ref<number>(1)

const loading = ref(false)
const errorText = ref<string | null>(null)

function toNullable(v: string) {
  const t = v.trim()
  return t === '' ? null : t
}

async function onSubmit() {
  errorText.value = null
  loading.value = true
  try {
    const t = title.value.trim()
    if (!t) throw new Error('请填写书名')
    if (!Number.isInteger(totalCopies.value) || totalCopies.value < 0) throw new Error('总册数需为非负整数')

    await createBook({
      title: t,
      total_copies: totalCopies.value,
      author: toNullable(author.value),
      isbn: toNullable(isbn.value),
      category: toNullable(category.value),
      publisher: toNullable(publisher.value),
      description: toNullable(description.value),
    })

    await router.push({ name: 'books' })
  } catch (e) {
    errorText.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page">
    <h1>新书登记</h1>

    <form class="card" @submit.prevent="onSubmit">
      <div class="grid">
        <label class="field">
          <div class="label">书名 *</div>
          <input v-model="title" required />
        </label>

        <label class="field">
          <div class="label">作者</div>
          <input v-model="author" />
        </label>

        <label class="field">
          <div class="label">ISBN</div>
          <input v-model="isbn" />
        </label>

        <label class="field">
          <div class="label">分类</div>
          <input v-model="category" />
        </label>

        <label class="field">
          <div class="label">出版社</div>
          <input v-model="publisher" />
        </label>

        <label class="field">
          <div class="label">总册数 *</div>
          <input v-model.number="totalCopies" type="number" min="0" step="1" required />
        </label>
      </div>

      <label class="field">
        <div class="label">简介</div>
        <textarea v-model="description" rows="4" />
      </label>

      <div v-if="errorText" class="error">{{ errorText }}</div>

      <div class="actions">
        <button class="primary" type="submit" :disabled="loading">
          {{ loading ? '提交中…' : '提交' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: 14px;
}

h1 {
  margin: 0;
  font-size: 22px;
}

.card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 14px;
  display: grid;
  gap: 12px;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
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

input,
textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.22);
  color: #e8eefc;
}

textarea {
  resize: vertical;
}

.error {
  color: #ffb4b4;
  background: rgba(255, 0, 0, 0.08);
  border: 1px solid rgba(255, 0, 0, 0.18);
  padding: 10px 12px;
  border-radius: 10px;
}

.actions {
  display: flex;
  justify-content: flex-end;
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

@media (max-width: 760px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>

