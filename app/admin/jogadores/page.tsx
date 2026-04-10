import { createClient } from '@/utils/supabase/server'
import { UserPlus, Trash2, Trophy } from 'lucide-react'
import { revalidatePath } from 'next/cache'

export default async function JogadoresPage() {
  const supabase = await createClient()

  // 1. Busca os jogadores (profiles) ordenados por nome
  const { data: jogadores } = await supabase
    .from('profiles')
    .select('*')
    .order('nome', { ascending: true })

  // 2. Server Action para cadastrar jogador (Lógica de Backend)
  async function cadastrarJogador(formData: FormData) {
    'use server'
    const nome = formData.get('nome') as string
    const contato = formData.get('contato') as string
    
    const supabase = await createClient()
    
    // Inserindo no banco (O ID é gerado automaticamente se não passarmos, 
    // mas aqui vamos usar um UUID aleatório já que é cadastro manual do admin)
    await supabase.from('profiles').insert([
      { 
        id: crypto.randomUUID(), 
        nome, 
        contato 
      }
    ])

    revalidatePath('/admin/jogadores') // Atualiza a lista na hora!
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-white">Gestão de Jogadores</h1>
        <p className="text-slate-400">Cadastre os alunos e veja o histórico da galera.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Formulário de Cadastro */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-fit">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-green-500" />
            Novo Jogador
          </h2>
          <form action={cadastrarJogador} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Nome Completo</label>
              <input 
                name="nome" 
                required 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-green-500"
                placeholder="Ex: João Silva"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">WhatsApp / Matrícula</label>
              <input 
                name="contato" 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-green-500"
                placeholder="(11) 99999-9999"
              />
            </div>
            <button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition-colors">
              Adicionar Jogador
            </button>
          </form>
        </div>

        {/* Lista de Jogadores */}
        <div className="lg:col-span-2 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-700/50 text-slate-300 text-sm">
              <tr>
                <th className="p-4 font-semibold">Nome</th>
                <th className="p-4 font-semibold">Contato</th>
                <th className="p-4 font-semibold text-center">Vitórias</th>
                <th className="p-4 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {jogadores?.map((j) => (
                <tr key={j.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="p-4 text-white font-medium">{j.nome}</td>
                  <td className="p-4 text-slate-400 text-sm">{j.contato || '-'}</td>
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center gap-1 bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded text-xs font-bold">
                      <Trophy className="w-3 h-3" /> {j.vitorias || 0}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button className="text-slate-500 hover:text-red-400 transition-colors">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              {jogadores?.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-10 text-center text-slate-500 italic">
                    Nenhum jogador cadastrado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  )
}