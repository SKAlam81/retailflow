import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://nyfkuzlvirxxoprfhrjt.supabase.co'
const supabaseKey = 'sb_publishable_Nh6D1Oyo43tdgbFbux44ZQ_1jYPdtCw'

export const supabase = createClient(supabaseUrl, supabaseKey)