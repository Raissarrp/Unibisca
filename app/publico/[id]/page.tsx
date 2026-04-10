import { createClient } from '@/utils/supabase/server'
import { Trophy, Users, Activity, ChevronRight } from 'lucide-react'

export default async function PaginaPublicaTorneio({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  // 1. Buscar dados do torneio
  const { data: torneio } = await supabase
    .from('torneios')
    .select('*')
    .eq('id', params.id)
    .single()

  // 2. Buscar as partidas (o que monta a árvore)
  const { data: partidas } = await supabase
    .from('partidas')
    .select(`
      id, fase, status,
      dupla1:dupla1_id (nome),
      dupla2:dupla2_id (nome),
      vencedor_id
    `)
    .eq('torneio_id', params.id)

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">
      {/* Header Estilizado */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            <span className="font-black text-xl tracking-tighter">UNIBISCA</span>
          </div>
          <div className="bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-xs font-bold border border-green-500/20 animate-pulse">
            AO VIVO
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-6 space-y-12">
        {/* Título do Evento */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tight">
            {torneio?.nome || "Torneio de Bisca"}
          </h1>
          <p className="text-slate-500 font-medium">Acompanha os resultados em tempo real</p>
        </div>

        {/* Estatísticas Rápidas */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center">
            <Activity className="w-5 h-5 mx-auto mb-2 text-blue-400" />
            <p className="text-2xl font-black">{partidas?.length || 0}</p>
            <p className="text-[10px] text-slate-500 uppercase font-bold">Jogos Totais</p>
          </div>
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center">
            <Users className="w-5 h-5 mx-auto mb-2 text-purple-400" />
            <p className="text-2xl font-black">{partidas ? partidas.length * 2 : 0}</p>
            <p className="text-[10px] text-slate-500 uppercase font-bold">Duplas na Luta</p>
          </div>
          <div className="hidden md:block bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center">
            <Trophy className="w-5 h-5 mx-auto mb-2 text-yellow-500" />
            <p className="text-2xl font-black italic">R$ {torneio?.preco_inscricao.toFixed(0)}</p>
            <p className="text-[10px] text-slate-500 uppercase font-bold">Inscrição</p>
          </div>
        </div>

        {/* A Árvore (Simplificada em Lista de Confrontos) */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <div className="w-1 h-6 bg-yellow-500 rounded-full" />
            Confrontos Atuais
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {partidas?.map((p: any) => (
              <div key={p.id} className="relative group overflow-hidden bg-slate-900 border border-slate-800 rounded-3xl p-6 transition-all hover:border-slate-600 shadow-xl">
                <div className="flex items-center justify-between gap-4">
                  
                  {/* Dupla 1 */}
                  <div className={`flex-1 text-center p-4 rounded-2xl transition-all ${p.vencedor_id === p.dupla1_id ? 'bg-green-500/10 border border-green-500/30' : 'bg-slate-800/50'}`}>
                    <p className={`text-lg font-black uppercase ${p.vencedor_id === p.dupla1_id ? 'text-green-400' : 'text-slate-300'}`}>
                      {p.dupla1?.nome}
                    </p>
                    {p.vencedor_id === p.dupla1_id && <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">Vencedor</span>}
                  </div>

                  <div className="flex flex-col items-center">
                    <span className="text-slate-600 font-black italic text-xl">VS</span>
                  </div>

                  {/* Dupla 2 */}
                  <div className={`flex-1 text-center p-4 rounded-2xl transition-all ${p.vencedor_id === p.dupla2_id ? 'bg-green-500/10 border border-green-500/30' : 'bg-slate-800/50'}`}>
                    <p className={`text-lg font-black uppercase ${p.vencedor_id === p.dupla2_id ? 'text-green-400' : 'text-slate-300'}`}>
                      {p.dupla2?.nome}
                    </p>
                    {p.vencedor_id === p.dupla2_id && <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">Vencedor</span>}
                  </div>

                </div>

                <div className="mt-4 flex justify-center">
                  <span className="bg-slate-800 text-slate-500 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter">
                    {p.fase} • Status: {p.vencedor_id ? 'Encerrado' : 'Aguardando'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer simples */}
      <footer className="mt-20 py-10 border-t border-slate-900 text-center">
        <p className="text-slate-600 text-xs font-bold uppercase tracking-widest">
          Desenvolvido para o UniBisca 2026
        </p>
      </footer>
    </div>
  )
}