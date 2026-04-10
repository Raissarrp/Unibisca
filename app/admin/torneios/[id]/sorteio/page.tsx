import { createClient } from '@/utils/supabase/server'
import { Shuffle, Trophy, ArrowLeft, Users } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export default async function SorteioPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const getPrimeiroNome = (profiles: { nome: string } | { nome: string }[] | null) => {
    if (!profiles) return 'Jogador'
    const profile = Array.isArray(profiles) ? profiles[0] : profiles
    return profile?.nome?.split(' ')[0] || 'Jogador'
  }

  // 1. Buscar inscritos que PAGARAM
  const { data: inscritosPagos } = await supabase
    .from('inscricoes')
    .select(`
      id,
      profile_id,
      profiles!inner (nome)
    `)
    .eq('torneio_id', params.id)
    .eq('pago', true)

  // 2. Buscar duplas já sorteadas (se existirem)
  const { data: duplasExistentes } = await supabase
    .from('duplas')
    .select('*')
    .eq('torneio_id', params.id)

  // Action para Realizar o Sorteio
  async function realizarSorteio() {
    'use server'
    const supabase = await createClient()

    // Lógica do Sorteio:
    // a) Embaralhar a lista de inscritos pagos
    const listaEmbaralhada = [...(inscritosPagos || [])].sort(() => Math.random() - 0.5)
    
    // b) Agrupar de 2 em 2 (Duplas)
    const novasDuplas = []
    for (let i = 0; i < listaEmbaralhada.length; i += 2) {
      if (listaEmbaralhada[i + 1]) {
        novasDuplas.push({
          id: crypto.randomUUID(),
          torneio_id: params.id,
          jogador1_id: listaEmbaralhada[i].profile_id,
          jogador2_id: listaEmbaralhada[i + 1].profile_id,
          nome: `Dupla: ${getPrimeiroNome(listaEmbaralhada[i].profiles)} & ${getPrimeiroNome(listaEmbaralhada[i + 1].profiles)}`
        })
      }
    }

    // c) Salvar as duplas no banco
    if (novasDuplas.length > 0) {
      await supabase.from('duplas').insert(novasDuplas)
      
      // d) Mudar status do torneio para 'em_andamento'
      await supabase.from('torneios').update({ status: 'em_andamento' }).eq('id', params.id)
    }

    revalidatePath(`/admin/torneios/${params.id}/sorteio`)
  }

  return (
    <div className="space-y-6">
      <Link href={`/admin/torneios/${params.id}`} className="text-slate-400 hover:text-white flex items-center gap-2 mb-4">
        <ArrowLeft className="w-4 h-4" /> Voltar à Gestão
      </Link>

      <header>
        <h1 className="text-3xl font-bold text-white">Sorteio de Duplas</h1>
        <p className="text-slate-400">Embaralha os jogadores pagos e gera as equipas.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Card de Status do Sorteio */}
        <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 text-center space-y-6">
          <div className="inline-flex p-4 bg-yellow-500/10 rounded-full">
            <Users className="w-12 h-12 text-yellow-500" />
          </div>
          
          <div>
            <h2 className="text-2xl font-bold text-white">{inscritosPagos?.length || 0} Jogadores Pagos</h2>
            <p className="text-slate-400 mt-2">
              {inscritosPagos && inscritosPagos.length % 2 !== 0 
                ? "⚠️ Atenção: Tens um número ímpar de jogadores! Um jogador ficará de fora ou precisas de mais um." 
                : "Tudo pronto para formar as duplas!"}
            </p>
          </div>

          {duplasExistentes && duplasExistentes.length > 0 ? (
            <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-lg">
              <p className="text-green-400 font-bold flex items-center justify-center gap-2">
                <Trophy className="w-5 h-5" /> Sorteio já realizado!
              </p>
            </div>
          ) : (
            <form action={realizarSorteio}>
              <button 
                disabled={!inscritosPagos || inscritosPagos.length < 2}
                className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-lg shadow-lg"
              >
                <Shuffle className="w-6 h-6" /> REALIZAR SORTEIO AGORA
              </button>
            </form>
          )}
        </div>

        {/* Lista das Duplas Formadas */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-[500px] overflow-y-auto">
          <h2 className="text-xl font-bold text-white mb-6">Duplas Confirmadas</h2>
          <div className="space-y-3">
            {duplasExistentes?.map((d, index) => (
              <div key={d.id} className="bg-slate-900 p-4 rounded-lg border border-slate-700 flex justify-between items-center group hover:border-yellow-500/50 transition-colors">
                <div className="flex items-center gap-4">
                   <span className="text-yellow-500 font-mono text-sm">#{index + 1}</span>
                   <span className="text-white font-medium">{d.nome}</span>
                </div>
              </div>
            ))}
            {(!duplasExistentes || duplasExistentes.length === 0) && (
              <p className="text-slate-500 italic text-center mt-10">As duplas aparecerão aqui após o sorteio.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}