import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'ISI_URL_DASHBOARD_SUPABASE'
const supabaseKey = 'ISI_ANON_KEY_DASHBOARD_SUPABASE'

export const supabase = createClient(supabaseUrl, supabaseKey)