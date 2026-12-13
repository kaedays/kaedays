
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const SUPABASE_URL = 'https://eaojvampyqyxvxhoybms.supabase.co/rest/v1/'
const SUPABASE_ANON_KEY = 'sb_publishable_WumZIQ_vgsJMxIBpNIKNEA_93o1uOPF'

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
)
