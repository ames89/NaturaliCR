import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, User, List } from 'lucide-react';

interface TimelineEvent {
  id: string;
  title: string;
  start_year: number;
  end_year: number;
  category: string;
  description: string;
  achievements: string[];
  image_url?: string;
}

interface TimelineProps {
  events: TimelineEvent[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.3 }
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

export const Timeline = ({ events }: TimelineProps) => {
  // Ordenar eventos cronológicamente
  const sortedEvents = [...events].sort((a, b) => a.start_year - b.start_year);

  return (
    <div className="relative py-12 container mx-auto px-4 max-w-5xl">
      {/* Línea central */}
      <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-green-500/0 via-green-500/50 to-green-500/0 hidden md:block" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="space-y-12"
      >
        {sortedEvents.map((event, index) => {
          const isEven = index % 2 === 0;

          return (
            <motion.div
              key={event.id}
              variants={itemVariants}
              className={`flex flex-col md:flex-row items-center justify-between w-full ${isEven ? 'md:flex-row-reverse' : ''} gap-8 relative group`}
            >
              {/* Punto en la línea de tiempo */}
              <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-green-600 rounded-full border-4 border-white shadow-md z-10 hidden md:block group-hover:scale-125 transition-transform duration-300" />
              
              {/* Espacio vacío para alternar lados */}
              <div className="hidden md:block w-5/12" />

              {/* Tarjeta de contenido */}
              <div className="w-full md:w-5/12 bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-shadow duration-300 border border-slate-100 flex flex-col gap-4">
                {/* Header: Años y Categoría */}
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="flex items-center gap-1 text-green-700 bg-green-50 px-3 py-1 rounded-full">
                    <Calendar size={14} />
                    {event.start_year} - {event.end_year}
                  </span>
                  <span className="text-slate-500 uppercase tracking-widest text-xs">{event.category}</span>
                </div>
                
                {/* Título e Imagen */}
                <div className="flex items-start gap-4">
                  {event.image_url && (
                    <img 
                      src={event.image_url} 
                      alt={event.title} 
                      className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                    />
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 leading-tight group-hover:text-green-700 transition-colors">
                      {event.title}
                    </h3>
                  </div>
                </div>

                {/* Descripción */}
                <p className="text-slate-600 text-sm leading-relaxed border-l-2 border-green-100 pl-3 italic">
                  {event.description}
                </p>

                {/* Logros */}
                {event.achievements && event.achievements.length > 0 && (
                  <div className="mt-2 bg-slate-50 rounded-xl p-4 border border-slate-100/50">
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                      <List size={14} className="text-green-600" />
                      Logros Destacados
                    </h4>
                    <ul className="space-y-1.5 list-none">
                      {event.achievements.map((achievement, idx) => (
                        <li key={idx} className="text-sm text-slate-600 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-green-500 before:font-bold">
                          {achievement}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};
