'use client' // Transforma a página em interativa no navegador

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setCarregando(true)
    setErro('')

    try {
      const supabase = createClient()

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error("Erro do Supabase:", error.message)
        setErro('Email ou senha incorretos.')
        setCarregando(false)
        return
      } 

      if (data.session) {
        // Sucesso absoluto!
        router.push('/admin')
        router.refresh()
      }
      
    } catch (err: any) {
      // Captura qualquer erro invisível (ex: falta de variável de ambiente)
      console.error("Erro Fatal no Catch:", err)
      setErro(`Erro inesperado: ${err.message || 'Verifique o console (F12)'}`)
      setCarregando(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-slate-800 p-8 rounded-xl shadow-2xl w-full max-w-md border border-slate-700">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-green-500 mb-2">🃏 UniBisca</h1>
          <p className="text-slate-400">Acesso Restrito da Organização</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-slate-300 mb-1 text-sm">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 transition-colors"
              placeholder="admin@faculdade.com"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 text-sm">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 transition-colors"
              placeholder="••••••••"
            />
          </div>

          {erro && (
            <p className="text-red-400 text-sm text-center bg-red-400/10 py-2 rounded font-medium">
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={carregando}
            className={`w-full font-bold py-3 px-4 rounded-lg mt-4 transition-all ${
              carregando 
                ? 'bg-slate-600 text-slate-400 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {carregando ? 'Verificando...' : 'Entrar no Sistema'}
          </button>
        </form>
      </div>
    </main>
  )
}