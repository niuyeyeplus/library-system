import { ref } from 'vue'
import type { Session, User } from '@supabase/supabase-js'
import { supabase, supabaseConfigured } from './lib/supabase'

export const ready = ref(false)
export const session = ref<Session | null>(null)
export const user = ref<User | null>(null)

let initStarted = false

export function initSession() {
  if (initStarted) return
  initStarted = true

  if (!supabaseConfigured) {
    ready.value = true
    return
  }

  supabase.auth.getSession().then(({ data }) => {
    session.value = data.session
    user.value = data.session?.user ?? null
    ready.value = true
  })

  supabase.auth.onAuthStateChange((_event, nextSession) => {
    session.value = nextSession
    user.value = nextSession?.user ?? null
    ready.value = true
  })
}

export async function ensureSessionReady() {
  if (ready.value) return

  await new Promise<void>((resolve) => {
    const stop = setInterval(() => {
      if (!ready.value) return
      clearInterval(stop)
      resolve()
    }, 20)
  })
}

export async function signInWithPassword(email: string, password: string) {
  if (!supabaseConfigured) throw new Error('请先配置 Supabase 环境变量')
  return supabase.auth.signInWithPassword({ email, password })
}

export async function signOut() {
  if (!supabaseConfigured) return
  return supabase.auth.signOut()
}
