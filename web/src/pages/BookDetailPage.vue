<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { borrowBook, getInventory, updateBook } from '../lib/api'
import { getErrorMessage } from '../lib/errors'
import type { BookInventory } from '../lib/types'

const route = useRoute()
const bookId = computed(() => String(route.params.id))

const loading = ref(false)
const saving = ref(false)
const borrowing = ref(false)
const errorText = ref<string | null>(null)
const book = ref<BookInventory | null>(null)

const editTotal = ref<number>(0)

const borrower = ref('')
const note = ref('')
const successText = ref<string | null>(null)

async function load() {
  errorText.value = null
  successText.value = null
  loading.value = true
  try {
    const data = await getInventory(bookId.value)
    book.value = data
    editTotal.value = data.total_copies
  } catch (e) {
    errorText.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}

async function onSaveTotal() {
  if (!book.value) return
  errorText.value = null
  successText.value = null
  saving.value = true
  try {
    if (!Number.isInteger(editTotal.value) || editTotal.value < 0) throw new Error('总册数需为非负整数')
    await updateBook(book.value.book_id, { total_copies: editTotal.value })
    await load()
    successText.value = '已保存'
  } catch (e) {
    errorText.value = getErrorMessage(e)
  } finally {
    saving.value = false
  }
}

async function onBorrow() {
  if (!book.value) return
  errorText.value = null
  successText.value = null
  borrowing.value = true
  try {
    await borrowBook({ bookId: book.value.book_id, borrower: borrower.value.trim(), note: note.value.trim() || undefined })
    borrower.value = ''
    note.value = ''
    await load()
    successText.value = '借书成功'
  } catch (e) {
    errorText.value = getErrorMessage(e)
  } finally {
    borrowing.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="page">
    <div class="header">
      <div>
        <h1>{{ book?.title ?? '书籍详情' }}</h1>
        <div v-if="book?.isbn" class="sub">ISBN：{{ book.isbn }}</div>
      </div>
      <button class="btn" type="button" :disabled="loading" @click="load">刷新</button>
    </div>

    <div v-if="errorText" class="error">{{ errorText }}</div>
    <div v-if="successText" class="success">{{ successText }}</div>

    <div v-if="loading" class="muted">加载中…</div>

    <div v-else-if="book" class="grid">
      <section class="card">
        <h2>基本信息</h2>
        <div class="kv">
          <div class="k">作者</div>
          <div class="v">{{ book.author ?? '-' }}</div>
          <div class="k">分类</div>
          <div class="v">{{ book.category ?? '-' }}</div>
          <div class="k">出版社</div>
          <div class="v">{{ book.publisher ?? '-' }}</div>
        </div>
        <div v-if="book.description" class="desc">{{ book.description }}</div>
      </section>

      <section class="card">
        <h2>库存</h2>
        <div class="kv">
          <div class="k">总册数</div>
          <div class="v">{{ book.total_copies }}</div>
          <div class="k">已借出</div>
          <div class="v">{{ book.borrowed_count }}</div>
          <div class="k">可借</div>
          <div class="v">{{ book.available_copies }}</div>
        </div>

        <div class="row">
          <input v-model.number="editTotal" type="number" min="0" step="1" />
          <button class="btn primary" type="button" :disabled="saving" @click="onSaveTotal">
            {{ saving ? '保存中…' : '保存总册数' }}
          </button>
        </div>
      </section>

      <section class="card">
        <h2>借书</h2>
        <div class="muted">剩余可借：{{ book.available_copies }}</div>
        <div class="form">
          <label class="field">
            <div class="label">借阅人 *</div>
            <input v-model="borrower" :disabled="book.available_copies <= 0" required />
          </label>
          <label class="field">
            <div class="label">备注</div>
            <input v-model="note" :disabled="book.available_copies <= 0" />
          </label>
          <button class="btn primary" type="button" :disabled="borrowing || book.available_copies <= 0" @click="onBorrow">
            {{ borrowing ? '提交中…' : book.available_copies <= 0 ? '库存不足' : '借出' }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: 14px;
}

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

h1 {
  margin: 0;
  font-size: 22px;
}

.sub {
  margin-top: 6px;
  opacity: 0.85;
  font-size: 13px;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 14px;
  display: grid;
  gap: 10px;
}

h2 {
  margin: 0;
  font-size: 16px;
}

.kv {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 8px 10px;
}

.k {
  opacity: 0.8;
}

.desc {
  margin-top: 6px;
  opacity: 0.9;
  line-height: 1.6;
}

.row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
  align-items: center;
}

.form {
  display: grid;
  gap: 10px;
  margin-top: 8px;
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

.btn {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: #e8eefc;
  cursor: pointer;
}

.primary {
  background: #4f73ff;
  border: 0;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #ffb4b4;
  background: rgba(255, 0, 0, 0.08);
  border: 1px solid rgba(255, 0, 0, 0.18);
  padding: 10px 12px;
  border-radius: 10px;
}

.success {
  color: #b6ffcf;
  background: rgba(0, 255, 140, 0.08);
  border: 1px solid rgba(0, 255, 140, 0.16);
  padding: 10px 12px;
  border-radius: 10px;
}

.muted {
  opacity: 0.85;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>

