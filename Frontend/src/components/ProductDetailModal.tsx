import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Camera, MessageCircle, CheckCircle2, Shield, MapPin } from 'lucide-react';
import { Product } from '../types';
import { buildWhatsAppUrl, buildProductWhatsAppMessage, formatWhatsAppNumber } from '../utils/whatsapp';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onTryOn: (p: Product) => void;
  whatsappNumber: string;
}

export const ProductDetailModal = ({
  product,
  onClose,
  onTryOn,
  whatsappNumber,
}: ProductDetailModalProps) => {
  const [show3D, setShow3D] = useState(!!product.model_3d);

  useEffect(() => {
    if (product.model_3d && !document.getElementById('model-viewer-script')) {
      const script = document.createElement('script');
      script.id = 'model-viewer-script';
      script.type = 'module';
      script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';
      document.head.appendChild(script);
    }
  }, [product.model_3d]);

  const hasStock = (product.stock ?? 0) > 0;
  const discountedPrice =
    product.discount_percent && product.discount_percent > 0
      ? Math.round(product.price * (1 - product.discount_percent / 100))
      : product.price;

  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    buildProductWhatsAppMessage(product)
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      className="fixed inset-0 z-[100] bg-white overflow-y-auto w-full h-full"
    >
      <div className="w-full max-w-7xl mx-auto bg-white pt-16 sm:pt-20 relative pb-20 px-6">
        <button
          type="button"
          onClick={onClose}
          className="fixed top-6 right-6 z-20 p-3 bg-white border border-ink/10 rounded-full hover:bg-ink hover:text-white transition-all shadow-md"
          aria-label="Cerrar detalle"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image / 3D Section */}
          <div className="flex flex-col items-center justify-center relative bg-[#F8F6FC] rounded-[36px] min-h-[380px] sm:min-h-[480px] p-8">
            {product.model_3d && (
              <div className="absolute top-6 left-6 flex bg-white/90 p-1 rounded-xl z-20 border border-ink/10 shadow-sm">
                <button
                  type="button"
                  onClick={() => setShow3D(false)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    !show3D ? 'bg-accent text-white shadow-sm' : 'text-ink/65 hover:text-ink'
                  }`}
                >
                  Imagen
                </button>
                <button
                  type="button"
                  onClick={() => setShow3D(true)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    show3D ? 'bg-accent text-white shadow-sm' : 'text-ink/65 hover:text-ink'
                  }`}
                >
                  Vista 3D
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onTryOn(product);
              }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-ink/85 text-white backdrop-blur-md px-6 py-3 rounded-full flex items-center gap-2 hover:bg-accent transition-colors text-xs uppercase tracking-wider font-bold shadow-xl z-10 whitespace-nowrap"
            >
              <Camera className="w-4 h-4" /> Probar Virtualmente
            </button>

            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="w-full max-w-lg aspect-[4/3] flex items-center justify-center"
            >
              {show3D && product.model_3d ? (
                // @ts-ignore
                <model-viewer
                  src={product.model_3d}
                  alt={product.name}
                  auto-rotate
                  camera-controls
                  shadow-intensity="1.5"
                  style={{ width: '100%', height: '100%', minHeight: '340px' }}
                  touch-action="pan-y"
                // @ts-ignore
                ></model-viewer>
              ) : (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain drop-shadow-2xl rounded-2xl"
                  referrerPolicy="no-referrer"
                />
              )}
            </motion.div>
          </div>

          {/* Details Section */}
          <div className="flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs font-bold tracking-[0.25em] uppercase text-accent">
                {product.brand}
              </span>
              {product.is_featured && (
                <span className="bg-accent/10 text-accent px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold">
                  Destacado
                </span>
              )}
              {product.discount_percent && product.discount_percent > 0 ? (
                <span className="bg-red-50 text-red-600 border border-red-100 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold">
                  -{product.discount_percent}% OFF
                </span>
              ) : null}
            </div>

            <h2 className="text-4xl sm:text-5xl font-serif text-ink mb-3">{product.name}</h2>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="text-ink/50 text-xs font-semibold">
                SKU: {product.id.toString().padStart(5, '0')}OQ
              </span>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  hasStock ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                }`}
              >
                {hasStock ? 'Disponible en tienda' : 'Consultar disponibilidad'}
              </span>
            </div>

            <p className="text-ink/70 text-sm sm:text-base leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Reference Price */}
            <div className="bg-[#FAF9FC] border border-ink/5 rounded-3xl p-6 mb-8 flex items-end justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-ink/50 block mb-1">
                  Precio Referencial
                </span>
                <p className="text-xs text-ink/55">
                  Confirma stock, cristales y valor final con nuestro vendedor por WhatsApp.
                </p>
              </div>
              <div className="text-right shrink-0 ml-4">
                {product.discount_percent && product.discount_percent > 0 ? (
                  <span className="block text-sm line-through text-ink/40 font-semibold">
                    ${product.price.toLocaleString('es-CL')}
                  </span>
                ) : null}
                <span className="text-3xl font-sans font-bold text-ink">
                  ${discountedPrice.toLocaleString('es-CL')}
                </span>
              </div>
            </div>

            {/* Info Badges */}
            <div className="space-y-4 mb-8 pb-8 border-b border-ink/10">
              {product.category === 'lente' && (
                <>
                  <div className="flex gap-3.5 items-center">
                    <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                    <div>
                      <p className="font-semibold text-sm text-ink">Compatible con cristales Rodenstock</p>
                      <p className="text-xs text-ink/60">Asesoría directa para adaptar cristales alemanes a tu receta.</p>
                    </div>
                  </div>
                  <div className="flex gap-3.5 items-center">
                    <Shield className="w-5 h-5 text-ink/70 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm text-ink">Garantía óptica y estética</p>
                      <p className="text-xs text-ink/60">Respaldo y ajuste personalizado en tienda física.</p>
                    </div>
                  </div>
                </>
              )}
              <div className="flex gap-3.5 items-center">
                <MapPin className="w-5 h-5 text-ink/70 shrink-0" />
                <div>
                  <p className="font-semibold text-sm text-ink">Retiro y atención en 3 sucursales</p>
                  <p className="text-xs text-ink/60">Quilpué, Concón y Quintero.</p>
                </div>
              </div>
            </div>

            {/* WhatsApp CTA */}
            {whatsappUrl ? (
              <div className="space-y-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white py-5 rounded-full font-bold text-base shadow-xl shadow-[#25D366]/25 transition-all flex items-center justify-center gap-3 hover:-translate-y-0.5"
                >
                  <MessageCircle className="w-6 h-6" />
                  <span>CONSULTAR CON EL VENDEDOR POR WHATSAPP</span>
                </a>
                <p className="text-center text-xs text-ink/50">
                  Te redirigiremos a WhatsApp ({formatWhatsAppNumber(whatsappNumber)}) con los datos de este modelo listos para enviar.
                </p>
              </div>
            ) : (
              <div className="w-full bg-amber-50 border border-amber-200 text-amber-800 p-5 rounded-2xl text-sm text-center font-medium">
                El número de WhatsApp del vendedor aún no ha sido configurado. Visítanos en nuestras sucursales de Quilpué, Concón o Quintero.
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
