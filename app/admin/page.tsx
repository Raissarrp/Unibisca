import { createClient } from '@/utils/supabase/server'
import { Users, Trophy, Wallet, Activity } from 'lucide-react'

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Buscando estatísticas reais do banco (se estiverem vazias, mostram 0)
  const { count: totalJogadores } = await supabase.from('profiles').select('*', { count: 'exact', head: true })
  const { count: torneiosAtivos } = await supabase.from('torneios').select('*', { count: 'exact', head: true }).eq('status', 'aberto')
  
  // Resumo financeiro simples (entradas)
  const { data: receitas } = await supabase.from('finances').select('valor').eq('tipo', 'receita')
  const totalCaixa = receitas?.reduce((acc, curr) => acc + Number(curr.valor), 0) || 0

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white">Visão Geral</h1>
        <p className="text-slate-400">Bem-vindo ao centro de comando do UniBisca.</p>
      </header>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4">
          <div className="p-3 bg-blue-500/20 text-blue-400 rounded-lg">
            <Users className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium">Jogadores Cadastrados</p>
            <h3 className="text-3xl font-bold text-white">{totalJogadores || 0}</h3>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4">
          <div className="p-3 bg-purple-500/20 text-purple-400 rounded-lg">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium">Torneios Ativos</p>
            <h3 className="text-3xl font-bold text-white">{torneiosAtivos || 0}</h3>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4">
          <div className="p-3 bg-green-500/20 text-green-400 rounded-lg">
            <Wallet className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium">Caixa Atual</p>
            <h3 className="text-3xl font-bold text-white">R$ {totalCaixa.toFixed(2)}</h3>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4">
          <div className="p-3 bg-orange-500/20 text-orange-400 rounded-lg">
            <Activity className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium">Partidas Hoje</p>
            <h3 className="text-3xl font-bold text-white">0</h3>
          </div>
        </div>

      </div>

      {/* Área de Ações Rápidas */}
      <div className="mt-12 bg-slate-800 rounded-xl border border-slate-700 p-6">
        <h2 className="text-xl font-bold text-white mb-4">Ações Rápidas</h2>
        <div className="flex gap-4">
          <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
            + Novo Torneio
          </button>
          <button className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">
            Cadastrar Jogador
          </button>
        </div>
      </div>
      
    </div>
  )
}