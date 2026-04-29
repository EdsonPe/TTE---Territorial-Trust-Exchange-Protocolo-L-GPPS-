import { Occurrence, OccurrenceStatus } from '../types/tte';
import { CheckCircle2, AlertCircle, Users, Clock, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';

interface FeedProps {
  occurrences: Occurrence[];
  onConfirm: (id: string, lat: number, lon: number) => Promise<void>;
  onSLA: (id: string) => Promise<void>;
}

export function OccurrenceFeed({ occurrences, onConfirm, onSLA }: FeedProps) {
  const handleConfirm = async (id: string) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => onConfirm(id, pos.coords.latitude, pos.coords.longitude),
      (err) => alert("Habilite o GPS para testemunhar.")
    );
  };

  const getStatusStyle = (status: OccurrenceStatus) => {
    switch (status) {
      case OccurrenceStatus.COLLECTIVE: return 'bg-blue-100 text-blue-600 border-blue-600';
      case OccurrenceStatus.BREACHED: return 'bg-red-100 text-red-600 border-red-600';
      default: return 'bg-amber-100 text-amber-600 border-amber-600';
    }
  };

  if (occurrences.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-utility-text/40">
        <Clock className="mb-4 h-12 w-12" />
        <p className="font-mono text-xs uppercase tracking-widest">Nenhuma atividade territorial detectada.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {occurrences.map((occ) => (
        <motion.div
          layout
          key={occ.id}
          className={`relative border border-utility-border bg-utility-panel p-6 shadow-sm transition-all hover:bg-gray-50 flex flex-col md:flex-row md:items-start md:justify-between gap-4`}
          style={{ borderLeft: `6px solid ${occ.status === OccurrenceStatus.COLLECTIVE ? '#2563EB' : occ.status === OccurrenceStatus.BREACHED ? '#EF4444' : '#F59E0B'}` }}
        >
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getStatusStyle(occ.status)}`}>
                {occ.status}
              </span>
              <span className="font-mono text-[10px] opacity-40">
                {formatDistanceToNow(occ.timestamp, { addSuffix: true, locale: ptBR })}
              </span>
            </div>

            <h3 className="mb-2 text-xl font-bold leading-tight tracking-tight uppercase">{occ.type}</h3>
            <p className="font-sans text-sm leading-relaxed text-utility-text/70 mb-4">
              {occ.description}
            </p>

            <div className="flex flex-wrap gap-4 items-center mt-auto">
              <div className="flex flex-col">
                <span className="font-mono text-[9px] uppercase opacity-40 mb-1">Confiança / Witness (3/5)</span>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 w-32 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-utility-dark transition-all duration-700" 
                      style={{ width: `${occ.confidence * 100}%` }} 
                    />
                  </div>
                  <span className="font-mono text-[10px] font-bold">{Math.round(occ.confidence * 100)}%</span>
                </div>
              </div>
              
              <div className="font-mono text-[10px] opacity-50 hidden sm:block">
                #HASH: {occ.hash.slice(0, 8)}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 shrink-0 md:w-48">
            <button
               onClick={() => handleConfirm(occ.id)}
               className="flex items-center justify-center gap-2 rounded border border-blue-200 bg-blue-50 py-3 px-4 font-bold text-blue-600 transition-all hover:bg-blue-600 hover:text-white text-[11px] uppercase tracking-wider"
            >
              Testemunhar
              <ArrowRight className="h-4 w-4" />
            </button>
            
            {occ.status === OccurrenceStatus.COLLECTIVE && (
              <button
                onClick={() => onSLA(occ.id)}
                className="flex items-center justify-center gap-2 rounded border border-red-200 bg-red-50 py-3 px-4 font-bold text-red-600 transition-all hover:bg-red-600 hover:text-white text-[11px] uppercase tracking-wider"
              >
                Forçar SLA
              </button>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
