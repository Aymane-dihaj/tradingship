import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from './supabase'
import type { Trade, Timeframe, ChartCandle } from '../types'

export function useTrades() {
  return useQuery({
    queryKey: ['trades'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('trades')
        .select('*')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
      if (error) throw error
      return data as Trade[]
    },
  })
}

export function useAddTrade() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (trade: Omit<Trade, 'id' | 'created_at'>) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const { error } = await supabase.from('trades').insert({ ...trade, user_id: user.id })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['trades'] }),
  })
}

export function useUpdateTrade() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...trade }: Omit<Trade, 'created_at'>) => {
      // select() reports a trade that is gone instead of silently doing nothing.
      const { data, error } = await supabase.from('trades').update(trade).eq('id', id).select('id')
      if (error) throw error
      if (data.length === 0) throw new Error('This trade no longer exists.')
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['trades'] }),
  })
}

export function useDeleteTrade() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('trades').delete().eq('id', id)
      if (error) throw error
    },
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['trades'] })
      const previous = qc.getQueryData<Trade[]>(['trades'])
      qc.setQueryData<Trade[]>(['trades'], old => old?.filter(t => t.id !== id) ?? [])
      return { previous }
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(['trades'], ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['trades'] }),
  })
}

export function useChart(interval: Timeframe) {
  return useQuery({
    queryKey: ['chart', interval],
    queryFn: async () => {
      const res = await fetch(`/api/chart?interval=${interval}`)
      if (!res.ok) throw new Error('Chart fetch failed')
      return res.json() as Promise<ChartCandle[]>
    },
    staleTime: 60_000,
  })
}

export function useSpotPrice() {
  return useQuery({
    queryKey: ['spotPrice'],
    queryFn: async () => {
      const res = await fetch('/api/price')
      if (!res.ok) return null
      const data = await res.json()
      return data.price as string
    },
    refetchInterval: 30_000,
  })
}
