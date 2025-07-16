import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://uzzxfkmayacmaetymmzb.supabase.co'; // Your real URL
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV6enhma21heWFjbWFldHltbXpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIwMjkxODMsImV4cCI6MjA2NzYwNTE4M30.W0ntF1UswJasYOgeC8d8cOs6A0G3gTGGTZuDcBVgiFw'; // Your real anon key

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false, // mobile apps don’t need this
  },
});
