import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAccount } from '../providers/AccountProvider'
import { demoTrades } from './demo-trades'
import { supabase } from './supabase'
import type { Trade, Timeframe, ChartCandle } from '../types'

type NewTrade = Omit<Trade, 'id' | 'created_at'>
type TradeEdit = Omit<Trade, 'created_at'>

interface TradeStore {
  list: () => Promise<Trade[]>
  add: (trade: NewTrade) => Promise<void>
  update: (trade: TradeEdit) => Promise<void>
  remove: (id: string) => Promise<void>
}

const accountStore: TradeStore = {
  async list() {
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })
    if (error) throw error
    return data as Trade[]
  },
  async add(trade) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    const { error } = await supabase.from('trades').insert({ ...trade, user_id: user.id })
    if (error) throw error
  },
  async update({ id, ...trade }) {
    // select() reports a trade that is gone instead of silently doing nothing.
    const { data, error } = await supabase.from('trades').update(trade).eq('id', id).select('id')
    if (error) throw error
    if (data.length === 0) throw new Error('This trade no longer exists.')
  },
  async remove(id) {
    const { error } = await supabase.from('trades').delete().eq('id', id)
    if (error) throw error
  },
}

// The demo never reaches Supabase.
const demoStore: TradeStore = {
  list: async () => demoTrades.list(),
  add: async trade => demoTrades.add(trade),
  update: async trade => demoTrades.update(trade),
  remove: async id => demoTrades.remove(id),
}

// The key holds the account id, so one account never shows another one's cached trades.
function useTradeStore() {
  const { id, demo } = useAccount()
  return { store: demo ? demoStore : accountStore, key: ['trades', id] }
}

export function useTrades() {
  const { store, key } = useTradeStore()
  return useQuery({ queryKey: key, queryFn: store.list })
}

export function useAddTrade() {
  const qc = useQueryClient()
  const { store, key } = useTradeStore()
  return useMutation({
    mutationFn: store.add,
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  })
}

export function useUpdateTrade() {
  const qc = useQueryClient()
  const { store, key } = useTradeStore()
  return useMutation({
    mutationFn: store.update,
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  })
}

export function useDeleteTrade() {
  const qc = useQueryClient()
  const { store, key } = useTradeStore()
  return useMutation({
    mutationFn: store.remove,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<Trade[]>(key)
      qc.setQueryData<Trade[]>(key, old => old?.filter(t => t.id !== id) ?? [])
      return { previous }
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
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
