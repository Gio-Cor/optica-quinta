import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, MessageCircle } from 'lucide-react';
import { Logo } from './Logo';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

interface NavbarProps {
  activeSection: string;
  onNavigate: (section: string) => void;
  whatsappNumber: string;
  whatsappMessage?: string;
}

export const Navbar = ({ activeSection, onNavigate, whatsappNumber, whatsappMessage }: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { id: 'home', label: 'Inicio' },
    { id: 'catalog', label: 'Catálogo' },
    { id: 'contact', label: 'Sucursales' },
  ];

  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    whatsappMessage || DEFAULT_WHATSAPP_MESSAGE
  );

  return (
    <nav className="fixed w-full z-50 bg-accent/95 backdrop-blur-md text-white shadow-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <button
          type="button"
          className="flex items-center gap-3 cursor-pointer group text-left"
          onClick={() => onNavigate('home')}
        >
          <Logo className="w-11 h-11 text-white group-hover:rotate-12 transition-transform duration-500" />
          <div className="flex flex-col">
            <span className="text-lg font-sans font-bold tracking-tighter leading-none text-white">OPTICAS</span>
            <span className="text-lg font-sans font-bold tracking-tighter leading-none text-white">QUINTA</span>
            <span className="text-[10px] font-serif italic text-white/80 border-t border-white/30 mt-1">Su óptica</span>
          </div>
        </button>

        {/* Desktop Nav */}
        <div className="hidden md:flex gap-8 items-center">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`text-xs uppercase tracking-[0.2em] transition-colors pb-1 ${
                activeSection === link.id
                  ? 'text-white font-semibold border-b-2 border-white'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              {link.label}
            </button>
          ))}

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-5 py-2.5 rounded-full text-xs uppercase tracking-widest font-bold shadow-lg shadow-black/15 transition-all hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-3">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] text-white p-2 rounded-full shadow-md"
              aria-label="Consultar por WhatsApp"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
          )}
          <button
            type="button"
            className="text-white p-1"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Abrir menú"
          >
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-accent border-b border-white/10 overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              {links.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    onNavigate(link.id);
                    setIsOpen(false);
                  }}
                  className={`text-left text-lg font-serif ${
                    activeSection === link.id ? 'text-white font-semibold' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              ))}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="mt-2 flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 rounded-full text-sm font-bold"
                >
                  <MessageCircle className="w-4 h-4" />
                  Hablar por WhatsApp
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
