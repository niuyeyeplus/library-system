import { createRouter, createWebHistory } from 'vue-router'
import BooksListPage from '../pages/BooksListPage.vue'
import BookNewPage from '../pages/BookNewPage.vue'
import BookDetailPage from '../pages/BookDetailPage.vue'
import LoansPage from '../pages/LoansPage.vue'
import LoginPage from '../pages/LoginPage.vue'
import { ensureSessionReady, user } from '../session'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/books' },
    { path: '/login', name: 'login', component: LoginPage },
    {
      path: '/books',
      name: 'books',
      component: BooksListPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/books/new',
      name: 'book-new',
      component: BookNewPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/books/:id',
      name: 'book-detail',
      component: BookDetailPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/loans',
      name: 'loans',
      component: LoansPage,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach(async (to) => {
  await ensureSessionReady()

  if (to.meta.requiresAuth && !user.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
})

