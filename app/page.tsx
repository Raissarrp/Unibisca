import { createClient } from '@/utils/supabase/server'
import Link from 'next/link' // <-- A MÁGICA ESTÁ AQUI

export default async function Home() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('torneios').select('*')

  const statusBanco = !error
    ? '🟢 Conectado'
    : error.code === '42501'
      ? '🟡 Conectado, mas bloqueado por política RLS'
      : `🔴 ${error.message}`

  return (
    <main className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-5xl font-extrabold text-green-500 mb-4">
        🃏 UniBisca
      </h1>
      <p className="text-lg text-slate-300 mb-8 text-center max-w-md">
        Bem vindo ao campeonato de bisca! Clique no botão abaixo para acessar o sistema de gerenciamento e acompanhar os torneios em tempo real.
      </p>
      
      <div className="flex gap-4">
        {/* Transformamos o botão em um Link que aponta para o /admin */}
        <Link 
          href="/admin"
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
        >
          Acessar Sistema
        </Link>
      </div>

      <div className="mt-10 text-sm text-slate-500 text-center">
        Status do Banco de Dados: {statusBanco}
        {error && (
          <p className="mt-2 text-xs text-slate-400">
            Detalhe: {error.code || 'sem código'}
          </p>
        )}
      </div>
    </main>
  )
}