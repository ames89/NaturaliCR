import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROVINCES } from './Map/provinces';

export const InteractiveMap = ({
  onProvinceSelect,
}: {
  onProvinceSelect: (province: any) => void;
}) => {
  const [hoveredProvince, setHoveredProvince] = useState<string | null>(null);

  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-4xl overflow-hidden rounded-2xl border border-blue-100 bg-blue-50/50 p-4 shadow-lg">
      <svg
        viewBox="0 0 500 300" // Ajusta según tu SVG real
        className="h-full w-full drop-shadow-xl"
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
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            />
          ))}
        </AnimatePresence>
      </svg>

      {hoveredProvince && (
        <motion.div
          className="pointer-events-none absolute top-4 right-4 rounded-lg border border-slate-200 bg-white/90 p-3 shadow-md backdrop-blur-sm"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <span className="text-sm font-semibold text-slate-700">
            {PROVINCES.find((p) => p.id === hoveredProvince)?.name}
          </span>
        </motion.div>
      )}
    </div>
  );
};
