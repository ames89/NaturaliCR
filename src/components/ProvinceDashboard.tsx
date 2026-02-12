import React, { useState } from 'react';
import { InteractiveMap } from './InteractiveMap';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin } from 'lucide-react';

interface Province {
  id: string; // db id
  name: string;
  limits_text: string;
  cantons_list: string[];
  image_url?: string;
}

interface DashboardProps {
  provinces: Province[] | null;
}

export const ProvinceDashboard = ({ provinces }: DashboardProps) => {
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);

  const handleProvinceSelect = (mapProvince: any) => {
    // Intentar encontrar la provincia en los datos de Supabase usando el nombre
    // El mapa envía { name: 'San José', ... }
    const found = provinces?.find(p => p.name === mapProvince.name);
    
    if (found) {
      setSelectedProvince(found);
    } else {
      // Fallback si no hay datos en DB aún
      setSelectedProvince({
        id: 'temp',
        name: mapProvince.name,
        limits_text: 'Información pendiente de agregar en la base de datos.',
        cantons_list: [],
        image_url: null
      });
    }
  };

  return (
    <div className="relative w-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-6 border border-slate-100/50 backdrop-blur-xl bg-opacity-80">
           <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
             <MapPin className="text-green-600" />
             Explora Costa Rica
           </h2>
           <p className="text-slate-500 mb-6">Selecciona una provincia en el mapa para ver sus detalles.</p>
           <InteractiveMap onProvinceSelect={handleProvinceSelect} />
        </div>

        <div className="lg:col-span-1">
          <AnimatePresence mode="wait">
            {selectedProvince ? (
              <motion.div
                key={selectedProvince.name}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 sticky top-4"
              >
                <div className="relative h-48 bg-green-100">
                  {selectedProvince.image_url ? (
                    <img 
                      src={selectedProvince.image_url} 
                      alt={selectedProvince.name} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-green-50 text-green-300">
                      <span className="text-6xl font-black opacity-20">{selectedProvince.name[0]}</span>
                    </div>
                  )}
                  <button 
                    onClick={() => setSelectedProvince(null)}
                    className="absolute top-4 right-4 bg-white/80 hover:bg-white text-slate-800 p-2 rounded-full backdrop-blur-sm transition-all shadow-sm"
                  >
                    <X size={20} />
                  </button>
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-slate-900/80 to-transparent p-4">
                    <h3 className="text-3xl font-bold text-white shadow-sm">{selectedProvince.name}</h3>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-green-700 uppercase tracking-wider mb-2">Límites</h4>
                    <p className="text-slate-600 leading-relaxed text-sm">
                      {selectedProvince.limits_text}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-green-700 uppercase tracking-wider mb-2">
                      Cantones ({selectedProvince.cantons_list?.length || 0})
                    </h4>
                    <div className="bg-slate-50 rounded-xl p-3 max-h-48 overflow-y-auto custom-scrollbar border border-slate-100">
                      <div className="flex flex-wrap gap-2">
                        {selectedProvince.cantons_list?.map((canton, idx) => (
                           <span key={idx} className="bg-white text-slate-600 px-2 py-1 rounded-md text-xs shadow-sm border border-slate-100">
                             {canton}
                           </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 text-slate-400 p-8 text-center"
              >
                <MapPin size={48} className="mb-4 opacity-50" />
                <p className="text-lg font-medium">Selecciona una provincia</p>
                <p className="text-sm">Toca el mapa para ver información detallada.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
