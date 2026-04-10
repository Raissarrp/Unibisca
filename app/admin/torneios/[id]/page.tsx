import { createClient } from '@/utils/supabase/server'
import { UserPlus, CheckCircle, XCircle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { revalidatePath } from 'next/cache'

export default async function InscricoesPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  // 1. Buscar dados do torneio
  const { data: torneio } = await supabase
    .from('torneios')
    .select('*')
    .eq('id', params.id)
    .single()

  // 2. Buscar jogadores já inscritos neste torneio
  const { data: inscritos } = await supabase
    .from('inscricoes')
    .select(`
      id,
      pago,
      profiles (id, nome)
    `)
    .eq('torneio_id', params.id)

  // 3. Buscar todos os jogadores para o dropdown de "Adicionar"
  const { data: todosJogadores } = await supabase
    .from('profiles')
    .select('id, nome')
    .order('nome')

  // Action para inscrever jogador
  async function inscrever(formData: FormData) {
    'use server'
    const jogadorId = formData.get('jogadorId') as string
    const supabase = await createClient()

    await supabase.from('inscricoes').insert([
      { 
        id: crypto.randomUUID(),
        torneio_id: params.id, 
        profile_id: jogadorId,
        pago: false 
      }
    ])
    revalidatePath(`/admin/torneios/${params.id}`)
  }

  // Action para confirmar pagamento
  async function confirmarPagamento(inscricaoId: string, statusAtual: boolean) {
    'use server'
    const supabase = await createClient()
    await supabase
      .from('inscricoes')
      .update({ pago: !statusAtual })
      .eq('id', inscricaoId)
    
    revalidatePath(`/admin/torneios/${params.id}`)
  }

  return (
    <div className="space-y-6">
      <Link href="/admin/torneios" className="text-slate-400 hover:text-white flex items-center gap-2 mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Voltar aos Torneios
      </Link>

      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white">{torneio?.nome}</h1>
          <p className="text-slate-400 font-medium">Gestão de Inscritos e Pagamentos</p>
        </div>
        <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700">
          <span className="text-slate-400 text-sm">Total Arrecadado:</span>
          <p className="text-green-400 font-bold text-xl">
            R$ {((inscritos?.filter(i => i.pago).length || 0) * (torneio?.preco_inscricao || 0)).toFixed(2)}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lado Esquerdo: Adicionar Inscrito */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-fit">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-400" />
            Inscrever Aluno
          </h2>
          <form action={inscrever} className="space-y-4">
            <select 
              name="jogadorId" 
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500"
            >
              <option value="">Selecionar Jogador...</option>
              {todosJogadores?.map(j => (
                <option key={j.id} value={j.id}>{j.nome}</option>
              ))}
            </select>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition-colors">
              Confirmar Inscrição
            </button>
          </form>
        </div>

        {/* Lado Direito: Tabela de Inscritos */}
        <div className="lg:col-span-2 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-700/50 text-slate-300 text-sm">
              <tr>
                <th className="p-4 font-semibold">Jogador</th>
                <th className="p-4 font-semibold">Status de Pagamento</th>
                <th className="p-4 font-semibold text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {inscritos?.map((i: any) => (
                <tr key={i.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="p-4 text-white font-medium">{i.profiles?.nome}</td>
                  <td className="p-4">
                    {i.pago ? (
                      <span className="flex items-center gap-1 text-green-400 text-sm font-bold">
                        <CheckCircle className="w-4 h-4" /> Pago
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-400 text-sm font-bold">
                        <XCircle className="w-4 h-4" /> Pendente
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <form action={async () => { 'use server'; await confirmarPagamento(i.id, i.pago); }}>
                      <button className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                        i.pago ? 'bg-slate-700 text-slate-300 hover:bg-red-900/30 hover:text-red-400' : 'bg-green-600 text-white hover:bg-green-700'
                      }`}>
                        {i.pago ? 'Estornar' : 'Confirmar Pagamento'}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}