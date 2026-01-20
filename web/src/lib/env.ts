export type SupabaseEnvName = 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY'

export function readEnv(name: SupabaseEnvName) {
  const value = import.meta.env[name]
  if (typeof value !== 'string') return ''
  return value.trim()
}

export function getSupabaseConfig() {
  const url = readEnv('VITE_SUPABASE_URL')
  const anonKey = readEnv('VITE_SUPABASE_ANON_KEY')

  const missing: SupabaseEnvName[] = []
  if (!url) missing.push('VITE_SUPABASE_URL')
  if (!anonKey) missing.push('VITE_SUPABASE_ANON_KEY')

  return {
    url,
    anonKey,
    error: missing.length ? `缺少环境变量：${missing.join(', ')}` : null,
  }
}
