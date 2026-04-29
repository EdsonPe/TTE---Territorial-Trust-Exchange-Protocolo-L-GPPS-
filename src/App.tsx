import { useState } from 'react';
import { useTTE } from './hooks/useTTE';
import { WalletCard } from './components/WalletCard';
import { OccurrenceFeed } from './components/OccurrenceFeed';
import { OccurrenceMap } from './components/OccurrenceMap';
import { CreateOccurrenceDialog } from './components/CreateOccurrenceDialog';
import { Shield, Map as MapIcon, Plus, FileText, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { did, occurrences, isReady, createOccurrence, confirmOccurrence, simulateSLAContract } = useTTE();
  const [isMapMode, setIsMapMode] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  if (!isReady) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-utility-bg font-sans">
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-utility-dark" />
        <span className="font-mono text-xs uppercase tracking-widest text-utility-dark/50">
          Iniciando Trust Engine...
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen flex-col bg-utility-bg font-sans text-utility-text overflow-hidden">
      {/* Header - High Contrast Utility Bar */}
      <header className="flex h-[60px] items-center justify-between border-b border-[#333] bg-[#111] px-6 text-white shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center">
            <span className="text-lg font-extrabold tracking-widest">TTE</span>
            <span className="ml-4 truncate text-[10px] font-medium tracking-[0.2em] opacity-60 uppercase">
              Territorial Trust Exchange / L-GPPS
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="status-pill hidden sm:flex">
            <div className="h-1.5 w-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
            ZKP PROOF ACTIVE
          </div>
          <div className="hidden font-mono text-[10px] opacity-60 md:block">
            EPOCH: 842.19
          </div>
          <WalletCard did={did} />
        </div>
      </header>

      {/* Main Grid - Industrial System Layout */}
      <main className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-[260px_1fr_280px] bg-utility-border gap-px">
        
        {/* Left Sidebar - Identity & Navigation */}
        <aside className="hidden flex-col bg-white p-6 md:flex">
          <div className="mono-label mb-3">Carteira Cívica Ed25519</div>
          <div className="mb-6 rounded-lg border border-utility-border bg-gray-50 p-4">
            <div className="mb-1 truncate font-mono text-[9px] opacity-50 tabular-nums">{did || 'N/A'}</div>
            <div className="text-3xl font-bold tracking-tighter">
              100 <span className="text-xs font-normal opacity-40">REP</span>
            </div>
            <div className="mt-2 text-[11px] font-semibold">Rank: <span className="text-blue-600">Vigilante Nível 1</span></div>
          </div>

          <nav className="flex flex-col gap-1">
            <button 
              onClick={() => setIsMapMode(false)}
              className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors rounded-md ${!isMapMode ? 'bg-[#F0F0F0] text-utility-dark' : 'text-utility-text/60 hover:bg-gray-50'}`}
            >
              <FileText className="h-4 w-4" />
              Território Local
            </button>
            <button 
              onClick={() => setIsMapMode(true)}
              className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors rounded-md ${isMapMode ? 'bg-[#F0F0F0] text-utility-dark' : 'text-utility-text/60 hover:bg-gray-50'}`}
            >
              <MapIcon className="h-4 w-4" />
              Heatmap Global
            </button>
            <div className="mt-4 border-t border-utility-border pt-4 opacity-50 px-4">
              <div className="mono-label mb-2">Protocolos</div>
              <div className="space-y-1">
                {['Casos Coletivos', 'Protocolos SLA', 'Configurações'].map(item => (
                   <div key={item} className="text-xs py-1.5 cursor-not-allowed">{item}</div>
                ))}
              </div>
            </div>
          </nav>

          <div className="mt-auto rounded-lg border border-[#FFEBAA] bg-[#FFF9F0] p-4 text-[11px] leading-relaxed">
            <strong>Sync Offline:</strong> 0 eventos pendentes. A ancoragem L0 está em tempo real via Supabase.
          </div>
        </aside>

        {/* Center Content - Feed/Map */}
        <section className="flex flex-col bg-white overflow-hidden relative">
          <div className="flex items-end justify-between border-b border-utility-border px-6 pt-6 pb-4 shrink-0">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                {isMapMode ? 'Inteligência Territorial' : 'Feed Territorial'}
              </h2>
              <p className="mt-1 font-mono text-[10px] uppercase opacity-50">
                Geohash: <span className="font-bold text-utility-dark">S6JQU2</span> (Distrito Sul)
              </p>
            </div>
            <button
               onClick={() => setIsDialogOpen(true)}
               className="flex items-center gap-2 rounded border border-utility-border bg-utility-bg px-4 py-2 text-xs font-bold transition-all hover:bg-white hover:shadow-sm"
               id="btn-trigger-dialog"
            >
              <Plus className="h-4 w-4" />
              Nova Ocorrência
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              {!isMapMode ? (
                <motion.div
                  key="feed"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-6"
                >
                  <OccurrenceFeed 
                    occurrences={occurrences} 
                    onConfirm={confirmOccurrence}
                    onSLA={simulateSLAContract}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="map"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full w-full"
                >
                  <OccurrenceMap occurrences={occurrences} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Right Sidebar - KPIs & Contract Stats */}
        <aside className="hidden flex-col bg-white p-6 md:flex border-l border-utility-border">
          <h3 className="mono-label mb-6">Métricas de Confiabilidade</h3>
          
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="rounded-lg border border-utility-border p-4 bg-white">
              <div className="text-[9px] font-bold opacity-50">TRUST (%)</div>
              <div className="text-xl font-bold mt-1">94.2%</div>
              <div className="mt-2 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-[94%]" />
              </div>
            </div>
            <div className="rounded-lg border border-utility-border p-4 bg-white">
              <div className="text-[9px] font-bold opacity-50">SLA BREACH</div>
              <div className="text-xl font-bold mt-1 text-red-500">08%</div>
              <div className="mt-2 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 w-[8%]" />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="text-[10px] font-bold mb-3">OMISSION INDEX (Heatmap)</div>
            <div className="h-32 w-full rounded-lg bg-gray-50 flex items-center justify-center border border-dashed border-gray-200">
               <div className="flex gap-2">
                 {[0.3, 0.8, 0.5, 0.4].map((op, i) => (
                   <div key={i} className="w-8 h-8 rounded bg-red-500/30" style={{ opacity: op }} />
                 ))}
               </div>
            </div>
            <p className="mt-3 text-[10px] text-center opacity-40 font-mono">
              Processamento em tempo real (Edge)
            </p>
          </div>

          <div className="mt-auto pt-6 border-t border-utility-border">
            <div className="text-[10px] font-bold mb-3 opacity-60">SIMULADOR SMART CONTRACT</div>
            <button
               onClick={() => {
                 const col = occurrences.find(o => o.status === 'collective');
                 if (col) simulateSLAContract(col.id);
                 else alert("Nenhum caso coletivo ativo para simulação.");
               }}
               className="w-full bg-red-600 text-white font-bold text-[10px] py-3 rounded uppercase tracking-widest hover:bg-red-700 transition-colors shadow-lg shadow-red-600/20"
            >
              Forçar SLA Breach
            </button>
            <p className="mt-4 text-[9px] text-center font-mono opacity-40">
              OPA Policy: min_conf {'>'} 0.85
            </p>
          </div>
        </aside>
      </main>

      {/* Footer - Minimal Connectivity Info */}
      <footer className="h-[40px] flex items-center justify-between border-t border-utility-border bg-white px-6 font-mono text-[9px] tracking-tighter shrink-0">
        <div className="flex gap-4">
          <span>NETWORK: <span className="text-blue-600 font-bold">CIVIC-CORE-L0</span></span>
          <span className="opacity-40">SYSTEM_STABILITY: 99.998%</span>
        </div>
        <div className="truncate max-w-[200px] opacity-40 uppercase">
          LEDGER_HASH: 0x82fb...a12c
        </div>
      </footer>

      <CreateOccurrenceDialog 
        isOpen={isDialogOpen} 
        onClose={() => setIsDialogOpen(false)}
        onCreate={createOccurrence}
      />
    </div>
  );
}

