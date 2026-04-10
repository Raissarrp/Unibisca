'use client'

import { useState } from 'react'
import { Trophy, ChevronLeft, Plus, RotateCcw, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function MesaPartidaPage() {
  const params = useParams()
  
  // Estados do jogo (Numa versão pro, salvaríamos isso no Supabase em Realtime)
  const [pontosA, setPontosA] = useState(0)
  const [pontosB, setPontosB] = useState(0)
  const [pernasA, setPernasA] = useState(0)
  const [pernasB, setPernasB] = useState(0)

  const somarPontos = (time: 'A' | 'B', valor: number) => {
    if (time === 'A') setPontosA(prev => Math.min(prev + valor, 120))
    else setPontosB(prev => Math.min(prev + valor, 120))
  }

  const fecharPerna = (vencedor: 'A' | 'B') => {
    if (vencedor === 'A') setPernasA(prev => prev + 1)
    else setPernasB(prev => prev + 1)
    
    // Reseta os pontos para a próxima perna
    setPontosA(0)
    setPontosB(0)
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 lg:p-8">
      <Link href={`/admin/torneios/${params.id}/partidas`} className="flex items-center gap-2 text-slate-400 mb-8">
        <ChevronLeft /> Voltar para a lista de jogos
      </Link>

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* TIME A */}
        <div className={`p-8 rounded-3xl border-2 transition-all ${pernasA >= 2 ? 'border-green-500 bg-green-500/10' : 'border-slate-700 bg-slate-800'}`}>
          <div className="text-center mb-6">
             <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Dupla A</h2>
             <p className="text-2xl font-bold mt-1 text-blue-400">Time Azul</p>
          </div>
          
          <div className="flex justify-center gap-2 mb-8">
            {[...Array(2)].map((_, i) => (
              <div key={i} className={`w-12 h-4 rounded-full ${i < pernasA ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-slate-900'}`} />
            ))}
          </div>

          <div className="text-center mb-8">
            <span className="text-8xl font-black font-mono">{pontosA}</span>
            <p className="text-slate-500 mt-2">/ 120 pontos</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4, 10, 11].map(v => (
              <button 
                key={v} 
                onClick={() => somarPontos('A', v)}
                className="bg-slate-700 hover:bg-slate-600 py-4 rounded-xl font-bold text-xl flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> {v}
              </button>
            ))}
          </div>
          
          {pontosA >= 120 && (
            <button onClick={() => fecharPerna('A')} className="w-full mt-6 bg-green-600 py-4 rounded-xl font-black text-lg animate-pulse">
              CONFIRMAR PERNA
            </button>
          )}
        </div>

        {/* TIME B */}
        <div className={`p-8 rounded-3xl border-2 transition-all ${pernasB >= 2 ? 'border-green-500 bg-green-500/10' : 'border-slate-700 bg-slate-800'}`}>
          <div className="text-center mb-6">
             <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Dupla B</h2>
             <p className="text-2xl font-bold mt-1 text-red-400">Time Vermelho</p>
          </div>

          <div className="flex justify-center gap-2 mb-8">
            {[...Array(2)].map((_, i) => (
              <div key={i} className={`w-12 h-4 rounded-full ${i < pernasB ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-slate-900'}`} />
            ))}
          </div>

          <div className="text-center mb-8">
            <span className="text-8xl font-black font-mono">{pontosB}</span>
            <p className="text-slate-500 mt-2">/ 120 pontos</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4, 10, 11].map(v => (
              <button 
                key={v} 
                onClick={() => somarPontos('B', v)}
                className="bg-slate-700 hover:bg-slate-600 py-4 rounded-xl font-bold text-xl flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> {v}
              </button>
            ))}
          </div>

          {pontosB >= 120 && (
            <button onClick={() => fecharPerna('B')} className="w-full mt-6 bg-green-600 py-4 rounded-xl font-black text-lg animate-pulse">
              CONFIRMAR PERNA
            </button>
          )}
        </div>

      </div>

      {/* FOOTER DA MESA */}
      <div className="mt-12 flex justify-center gap-4">
        <button 
          onClick={() => { setPontosA(0); setPontosB(0); setPernasA(0); setPernasB(0); }}
          className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors"
        >
          <RotateCcw className="w-4 h-4" /> Resetar Mesa Total
        </button>
        
        {(pernasA >= 2 || pernasB >= 2) && (
          <button className="bg-yellow-600 px-8 py-3 rounded-full font-bold flex items-center gap-2 shadow-lg shadow-yellow-900/40">
            <CheckCircle className="w-5 h-5" /> FINALIZAR PARTIDA E ENVIAR RESULTADO
          </button>
        )}
      </div>
    </div>
  )
}