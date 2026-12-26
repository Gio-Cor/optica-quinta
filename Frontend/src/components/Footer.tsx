import React from 'react';
import { Instagram, MapPin, MessageCircle } from 'lucide-react';
import { Logo } from './Logo';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE, formatWhatsAppNumber } from '../utils/whatsapp';

interface FooterProps {
  onNavigate?: (section: string) => void;
  whatsappNumber?: string;
  whatsappMessage?: string;
}

export const Footer = ({ onNavigate, whatsappNumber = '', whatsappMessage }: FooterProps) => {
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    whatsappMessage || DEFAULT_WHATSAPP_MESSAGE
  );

  return (
    <footer className="bg-ink text-paper/60 py-16 px-6">
      <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <button
            type="button"
            className="flex items-center gap-3 mb-6 text-white group cursor-pointer text-left"
            onClick={() => {
              if (onNavigate) onNavigate('home');
            }}
          >
            <Logo className="w-11 h-11 text-accent" />
            <div className="flex flex-col">
              <span className="text-xl font-sans font-bold tracking-tighter leading-none text-white">OPTICAS</span>
              <span className="text-xl font-sans font-bold tracking-tighter leading-none text-white">QUINTA</span>
            </div>
          </button>
          <p className="max-w-md mb-6 text-sm leading-relaxed">
            Pasión por la salud visual. Especialistas Rodenstock en Quilpué, Concón y Quintero,
            llevando la mejor tecnología alemana a tus ojos.
          </p>
          <div className="flex gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full border border-paper/15 flex items-center justify-center hover:border-paper hover:text-white transition-colors"
              aria-label="Instagram"
            >
              <Instagram className="w-5 h-5" />
            </a>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-[#25D366]/40 text-[#25D366] flex items-center justify-center hover:bg-[#25D366] hover:text-white transition-colors"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>

        <div>
          <h5 className="text-paper font-bold mb-4 uppercase tracking-widest text-xs">Navegación</h5>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button type="button" onClick={() => onNavigate?.('home')} className="hover:text-white transition-colors">
                Inicio
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate?.('catalog')} className="hover:text-white transition-colors">
                Catálogo
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate?.('contact')} className="hover:text-white transition-colors">
                Sucursales
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h5 className="text-paper font-bold mb-4 uppercase tracking-widest text-xs">Contacto</h5>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2 text-paper/80">
              <MapPin className="w-4 h-4 shrink-0 text-accent" />
              <span>Manuel Bulnes 920, Quilpué</span>
            </li>
            <li>contacto@opticaquinta.cl</li>
            {whatsappUrl && (
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#25D366] hover:underline font-semibold"
                >
                  <MessageCircle className="w-4 h-4" />
                  {formatWhatsAppNumber(whatsappNumber)}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-14 pt-8 border-t border-paper/10 text-center text-xs text-paper/40">
        © 2026 Ópticas Quinta. Todos los derechos reservados.
      </div>
    </footer>
  );
};
