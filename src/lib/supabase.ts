import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bgfwnmsjzbkasrzjrwfv.supabase.co';
const supabaseAnonKey = 'sb_publishable_Ielyk0fap7sbkcTyilR6iw_2XRU8X24';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);