import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Company {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  plan_type: 'trial' | 'starter' | 'growth' | 'business' | 'enterprise';
  max_staff: number;
  trial_ends_at: string;
  created_at: string;
  voxbay_enabled?: boolean;
  voxbay_access_token?: string;
}

export interface User {
  id: string;
  company_id: string;
  email: string;
  full_name: string;
  role: 'manager' | 'staff';
  created_at: string;
}

export interface Lead {
  id: string;
  company_id: string;
  assigned_to: string | null;
  name: string;
  email: string;
  phone: string;
  type: 'individual' | 'business';
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  source: 'manual' | 'whatsapp' | 'facebook' | 'website';
  tags: string[];
  remarks: string;
  created_at: string;
  updated_at: string;
}

export interface CallLog {
  id: string;
  company_id: string;
  lead_id: string;
  user_id: string;
  duration: number;
  notes: string;
  created_at: string;
}

export interface PerformanceMetric {
  id: string;
  company_id: string;
  user_id: string;
  date: string;
  leads_created: number;
  leads_converted: number;
  calls_made: number;
  total_call_duration: number;
  revenue_generated: number;
  created_at: string;
}

