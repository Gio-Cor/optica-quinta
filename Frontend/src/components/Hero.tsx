import React from 'react';
import { motion } from 'motion/react';
import { ChevronRight, MessageCircle, Camera, MapPin, Sparkles } from 'lucide-react';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

interface HeroProps {
  onExploreCatalog: () => void;
  whatsappNumber: string;
  whatsappMessage?: string;
}

export const Hero = ({ onExploreCatalog, whatsappNumber, whatsappMessage }: HeroProps) => {
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    whatsappMessage || DEFAULT_WHATSAPP_MESSAGE
  );

  return (
    <section id="home-section" className="relative pt-32 pb-20 px-6 overflow-hidden bg-gradient-to-br from-[#F9F6FE] via-white to-[#F4EFFF]">
      <div className="absolute top-20 -right-32 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -left-32 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="inline-flex items-center gap-2 bg-accent/10 text-accent uppercase tracking-[0.25em] text-[11px] font-bold px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Especialistas Rodenstock
          </span>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-serif leading-[1.02] mb-6 text-ink">
            Encuentra tus <br />
            lentes ideales, <br />
            <span className="italic text-accent">asesoría directa.</span>
          </h1>

          <p className="text-base sm:text-lg text-ink/65 mb-8 max-w-lg leading-relaxed">
            Explora nuestro catálogo de armazones y accesorios, pruébatelos virtualmente con nuestra cámara AR y consulta disponibilidad al instante directamente con un vendedor por WhatsApp.
          </p>

          <div className="flex flex-wrap gap-4 mb-10">
            <button
              type="button"
              onClick={onExploreCatalog}
              className="bg-accent text-white px-8 py-4 rounded-full hover:bg-accent/90 transition-all flex items-center gap-2 group shadow-lg shadow-accent/25 font-semibold text-sm hover:-translate-y-0.5"
            >
              Ver Catálogo <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] text-white px-8 py-4 rounded-full hover:bg-[#1ebe5d] transition-all flex items-center gap-2 shadow-lg shadow-[#25D366]/25 font-semibold text-sm hover:-translate-y-0.5"
              >
                <MessageCircle className="w-4 h-4" />
                Consultar por WhatsApp
              </a>
            ) : (
              <a
                href="https://www.rodenstock.cl/"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-ink/20 px-8 py-4 rounded-full hover:border-ink transition-colors inline-block text-center text-sm font-semibold"
              >
                Sobre Rodenstock
              </a>
            )}
          </div>

          <div className="flex flex-wrap gap-6 pt-6 border-t border-ink/10 text-xs font-semibold text-ink/60">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-accent" />
              <span>Probador Virtual AR</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>Atención directa WhatsApp</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-accent" />
              <span>3 Sucursales en la V Región</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9 }}
          className="relative"
        >
          <div className="aspect-[4/5] rounded-[40px] overflow-hidden shadow-2xl border-8 border-white">
            <img
              src="/man_glasses_hud.png"
              alt="Hombre con lentes y tecnología óptica"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 -left-4 sm:-left-8 bg-white/95 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-ink/5 max-w-xs">
            <p className="font-serif italic text-xl text-ink mb-1">"La visión es el arte de ver lo invisible."</p>
            <p className="text-[11px] uppercase tracking-widest text-accent font-bold">Ópticas Quinta · Quilpué</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
