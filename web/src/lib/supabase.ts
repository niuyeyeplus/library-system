import { createClient } from '@supabase/supabase-js'
import { getSupabaseConfig } from './env'

const config = getSupabaseConfig()

export const supabaseEnvError = config.error
export const supabaseConfigured = !config.error

export const supabase = createClient(config.url || 'http://localhost', config.anonKey || 'anon')
