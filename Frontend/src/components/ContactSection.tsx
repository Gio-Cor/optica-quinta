import React from 'react';
import { MapPin, Clock, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE, formatWhatsAppNumber } from '../utils/whatsapp';

interface ContactSectionProps {
  whatsappNumber: string;
  whatsappMessage?: string;
}

export const ContactSection = ({ whatsappNumber, whatsappMessage }: ContactSectionProps) => {
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    whatsappMessage || DEFAULT_WHATSAPP_MESSAGE
  );

  return (
    <section id="contact-section" className="py-24 px-6 bg-gradient-to-b from-white to-[#F4EFFF]/60">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="text-accent uppercase tracking-[0.25em] text-xs font-bold mb-3 block">
            Dónde encontrarnos
          </span>
          <h2 className="text-4xl sm:text-5xl font-serif mb-8 text-ink">Visítanos en nuestras sucursales</h2>

          <div className="space-y-6">
            <div className="flex items-start gap-4 bg-white p-6 rounded-3xl shadow-sm border border-ink/5">
              <div className="p-3.5 bg-accent/10 rounded-2xl shrink-0">
                <MapPin className="text-accent w-5 h-5" />
              </div>
              <div className="space-y-3">
                <h4 className="font-bold text-ink">Nuestras Sucursales</h4>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <h5 className="font-bold text-[11px] uppercase tracking-wider text-accent">Quilpué</h5>
                    <p className="text-ink/60 text-xs mt-0.5">Manuel Bulnes 920, Local 3</p>
                  </div>
                  <div>
                    <h5 className="font-bold text-[11px] uppercase tracking-wider text-accent">Concón</h5>
                    <p className="text-ink/60 text-xs mt-0.5">Av. Manantiales 945</p>
                  </div>
                  <div>
                    <h5 className="font-bold text-[11px] uppercase tracking-wider text-accent">Quintero</h5>
                    <p className="text-ink/60 text-xs mt-0.5">Cabo Ortiz 149</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4 bg-white p-6 rounded-3xl shadow-sm border border-ink/5">
              <div className="p-3.5 bg-accent/10 rounded-2xl shrink-0">
                <Clock className="text-accent w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-ink mb-1">Horario de Atención</h4>
                <p className="text-ink/60 text-sm">Lunes a Viernes: 09:30 - 18:30<br />Sábados: 10:00 - 14:00</p>
              </div>
            </div>

            {whatsappUrl && (
              <div className="bg-[#25D366]/10 border border-[#25D366]/25 p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-ink text-base">¿Tienes dudas o buscas un modelo?</h4>
                  <p className="text-ink/65 text-sm mt-0.5">
                    Escríbenos directamente a nuestro WhatsApp: <span className="font-semibold text-ink">{formatWhatsAppNumber(whatsappNumber)}</span>
                  </p>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#1ebe5d] text-white px-6 py-3.5 rounded-full font-bold text-sm flex items-center justify-center gap-2 shrink-0 shadow-md transition-all hover:-translate-y-0.5"
                >
                  <MessageCircle className="w-5 h-5" />
                  Ir a WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="h-[460px] rounded-[40px] overflow-hidden border-8 border-white shadow-2xl relative">
          <img
            src="/storefront.jpg"
            alt="Fachada Ópticas Quinta"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
};
