import type { SupabaseClient } from '@supabase/supabase-js'

export interface Quota {
  allowed: boolean
  reason: 'user' | 'everyone' | null
  left: number
  limit: number
}

// The database counts, so clearing cookies or calling the API directly changes nothing.
// The limits are in supabase/migrations/0003_analyzer_quota.sql.
export async function analyzerQuota(supabase: SupabaseClient, take: boolean): Promise<Quota> {
  const { data, error } = await supabase.rpc('analyzer_quota', { take })
  if (error) throw new Error(`Analyzer quota check failed: ${error.message}`)
  return data as Quota
}

export function quotaMessage(q: Quota): string {
  if (q.reason === 'user') {
    return `You have used all ${q.limit} analyses for today. The limit resets at 00:00 UTC.`
  }
  return 'The analyzer has reached its daily limit for all users. It resets at 00:00 UTC.'
}
