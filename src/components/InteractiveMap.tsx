import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Definición de provincias. NOTA: Debes reemplazar los 'd' paths con los reales de un SVG de Costa Rica.
const PROVINCES = [
  { id: 'sj', name: 'San José', path: 'M 10 10 L 90 10 L 90 90 L 10 90 Z', color: '#68D391' },
  { id: 'al', name: 'Alajuela', path: 'M 100 10 L 180 10 L 180 90 L 100 90 Z', color: '#F6AD55' },
  { id: 'ca', name: 'Cartago', path: 'M 190 10 L 270 10 L 270 90 L 190 90 Z', color: '#63B3ED' },
  { id: 'he', name: 'Heredia', path: 'M 10 100 L 90 100 L 90 180 L 10 180 Z', color: '#F6E05E' },
  { id: 'gu', name: 'Guanacaste', path: 'M 100 100 L 180 100 L 180 180 L 100 180 Z', color: '#B794F4' },
  { id: 'pu', name: 'Puntarenas', path: 'M 190 100 L 270 100 L 270 180 L 190 180 Z', color: '#FC8181' },
  { id: 'li', name: 'Limón', path: 'M 280 10 L 360 10 L 360 90 L 280 90 Z', color: '#4FD1C5' },
];

export const InteractiveMap = ({ onProvinceSelect }: { onProvinceSelect: (province: any) => void }) => {
  const [hoveredProvince, setHoveredProvince] = useState<string | null>(null);

  return (
    <div className="relative w-full max-w-4xl mx-auto aspect-[4/3] bg-blue-50/50 rounded-2xl p-4 shadow-lg overflow-hidden border border-blue-100">
      <svg
        viewBox="0 0 500 300" // Ajusta según tu SVG real
        className="w-full h-full drop-shadow-xl"
        preserveAspectRatio="xMidYMid meet"
      >
        <AnimatePresence>
          {PROVINCES.map((province) => (
            <motion.path
              key={province.id}
              d={province.path}
              className="cursor-pointer transition-colors duration-300 ease-out"
              fill={hoveredProvince === province.id ? province.color : '#CBD5E1'} // Color base suave
              stroke="#FFFFFF"
              strokeWidth="2"
              onMouseEnter={() => setHoveredProvince(province.id)}
              onMouseLeave={() => setHoveredProvince(null)}
              onClick={() => onProvinceSelect(province)}
              whileHover={{ scale: 1.02, zIndex: 10 }}
              initial={{ opacity: 0, pathLength: 0 }}
              animate={{ opacity: 1, pathLength: 1 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          ))}
        </AnimatePresence>
      </svg>
      
      {hoveredProvince && (
        <motion.div
          className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-md pointer-events-none border border-slate-200"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <span className="text-sm font-semibold text-slate-700">
            {PROVINCES.find(p => p.id === hoveredProvince)?.name}
          </span>
        </motion.div>
      )}
    </div>
  );
};
