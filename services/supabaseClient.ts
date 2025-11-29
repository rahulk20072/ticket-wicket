import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pjjokplgjafxkxiyjtdr.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBqam9rcGxnamFmeGt4aXlqdGRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzA4ODcsImV4cCI6MjA4MDAwNjg4N30.ld8PX8WYwx4HIAsHXt-37LtzqgdKXn46IvhtfBvU4vY';

export const supabase = createClient(supabaseUrl, supabaseKey);