import { createClient } from '@/utils/supabase/server'
import { Trophy, Calendar, DollarSign, Play } from 'lucide-react'
import { revalidatePath } from 'next/cache'

export default async function TorneiosPage() {
  const supabase = await createClient()

  // 1. Procura os torneios existentes
  const { data: torneios } = await supabase
    .from('torneios')
    .select('*')
    .order('created_at', { ascending: false })

  // 2. Server Action para criar o torneio
  async function criarTorneio(formData: FormData) {
    'use server'
    const nome = formData.get('nome') as string
    const preco = formData.get('preco') as string
    
    const supabase = await createClient()
    
    await supabase.from('torneios').insert([
      { 
        id: crypto.randomUUID(),
        nome, 
        preco_inscricao: parseFloat(preco),
        status: 'aberto' // Todo torneio começa com inscrições abertas
      }
    ])

    revalidatePath('/admin/torneios')
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-white">Torneios</h1>
        <p className="text-slate-400">Cria e gere as edições do UniBisca.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Formulário de Novo Torneio */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-fit">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Nova Edição
          </h2>
          <form action={criarTorneio} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Nome do Torneio</label>
              <input 
                name="nome" 
                required 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-yellow-500"
                placeholder="Ex: Taça Verão 2024"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Preço da Inscrição (R$)</label>
              <input 
                name="preco" 
                type="number"
                step="0.01"
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-yellow-500"
                placeholder="20.00"
              />
            </div>
            <button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 rounded-lg transition-colors">
              Criar Torneio
            </button>
          </form>
        </div>

        {/* Lista de Torneios */}
        <div className="lg:col-span-2 space-y-4">
          {torneios?.map((t) => (
            <div key={t.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center justify-between hover:border-slate-500 transition-all">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${t.status === 'aberto' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'}`}>
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{t.nome}</h3>
                  <div className="flex gap-4 mt-1 text-sm text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" /> 
                      {new Date(t.created_at).toLocaleDateString('pt-BR')}
                    </span>
                    <span className="flex items-center gap-1 font-medium text-green-400">
                      <DollarSign className="w-4 h-4" /> 
                      {t.preco_inscricao.toFixed(2)}
                    </span>
                    <span className="capitalize px-2 py-0.5 rounded bg-slate-700 text-xs">
                      {t.status}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2">
                <button className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all">
                  Gerir Inscritos
                </button>
                <button className="bg-green-600/20 hover:bg-green-600 text-green-400 hover:text-white p-2 rounded-lg transition-all">
                  <Play className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}

          {torneios?.length === 0 && (
            <div className="p-10 text-center border-2 border-dashed border-slate-700 rounded-xl text-slate-500">
              Nenhum torneio criado. Começa criando a primeira edição!
            </div>
          )}
        </div>

      </div>
    </div>
  )
}