import { useState } from 'react';
import { X, Camera, MapPin, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (type: any, description: string, lat: number, lon: number) => Promise<void>;
}

export function CreateOccurrenceDialog({ isOpen, onClose, onCreate }: DialogProps) {
  const [type, setType] = useState<any>('infrastructure');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await onCreate(type, description, pos.coords.latitude, pos.coords.longitude);
          setDescription('');
          onClose();
        } catch (err) {
          alert("Ocorreu um erro ao ancorar a evidência.");
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        alert("GPS necessário para prova de território.");
        setLoading(false);
      }
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141414]/90 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-md border border-utility-dark bg-utility-bg p-8 shadow-2xl"
          >
            <button onClick={onClose} className="absolute right-6 top-6 hover:rotate-90 transition-transform">
              <X className="h-5 w-5" />
            </button>

            <h2 className="mb-2 text-2xl font-bold uppercase tracking-tight">Nova Omissão</h2>
            <p className="mb-6 font-mono text-[10px] uppercase opacity-50">Registro Territorial L-GPPS</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="mb-2 block font-mono text-[10px] uppercase font-bold opacity-50">Categoria de Incidente</label>
                <div className="grid grid-cols-2 gap-2">
                  {['infrastructure', 'light', 'water', 'security'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`border border-utility-dark px-3 py-3 font-mono text-[10px] uppercase font-bold transition-all ${
                        type === t ? 'bg-utility-dark text-white' : 'bg-white hover:bg-utility-dark/5'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block font-mono text-[10px] uppercase font-bold opacity-50">Descrição Quantitativa</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="h-32 w-full border border-utility-dark bg-white p-4 font-sans text-sm focus:ring-1 focus:ring-utility-dark outline-none transition-shadow"
                  placeholder="Relate os fatos observados no território..."
                />
              </div>

              <div className="flex items-center gap-4 border border-utility-dark bg-utility-dark text-white p-3">
                <MapPin className="h-4 w-4 text-[#4ADE80]" />
                <span className="font-mono text-[9px] uppercase font-bold tracking-widest">Ancoragem GPS Ativa</span>
              </div>

              <button
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 bg-blue-600 py-4 font-mono text-xs uppercase font-bold tracking-widest text-white transition-all hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Ancorar no Ledger L0
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
