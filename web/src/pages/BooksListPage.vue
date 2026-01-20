<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { listInventory } from '../lib/api'
import { getErrorMessage } from '../lib/errors'
import type { BookInventory } from '../lib/types'

const q = ref('')
const loading = ref(false)
const errorText = ref<string | null>(null)
const items = ref<BookInventory[]>([])

const hasItems = computed(() => items.value.length > 0)

async function load() {
  errorText.value = null
  loading.value = true
  try {
    items.value = await listInventory({ q: q.value })
  } catch (e) {
    errorText.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="page">
    <div class="header">
      <h1>书籍</h1>
      <RouterLink class="primary" to="/books/new">新书登记</RouterLink>
    </div>

    <div class="toolbar">
      <input v-model="q" placeholder="搜索：书名 / 作者 / ISBN" @keyup.enter="load" />
      <button type="button" class="btn" :disabled="loading" @click="load">
        {{ loading ? '查询中…' : '查询' }}
      </button>
    </div>

    <div v-if="errorText" class="error">{{ errorText }}</div>

    <div v-if="loading" class="muted">加载中…</div>
    <div v-else-if="!hasItems" class="muted">暂无数据</div>

    <div v-else class="tableWrap">
      <table class="table">
        <thead>
          <tr>
            <th>书名</th>
            <th>作者</th>
            <th>分类</th>
            <th class="num">总册数</th>
            <th class="num">已借出</th>
            <th class="num">可借</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in items" :key="b.book_id">
            <td>
              <RouterLink class="link" :to="`/books/${b.book_id}`">{{ b.title }}</RouterLink>
              <div v-if="b.isbn" class="sub">ISBN：{{ b.isbn }}</div>
            </td>
            <td>{{ b.author ?? '-' }}</td>
            <td>{{ b.category ?? '-' }}</td>
            <td class="num">{{ b.total_copies }}</td>
            <td class="num">{{ b.borrowed_count }}</td>
            <td class="num">{{ b.available_copies }}</td>
            <td>
              <span v-if="b.available_copies > 0" class="tag ok">可借</span>
              <span v-else class="tag warn">无库存</span>
            </td>
          </tr>
        </tbody>
      </table>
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
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

h1 {
  margin: 0;
  font-size: 22px;
}

.toolbar {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
}

input {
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

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.primary {
  background: #4f73ff;
  color: white;
  padding: 10px 12px;
  border-radius: 10px;
  text-decoration: none;
}

.error {
  color: #ffb4b4;
  background: rgba(255, 0, 0, 0.08);
  border: 1px solid rgba(255, 0, 0, 0.18);
  padding: 10px 12px;
  border-radius: 10px;
}

.muted {
  opacity: 0.85;
}

.tableWrap {
  overflow: auto;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
}

.table {
  width: 100%;
  border-collapse: collapse;
  min-width: 860px;
}

th,
td {
  text-align: left;
  padding: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  vertical-align: top;
}

th {
  font-size: 13px;
  opacity: 0.9;
  background: rgba(255, 255, 255, 0.03);
}

.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.link {
  color: #e8eefc;
  text-decoration: none;
}

.sub {
  margin-top: 4px;
  font-size: 12px;
  opacity: 0.8;
}

.tag {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.ok {
  background: rgba(0, 255, 140, 0.08);
}

.warn {
  background: rgba(255, 170, 0, 0.1);
}
</style>

