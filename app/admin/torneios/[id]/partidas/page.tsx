import { createClient } from '@/utils/supabase/server'
import { Sword, Trophy, ArrowLeft, PlayCircle } from 'lucide-react'
import Link from 'next/link'
import { revalidatePath } from 'next/cache'

export default async function PartidasPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  // 1. Buscar as duplas do torneio
  const { data: duplas } = await supabase
    .from('duplas')
    .select('*')
    .eq('torneio_id', params.id)

  // 2. Buscar partidas já criadas
  const { data: partidas } = await supabase
    .from('partidas')
    .select(`
      id,
      fase,
      status,
      dupla1:dupla1_id (nome),
      dupla2:dupla2_id (nome),
      vencedor_id
    `)
    .eq('torneio_id', params.id)
    .order('created_at', { ascending: true })

  // Action para Gerar Chaveamento Inicial
  async function gerarChaveamento() {
    'use server'
    const supabase = await createClient()
    
    if (!duplas || duplas.length < 2) return

    // Embaralhar as duplas para o confronto ser justo
    const duplasEmbaralhadas = [...duplas].sort(() => Math.random() - 0.5)
    
    const novasPartidas = []
    for (let i = 0; i < duplasEmbaralhadas.length; i += 2) {
      if (duplasEmbaralhadas[i + 1]) {
        novasPartidas.push({
          id: crypto.randomUUID(),
          torneio_id: params.id,
          dupla1_id: duplasEmbaralhadas[i].id,
          dupla2_id: duplasEmbaralhadas[i + 1].id,
          fase: 'Primeira Ronda',
          status: 'pendente'
        })
      }
    }

    if (novasPartidas.length > 0) {
      await supabase.from('partidas').insert(novasPartidas)
    }

    revalidatePath(`/admin/torneios/${params.id}/partidas`)
  }

  return (
    <div className="space-y-6">
      <Link href={`/admin/torneios/${params.id}`} className="text-slate-400 hover:text-white flex items-center gap-2 mb-4">
        <ArrowLeft className="w-4 h-4" /> Voltar à Gestão
      </Link>

      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Chaveamento e Jogos</h1>
          <p className="text-slate-400 font-medium text-sm lg:text-base">Organiza os confrontos do mata-mata.</p>
        </div>

        {(!partidas || partidas.length === 0) && (
          <form action={gerarChaveamento}>
            <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-green-900/20">
              <Sword className="w-5 h-5" /> Gerar Jogos Iniciais
            </button>
          </form>
        )}
      </header>

      <div className="grid grid-cols-1 gap-4 mt-8">
        {partidas?.map((p: any) => (
          <div key={p.id} className="bg-slate-800 border border-slate-700 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between hover:border-slate-500 transition-all gap-6">
            <div className="flex-1 text-right">
              <p className="text-xs text-slate-500 mb-1 font-mono uppercase tracking-widest">Dupla 1</p>
              <h3 className={`text-xl font-bold ${p.vencedor_id === p.dupla1_id ? 'text-green-400' : 'text-white'}`}>
                {p.dupla1?.nome}
              </h3>
            </div>

            <div className="flex flex-col items-center gap-2 px-8">
               <span className="bg-slate-900 text-slate-500 px-3 py-1 rounded-full text-xs font-bold border border-slate-700">VS</span>
               <span className="text-[10px] text-slate-500 font-bold uppercase">{p.fase}</span>
            </div>

            <div className="flex-1 text-left">
              <p className="text-xs text-slate-500 mb-1 font-mono uppercase tracking-widest">Dupla 2</p>
              <h3 className={`text-xl font-bold ${p.vencedor_id === p.dupla2_id ? 'text-green-400' : 'text-white'}`}>
                {p.dupla2?.nome}
              </h3>
            </div>

            <div className="md:border-l border-slate-700 md:pl-6 w-full md:w-auto">
              <button className="w-full md:w-auto bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all font-bold">
                <PlayCircle className="w-5 h-5" /> Iniciar Mesa
              </button>
            </div>
          </div>
        ))}

        {partidas?.length === 0 && (
          <div className="p-20 text-center border-2 border-dashed border-slate-800 rounded-2xl text-slate-600">
            <Sword className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>O sorteio foi feito, mas os confrontos ainda não foram gerados.</p>
          </div>
        )}
      </div>
    </div>
  )
}