import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { 
  Trophy, 
  Users, 
  Wallet, 
  Settings, 
  LogOut, 
  LayoutDashboard 
} from 'lucide-react' // Ícones incríveis e gratuitos

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  // Dupla checagem de segurança
  if (!session) {
    redirect('/login')
  }

  // Action de Logout
  const signOut = async () => {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="flex h-screen bg-slate-900 text-white">
      {/* Menu Lateral (Sidebar) */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold text-green-500 flex items-center gap-2">
            <Trophy className="w-6 h-6" />
            UniBisca
          </h2>
          <p className="text-xs text-slate-400 mt-1">Painel Administrativo</p>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-2">
          <Link href="/admin" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700 transition-colors text-slate-300 hover:text-white">
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </Link>
          <Link href="/admin/torneios" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700 transition-colors text-slate-300 hover:text-white">
            <Trophy className="w-5 h-5" />
            Torneios
          </Link>
          <Link href="/admin/jogadores" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700 transition-colors text-slate-300 hover:text-white">
            <Users className="w-5 h-5" />
            Jogadores
          </Link>
          <Link href="/admin/financeiro" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700 transition-colors text-slate-300 hover:text-white">
            <Wallet className="w-5 h-5" />
            Financeiro
          </Link>
          <Link href="/admin/configuracoes" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700 transition-colors text-slate-300 hover:text-white">
            <Settings className="w-5 h-5" />
            Configurações
          </Link>
        </nav>

        {/* Rodapé do Menu com Logout */}
        <div className="p-4 border-t border-slate-700">
          <form action={signOut}>
            <button className="flex w-full items-center gap-3 p-3 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5" />
              Sair do Sistema
            </button>
          </form>
        </div>
      </aside>

      {/* Área Principal (onde o conteúdo das páginas vai aparecer) */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  )
}