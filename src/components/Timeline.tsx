import { motion, type Variants } from 'framer-motion';
import { Calendar, List } from 'lucide-react';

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

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.3 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export const Timeline = ({ events }: TimelineProps) => {
  // Ordenar eventos cronológicamente
  const sortedEvents = [...events].sort((a, b) => a.start_year - b.start_year);

  return (
    <div className="relative container mx-auto max-w-5xl px-4 py-12">
      {/* Línea central */}
      <div className="absolute left-1/2 hidden h-full w-1 -translate-x-1/2 transform bg-gradient-to-b from-green-500/0 via-green-500/50 to-green-500/0 md:block" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
        className="space-y-12"
      >
        {sortedEvents.map((event, index) => {
          const isEven = index % 2 === 0;

          return (
            <motion.div
              key={event.id}
              variants={itemVariants}
              className={`flex w-full flex-col items-center justify-between md:flex-row ${isEven ? 'md:flex-row-reverse' : ''} group relative gap-8`}
            >
              {/* Punto en la línea de tiempo */}
              <div className="absolute top-1/2 left-1/2 z-10 hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 transform rounded-full border-4 border-white bg-green-600 shadow-md transition-transform duration-300 group-hover:scale-125 md:block" />

              {/* Espacio vacío para alternar lados */}
              <div className="hidden w-5/12 md:block" />

              {/* Tarjeta de contenido */}
              <div className="flex w-full flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-lg md:w-5/12">
                {/* Header: Años y Categoría */}
                <div className="flex items-center justify-between text-sm font-medium">
                  <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-green-700">
                    <Calendar size={14} />
                    {event.start_year} - {event.end_year}
                  </span>
                  <span className="text-xs tracking-widest text-slate-500 uppercase">
                    {event.category}
                  </span>
                </div>

                {/* Título e Imagen */}
                <div className="flex items-start gap-4">
                  {event.image_url && (
                    <img
                      src={event.image_url}
                      alt={event.title}
                      className="h-16 w-16 shrink-0 rounded-full border-2 border-white object-cover shadow-sm"
                    />
                  )}
                  <div>
                    <h3 className="text-xl leading-tight font-bold text-slate-800 transition-colors group-hover:text-green-700">
                      {event.title}
                    </h3>
                  </div>
                </div>

                {/* Descripción */}
                <p className="border-l-2 border-green-100 pl-3 text-sm leading-relaxed text-slate-600 italic">
                  {event.description}
                </p>

                {/* Logros */}
                {event.achievements && event.achievements.length > 0 && (
                  <div className="mt-2 rounded-xl border border-slate-100/50 bg-slate-50 p-4">
                    <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <List size={14} className="text-green-600" />
                      Logros Destacados
                    </h4>
                    <ul className="list-none space-y-1.5">
                      {event.achievements.map((achievement, idx) => (
                        <li
                          key={idx}
                          className="relative pl-4 text-sm text-slate-600 before:absolute before:left-0 before:font-bold before:text-green-500 before:content-['•']"
                        >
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
