<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { listActiveLoans, returnLoan } from '../lib/api'
import { getErrorMessage } from '../lib/errors'

type LoanRow = Awaited<ReturnType<typeof listActiveLoans>>[number]

const loading = ref(false)
const actingId = ref<string | null>(null)
const errorText = ref<string | null>(null)
const successText = ref<string | null>(null)
const rows = ref<LoanRow[]>([])

async function load() {
  loading.value = true
  errorText.value = null
  successText.value = null
  try {
    rows.value = await listActiveLoans()
  } catch (e) {
    errorText.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}

async function onReturn(id: string) {
  actingId.value = id
  errorText.value = null
  successText.value = null
  try {
    await returnLoan(id)
    await load()
    successText.value = '归还成功'
  } catch (e) {
    errorText.value = getErrorMessage(e)
  } finally {
    actingId.value = null
  }
}

onMounted(load)
</script>

<template>
  <div class="page">
    <div class="header">
      <h1>当前借出</h1>
      <button class="btn" type="button" :disabled="loading" @click="load">刷新</button>
    </div>

    <div v-if="errorText" class="error">{{ errorText }}</div>
    <div v-if="successText" class="success">{{ successText }}</div>

    <div v-if="loading" class="muted">加载中…</div>
    <div v-else-if="rows.length === 0" class="muted">暂无当前借出记录</div>

    <div v-else class="tableWrap">
      <table class="table">
        <thead>
          <tr>
            <th>书名</th>
            <th>借阅人</th>
            <th>借出时间</th>
            <th>备注</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id">
            <td>{{ r.books?.[0]?.title ?? r.book_id }}</td>
            <td>{{ r.borrower }}</td>
            <td class="mono">{{ new Date(r.borrowed_at).toLocaleString() }}</td>
            <td>{{ r.note ?? '-' }}</td>
            <td class="right">
              <button class="btn primary" type="button" :disabled="actingId === r.id" @click="onReturn(r.id)">
                {{ actingId === r.id ? '归还中…' : '归还' }}
              </button>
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

.right {
  text-align: right;
}

.mono {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
