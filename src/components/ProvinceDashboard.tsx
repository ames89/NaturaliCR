import { useState } from 'react';
import { InteractiveMap } from './InteractiveMap';
import { type Province as MapProvince } from './Map/provinces';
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

  const handleProvinceSelect = (mapProvince: MapProvince) => {
    // Intentar encontrar la provincia en los datos de Supabase usando el nombre
    // El mapa envía { name: 'San José', ... }
    const found = provinces?.find((p) => p.name === mapProvince.name);

    if (found) {
      setSelectedProvince(found);
    } else {
      // Fallback si no hay datos en DB aún
      setSelectedProvince({
        id: 'temp',
        name: mapProvince.name,
        limits_text: 'Información pendiente de agregar en la base de datos.',
        cantons_list: [],
        image_url: undefined,
      });
    }
  };

  return (
    <div className="relative w-full">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div className="bg-opacity-80 rounded-3xl border border-slate-100/50 bg-white p-6 shadow-xl backdrop-blur-xl lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold text-slate-800">
            <MapPin className="text-green-600" />
            Explora Costa Rica
          </h2>
          <p className="mb-6 text-slate-500">
            Selecciona una provincia en el mapa para ver sus detalles.
          </p>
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
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="sticky top-4 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-2xl"
              >
                <div className="relative h-48 bg-green-100">
                  {selectedProvince.image_url ? (
                    <img
                      src={selectedProvince.image_url}
                      alt={selectedProvince.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-green-50 text-green-300">
                      <span className="text-6xl font-black opacity-20">
                        {selectedProvince.name[0]}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={() => setSelectedProvince(null)}
                    className="absolute top-4 right-4 rounded-full bg-white/80 p-2 text-slate-800 shadow-sm backdrop-blur-sm transition-all hover:bg-white"
                  >
                    <X size={20} />
                  </button>
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-slate-900/80 to-transparent p-4">
                    <h3 className="text-3xl font-bold text-white shadow-sm">
                      {selectedProvince.name}
                    </h3>
                  </div>
                </div>

                <div className="space-y-6 p-6">
                  <div>
                    <h4 className="mb-2 text-sm font-bold tracking-wider text-green-700 uppercase">
                      Límites
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {selectedProvince.limits_text}
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 text-sm font-bold tracking-wider text-green-700 uppercase">
                      Cantones ({selectedProvince.cantons_list?.length || 0})
                    </h4>
                    <div className="custom-scrollbar max-h-48 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="flex flex-wrap gap-2">
                        {selectedProvince.cantons_list?.map((canton, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-slate-100 bg-white px-2 py-1 text-xs text-slate-600 shadow-sm"
                          >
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
                className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-slate-400"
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
