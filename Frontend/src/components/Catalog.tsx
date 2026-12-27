import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Camera, MessageCircle, Search, Eye } from 'lucide-react';
import { Product } from '../types';
import { api } from '../services/api';
import { buildWhatsAppUrl, buildProductWhatsAppMessage } from '../utils/whatsapp';

interface CatalogProps {
  onTryOn: (p: Product) => void;
  onViewDetail: (p: Product) => void;
  whatsappNumber: string;
}

export const Catalog = ({ onTryOn, onViewDetail, whatsappNumber }: CatalogProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'todos' | 'lente' | 'accesorio'>('todos');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const productos = await api.getProducts();
        setProducts(productos);
      } catch (error) {
        console.error('Error cargando catálogo:', error);
      } finally {
        setLoading(false);
      }
    };

    cargarProductos();
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchesCategory = activeFilter === 'todos' || p.category === activeFilter;
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !term ||
      p.name.toLowerCase().includes(term) ||
      p.brand.toLowerCase().includes(term) ||
      (p.description || '').toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <section id="catalog-section" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto text-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-ink/50 text-sm">Cargando catálogo...</p>
        </div>
      </section>
    );
  }

  return (
    <section id="catalog-section" className="py-24 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-6">
          <div>
            <span className="text-accent uppercase tracking-[0.25em] text-xs font-bold mb-2 block">
              Colección
            </span>
            <h2 className="text-4xl sm:text-5xl font-serif mb-2 text-ink">Nuestro Catálogo</h2>
            <p className="text-ink/60 max-w-xl">
              Explora nuestros armazones y accesorios. Consulta disponibilidad y asesoría personalizada directamente con un vendedor por WhatsApp.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
            <div className="relative">
              <Search className="w-4 h-4 text-ink/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar modelo o marca..."
                className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-full border border-ink/10 bg-[#FAF9FC] text-sm focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { id: 'todos', label: 'Todos' },
                { id: 'lente', label: 'Lentes' },
                { id: 'accesorio', label: 'Accesorios' },
              ].map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id as 'todos' | 'lente' | 'accesorio')}
                  className={`px-5 py-2.5 rounded-full border text-xs uppercase tracking-wider font-bold transition-all whitespace-nowrap ${
                    activeFilter === filter.id
                      ? 'border-accent bg-accent text-white shadow-sm'
                      : 'border-ink/10 text-ink/70 hover:border-accent hover:text-accent'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-[#FAF9FC] rounded-3xl border border-ink/5">
            <p className="text-ink/50 font-medium">No encontramos productos que coincidan con tu búsqueda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product) => {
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
                  key={product.id}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="group bg-white rounded-3xl border border-ink/10 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col cursor-pointer"
                  onClick={() => onViewDetail(product)}
                >
                  <div className="aspect-square bg-[#F8F6FC] relative overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />

                    <div className="absolute top-3.5 left-3.5">
                      <span className="bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold text-ink shadow-sm">
                        {product.brand}
                      </span>
                    </div>

                    {product.is_featured && (
                      <div className="absolute top-3.5 right-3.5 z-10">
                        <span className="bg-accent text-white shadow-md px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold">
                          Destacado
                        </span>
                      </div>
                    )}

                    {product.discount_percent && product.discount_percent > 0 ? (
                      <div className="absolute bottom-3.5 left-3.5">
                        <span className="bg-red-500 text-white shadow-md px-2.5 py-1 rounded-full text-xs font-bold">
                          -{product.discount_percent}%
                        </span>
                      </div>
                    ) : null}

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTryOn(product);
                        }}
                        className="bg-white text-ink p-3.5 rounded-full hover:bg-accent hover:text-white transition-all shadow-lg"
                        title="Pruébatelos virtualmente"
                      >
                        <Camera className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewDetail(product);
                        }}
                        className="bg-white text-ink p-3.5 rounded-full hover:bg-accent hover:text-white transition-all shadow-lg"
                        title="Ver detalle"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h3 className="font-serif text-xl leading-tight text-ink">{product.name}</h3>
                      <span
                        className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 ${
                          hasStock
                            ? 'bg-green-100 text-green-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {hasStock ? 'Disponible' : 'Consultar'}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2 mb-2">
                      <p className="text-accent font-bold text-lg">
                        ${discountedPrice.toLocaleString('es-CL')}
                      </p>
                      {product.discount_percent && product.discount_percent > 0 ? (
                        <p className="text-xs text-ink/40 line-through">
                          ${product.price.toLocaleString('es-CL')}
                        </p>
                      ) : null}
                      <span className="text-[10px] text-ink/40 ml-auto">Precio ref.</span>
                    </div>

                    <p className="text-xs text-ink/55 line-clamp-2 mb-5 flex-1">
                      {product.description}
                    </p>

                    <div className="flex gap-2 mt-auto">
                      {whatsappUrl ? (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 bg-[#25D366] hover:bg-[#1ebe5d] text-white py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                          WhatsApp
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewDetail(product);
                          }}
                          className="flex-1 bg-ink/10 text-ink/60 py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5"
                        >
                          Ver detalles
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTryOn(product);
                        }}
                        className="border border-ink/15 hover:border-accent hover:text-accent text-ink/70 py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center transition-colors"
                        title="Probador virtual AR"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
