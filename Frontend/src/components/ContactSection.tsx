import React from 'react';
import { MapPin, Clock, MessageCircle, Navigation, LocateFixed } from 'lucide-react';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE, formatWhatsAppNumber } from '../utils/whatsapp';

interface ContactSectionProps {
  whatsappNumber: string;
  whatsappMessage?: string;
}

interface Branch {
  name: string;
  location: string;
  specialty: string;
  address: string;
  hours: string;
  image: string;
  mapsUrl: string;
  wazeUrl: string;
}

const BRANCHES: Branch[] = [
  {
    name: 'Sucursal Quilpué',
    location: 'Quilpué, Región de Valparaíso',
    specialty: 'Especialistas Rodenstock · Asesoría óptica',
    address: 'Manuel Bulnes 920, Local 3, Quilpué',
    hours: 'Lun a Vie: 09:30 - 18:30 | Sáb: 10:00 - 14:00',
    image: '/storefront.jpg',
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Manuel Bulnes 920, Local 3, Quilpué, Chile')}`,
    wazeUrl: `https://waze.com/ul?q=${encodeURIComponent('Manuel Bulnes 920, Quilpué, Chile')}&navigate=yes`,
  },
  {
    name: 'Sucursal Concón',
    location: 'Concón, Región de Valparaíso',
    specialty: 'Especialistas Rodenstock · Asesoría óptica',
    address: 'Av. Manantiales 945, Concón',
    hours: 'Lun a Vie: 09:30 - 18:30 | Sáb: 10:00 - 14:00',
    image: '/storefront.jpg',
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Av. Manantiales 945, Concón, Chile')}`,
    wazeUrl: `https://waze.com/ul?q=${encodeURIComponent('Av. Manantiales 945, Concón, Chile')}&navigate=yes`,
  },
  {
    name: 'Sucursal Quintero',
    location: 'Quintero, Región de Valparaíso',
    specialty: 'Especialistas Rodenstock · Asesoría óptica',
    address: 'Cabo Ortiz 149, Quintero',
    hours: 'Lun a Vie: 09:30 - 18:30 | Sáb: 10:00 - 14:00',
    image: '/storefront.jpg',
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Cabo Ortiz 149, Quintero, Chile')}`,
    wazeUrl: `https://waze.com/ul?q=${encodeURIComponent('Cabo Ortiz 149, Quintero, Chile')}&navigate=yes`,
  },
];

export const ContactSection = ({ whatsappNumber, whatsappMessage }: ContactSectionProps) => {
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    whatsappMessage || DEFAULT_WHATSAPP_MESSAGE
  );

  return (
    <section id="contact-section" className="py-24 px-6 bg-gradient-to-b from-white to-[#F4EFFF]/60">
      <div className="max-w-7xl mx-auto">
        {/* Centered Header */}
        <div className="text-center mb-14">
          <h2 className="text-4xl sm:text-5xl font-sans font-bold tracking-tight text-ink mb-3">
            Nuestras <span className="font-serif italic font-normal text-accent">Sucursales</span>
          </h2>
          <p className="text-ink/60 text-base">
            Encuentra la sucursal más cercana.
          </p>
        </div>

        {/* 3-Column Branch Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {BRANCHES.map((branch) => (
            <article
              key={branch.name}
              className="bg-white rounded-[28px] border border-ink/10 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
            >
              {/* Branch Image */}
              <div className="h-52 w-full overflow-hidden bg-[#F4EFFF]">
                <img
                  src={branch.image}
                  alt={branch.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Card Body */}
              <div className="p-6 flex flex-col flex-1">
                {/* Title Row */}
                <div className="flex items-center gap-3.5 mb-5">
                  <div className="w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center shrink-0 shadow-sm shadow-accent/30">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-sans font-bold text-lg text-ink leading-tight">
                      {branch.name}
                    </h3>
                    <p className="text-xs font-medium text-accent mt-0.5">
                      {branch.location}
                    </p>
                  </div>
                </div>

                {/* Specialty Callout */}
                <div className="bg-accent-light border border-accent/15 rounded-2xl px-4 py-3 mb-5">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-ink/55 mb-0.5">
                    Especialidad
                  </span>
                  <p className="text-xs font-semibold text-accent">
                    {branch.specialty}
                  </p>
                </div>

                {/* Details */}
                <div className="space-y-4 mb-6 flex-1">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-ink/50">
                        Dirección
                      </span>
                      <p className="text-sm font-semibold text-ink mt-0.5 leading-snug">
                        {branch.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-ink/50">
                        Horario
                      </span>
                      <p className="text-sm font-semibold text-ink mt-0.5 leading-snug">
                        {branch.hours}
                      </p>
                    </div>
                  </div>

                  {whatsappUrl && (
                    <div className="flex items-start gap-3">
                      <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" />
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-ink/50">
                          WhatsApp
                        </span>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-semibold text-ink hover:text-[#1ebe5d] transition-colors mt-0.5 inline-block"
                        >
                          {formatWhatsAppNumber(whatsappNumber)}
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* Maps & Waze Pill Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-ink/5">
                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-ink/15 bg-white hover:border-accent hover:bg-accent-light hover:text-accent text-ink text-xs font-bold transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5 text-accent" />
                    Maps
                  </a>
                  <a
                    href={branch.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-ink/15 bg-white hover:border-accent hover:bg-accent-light hover:text-accent text-ink text-xs font-bold transition-colors"
                  >
                    <LocateFixed className="w-3.5 h-3.5 text-accent" />
                    Waze
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom Direct WhatsApp Banner */}
        {whatsappUrl && (
          <div className="mt-12 bg-white border border-accent/15 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-4xl mx-auto">
            <div>
              <h4 className="font-sans font-bold text-ink text-base">
                ¿Tienes dudas o buscas un modelo en particular?
              </h4>
              <p className="text-ink/60 text-sm mt-0.5">
                Escríbenos directamente a nuestro WhatsApp:{' '}
                <span className="font-semibold text-ink">{formatWhatsAppNumber(whatsappNumber)}</span>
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
    </section>
  );
};
