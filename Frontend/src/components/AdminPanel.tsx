import React, { useState, useEffect } from 'react';
import {
  Trash2, X, Edit2, Save, LayoutDashboard, Package, LogOut,
  Search, MessageCircle, Plus, ShieldAlert, ExternalLink, Sparkles, Tag, CheckCircle2, AlertCircle
} from 'lucide-react';
import { Product, User, SiteSettings } from '../types';
import { api } from '../services/api';
import { showAlert } from '../utils/swal';
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_MESSAGE,
  formatWhatsAppNumber,
  normalizeWhatsAppNumber,
} from '../utils/whatsapp';

interface AdminPanelProps {
  loggedInUser?: User | null;
  onLogout?: () => void;
  onSettingsUpdated?: (settings: SiteSettings) => void;
  onGoToSite?: () => void;
}

export const AdminPanel = ({
  loggedInUser,
  onLogout,
  onSettingsUpdated,
  onGoToSite,
}: AdminPanelProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [view, setView] = useState<'dashboard' | 'products' | 'whatsapp'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyFeatured, setShowOnlyFeatured] = useState(false);

  // WhatsApp settings state
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [whatsappMessage, setWhatsappMessage] = useState(DEFAULT_WHATSAPP_MESSAGE);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  // Products CRUD state
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState<{
    name: string;
    brand: string;
    price: number;
    image: string;
    description: string;
    stock: number;
    category: 'lente' | 'accesorio';
    ar_image: string;
    model_3d: string;
    is_featured: boolean;
    discount_percent: number;
  }>({
    name: '',
    brand: '',
    price: 0,
    image: '',
    description: '',
    stock: 0,
    category: 'lente',
    ar_image: '',
    model_3d: '',
    is_featured: false,
    discount_percent: 0,
  });

  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [editProductData, setEditProductData] = useState<Partial<Product>>({});

  // File upload states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editModelFile, setEditModelFile] = useState<File | null>(null);

  // Bulk actions state
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [bulkDiscountPercent, setBulkDiscountPercent] = useState<number>(0);

  const isAuthenticated = !!loggedInUser && loggedInUser.role === 'admin';

  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated]);

  const refreshData = async () => {
    try {
      const [p, s] = await Promise.all([
        api.getProducts().catch((err) => {
          console.error('Error cargando productos:', err);
          return [];
        }),
        api.getSiteSettings
          ? api.getSiteSettings().catch(() => ({
              whatsapp_number: '',
              whatsapp_message: DEFAULT_WHATSAPP_MESSAGE,
            }))
          : Promise.resolve({
              whatsapp_number: '',
              whatsapp_message: DEFAULT_WHATSAPP_MESSAGE,
            }),
      ]);
      setProducts(p);
      setWhatsappNumber(s.whatsapp_number || '');
      setWhatsappMessage(s.whatsapp_message || DEFAULT_WHATSAPP_MESSAGE);
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  };

  const handleSaveWhatsAppSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError('');

    const digits = normalizeWhatsAppNumber(whatsappNumber);
    if (digits.length < 8) {
      setSettingsError('Ingresa un número válido con código de país (ej: 56912345678).');
      return;
    }

    setSavingSettings(true);
    try {
      const updated = await api.updateSiteSettings({
        whatsapp_number: digits,
        whatsapp_message: whatsappMessage.trim() || DEFAULT_WHATSAPP_MESSAGE,
      });
      setWhatsappNumber(updated.whatsapp_number);
      setWhatsappMessage(updated.whatsapp_message);
      onSettingsUpdated?.(updated);
      showAlert(
        'Configuración Guardada',
        `El número de WhatsApp se actualizó a ${formatWhatsAppNumber(updated.whatsapp_number)}.`,
        'success'
      );
    } catch (err: any) {
      const msg = err?.message || String(err);
      setSettingsError(
        msg.includes('site_settings')
          ? 'La tabla "site_settings" aún no existe en Supabase. Ejecuta el archivo database/add_site_settings.sql en el SQL Editor de Supabase.'
          : msg
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (confirm('¿Eliminar producto?')) {
      await api.deleteProduct(id);
      refreshData();
    }
  };

  const handleSaveProduct = async (id: number) => {
    try {
      let imageUrl = editProductData.image || '';
      let modelUrl = editProductData.model_3d || '';

      if (editImageFile) {
        const fileExt = editImageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        imageUrl = await api.uploadFile('images', fileName, editImageFile);
      }

      if (editModelFile) {
        const fileExt = editModelFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        modelUrl = await api.uploadFile('models', fileName, editModelFile);
      }

      await api.updateProduct(id, {
        ...editProductData,
        image: imageUrl,
        model_3d: modelUrl,
      });

      setEditingProductId(null);
      setEditImageFile(null);
      setEditModelFile(null);
      refreshData();
      showAlert('Producto Actualizado', 'Los cambios fueron guardados correctamente.', 'success');
    } catch (error: any) {
      console.error(error);
      showAlert('Error', 'Error al actualizar el producto: ' + (error.message || error), 'error');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let imageUrl = newProduct.image;
      let modelUrl = newProduct.model_3d;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        imageUrl = await api.uploadFile('images', fileName, imageFile);
      }

      if (modelFile) {
        const fileExt = modelFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        modelUrl = await api.uploadFile('models', fileName, modelFile);
      }

      await api.createProduct({
        ...newProduct,
        image: imageUrl,
        model_3d: modelUrl,
      });

      refreshData();
      setIsAddingProduct(false);
      setNewProduct({
        name: '',
        brand: '',
        price: 0,
        image: '',
        description: '',
        stock: 0,
        category: 'lente',
        ar_image: '',
        model_3d: '',
        is_featured: false,
        discount_percent: 0,
      });
      setImageFile(null);
      setModelFile(null);
      showAlert('Producto Creado', 'El nuevo producto ya aparece en el catálogo público.', 'success');
    } catch (error: any) {
      console.error(error);
      showAlert('Error', 'Error al guardar el producto: ' + (error.message || error), 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct((prev) => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleModelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setModelFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct((prev) => ({ ...prev, model_3d: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditProductData((prev) => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditModelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditModelFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditProductData((prev) => ({ ...prev, model_3d: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleProductSelection = (id: number) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (list: Product[]) => {
    if (selectedProductIds.length === list.length && list.length > 0) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(list.map((p) => p.id));
    }
  };

  const handleBulkDiscount = async (remove = false) => {
    const finalPercent = remove ? 0 : bulkDiscountPercent;
    if (!remove && (finalPercent <= 0 || finalPercent > 100)) {
      showAlert('Porcentaje Inválido', 'Usa un valor de 1 a 100.', 'warning');
      return;
    }
    if (selectedProductIds.length === 0) {
      showAlert('Selección Requerida', 'Selecciona al menos un producto.', 'warning');
      return;
    }
    try {
      for (const id of selectedProductIds) {
        await api.updateProduct(id, { discount_percent: finalPercent });
      }
      refreshData();
      setSelectedProductIds([]);
      setBulkDiscountPercent(0);
      showAlert(
        'Descuentos Actualizados',
        remove ? 'Descuentos eliminados correctamente.' : '¡Descuento aplicado masivamente!',
        'success'
      );
    } catch (error) {
      console.error(error);
      showAlert('Error', 'Error al aplicar descuentos', 'error');
    }
  };

  if (!loggedInUser || loggedInUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#f4f4f4] px-6 flex flex-col justify-center items-center">
        <div className="bg-white p-10 rounded-[32px] shadow-2xl border border-ink/10 text-center max-w-md w-full">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-3xl font-sans font-bold text-ink tracking-tight mb-4">Acceso Denegado</h2>
          <p className="text-ink/60 font-medium mb-8">
            No tienes permisos de administrador para acceder al Panel de Control.
          </p>
          <button
            type="button"
            onClick={() => onLogout?.()}
            className="w-full bg-accent text-white py-4 rounded-xl font-bold text-lg hover:bg-accent/90 transition-all"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    );
  }

  // Dashboard metrics
  const totalProductsCount = products.length;
  const totalLentesCount = products.filter((p) => p.category !== 'accesorio').length;
  const totalAccesoriosCount = products.filter((p) => p.category === 'accesorio').length;
  const featuredCount = products.filter((p) => p.is_featured).length;
  const discountedCount = products.filter((p) => (p.discount_percent || 0) > 0).length;
  const outOfStockCount = products.filter((p) => (p.stock || 0) === 0).length;

  const filteredProducts = products.filter(
    (p) =>
      (p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (!showOnlyFeatured || p.is_featured)
  );

  const previewUrl = buildWhatsAppUrl(
    whatsappNumber,
    whatsappMessage || DEFAULT_WHATSAPP_MESSAGE
  );

  return (
    <div className="flex min-h-screen bg-[#f4f4f4] text-ink font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-ink/5 flex flex-col justify-between py-8 px-6 fixed top-0 left-0 h-screen z-10">
        <div>
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="bg-accent text-white p-2 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                <path d="M2.002 12c.324-1.583 1.4-3 3-4h14c1.6 1 2.676 2.417 3 4-.324 1.583-1.4 3-3 4H5.002c-1.6-1-2.676-2.417-3-4z" />
                <circle cx="8" cy="12" r="2.5" />
                <circle cx="16" cy="12" r="2.5" />
              </svg>
            </div>
            <div>
              <span className="font-serif font-bold text-xl tracking-tight text-ink block leading-none">
                Óptica Admin
              </span>
              <span className="text-[10px] text-ink/40 font-semibold truncate block max-w-[140px]">
                {loggedInUser.email}
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
                view === 'dashboard'
                  ? 'bg-ink text-white shadow-md'
                  : 'text-ink/60 hover:text-ink hover:bg-ink/5'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => setView('products')}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
                view === 'products'
                  ? 'bg-ink text-white shadow-md'
                  : 'text-ink/60 hover:text-ink hover:bg-ink/5'
              }`}
            >
              <Package className="w-5 h-5" />
              <span>Inventario</span>
            </button>

            <button
              type="button"
              onClick={() => setView('whatsapp')}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
                view === 'whatsapp'
                  ? 'bg-[#25D366] text-white shadow-md'
                  : 'text-ink/60 hover:text-ink hover:bg-[#25D366]/10'
              }`}
            >
              <MessageCircle className="w-5 h-5" />
              <span>WhatsApp</span>
            </button>
          </nav>
        </div>

        <div className="space-y-2">
          <a
            href="/"
            onClick={(e) => {
              if (onGoToSite) {
                e.preventDefault();
                onGoToSite();
              }
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-ink/65 hover:text-ink hover:bg-ink/5 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Ver sitio público</span>
          </a>

          <button
            type="button"
            onClick={() => onLogout?.()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
          >
            <LogOut className="w-5 h-5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col">
        <div className="p-10 flex-1 flex flex-col gap-8">
          {view === 'dashboard' ? (
            <>
              <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-ink/5 shadow-sm">
                <div>
                  <h1 className="text-3xl font-bold font-sans tracking-tight text-ink mb-1">
                    Dashboard General
                  </h1>
                  <p className="text-ink/50 text-sm font-medium">
                    Resumen del catálogo y canal de atención por WhatsApp.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('whatsapp')}
                  className="bg-[#25D366] hover:bg-[#1ebe5d] text-white px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Configurar WhatsApp
                </button>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 flex flex-col justify-between h-36">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-semibold text-ink/50">Total Productos</span>
                    <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {totalLentesCount} Lentes
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-3xl font-bold tracking-tight">{totalProductsCount}</span>
                    <div className="p-2 bg-ink/5 rounded-xl text-ink">
                      <Package className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 flex flex-col justify-between h-36">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-semibold text-ink/50">Destacados</span>
                    <span className="bg-accent/10 text-accent text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {totalAccesoriosCount} Accesorios
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-3xl font-bold tracking-tight">{featuredCount}</span>
                    <div className="p-2 bg-accent/10 rounded-xl text-accent">
                      <Sparkles className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 flex flex-col justify-between h-36">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-semibold text-ink/50">En Descuento</span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${outOfStockCount > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {outOfStockCount} Sin Stock
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-3xl font-bold tracking-tight">{discountedCount}</span>
                    <div className="p-2 bg-ink/5 rounded-xl text-ink">
                      <Tag className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 flex flex-col justify-between h-36">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-semibold text-ink/50">WhatsApp Vendedor</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        whatsappNumber
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {whatsappNumber ? 'Activo' : 'Pendiente'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-base font-bold tracking-tight truncate pr-2">
                      {formatWhatsAppNumber(whatsappNumber)}
                    </span>
                    <div className="p-2 bg-[#25D366]/10 rounded-xl text-[#25D366]">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Featured / Recent Products */}
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-ink/5">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-ink">Productos en el Catálogo</h3>
                    <p className="text-xs text-ink/50 mt-0.5">Vista rápida de los modelos publicados.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setView('products')}
                    className="text-xs font-bold text-accent hover:underline"
                  >
                    Administrar inventario →
                  </button>
                </div>

                {products.length === 0 ? (
                  <div className="text-center py-12 text-ink/40 text-sm font-semibold border-2 border-dashed border-ink/5 rounded-2xl">
                    Aún no hay productos registrados.
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {products.slice(0, 4).map((p) => (
                      <div key={p.id} className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-ink/5">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-14 h-14 rounded-xl object-cover border border-ink/5 shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-ink text-sm truncate">{p.name}</h4>
                          <p className="text-xs font-semibold text-accent truncate">{p.brand}</p>
                          <p className="text-xs font-bold text-ink/70 mt-0.5">
                            ${p.price.toLocaleString('es-CL')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : view === 'whatsapp' ? (
            <div className="max-w-2xl">
              <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-ink mb-1">
                  Configuración de WhatsApp
                </h1>
                <p className="text-ink/50 text-sm font-medium">
                  Todos los botones de la página pública redirigirán a este número de vendedor.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-8 shadow-sm border border-ink/5">
                <form onSubmit={handleSaveWhatsAppSettings} className="space-y-6">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">
                      Número de WhatsApp del Vendedor (con código de país)
                    </label>
                    <input
                      type="text"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="Ej: 56912345678"
                      className="w-full border border-ink/15 rounded-xl p-4 text-base font-semibold bg-[#FAF9FC] focus:bg-white focus:outline-none focus:border-[#25D366] transition-colors"
                    />
                    <p className="text-xs text-ink/50 mt-2">
                      Para Chile usa <code className="bg-ink/5 px-1.5 py-0.5 rounded">569</code> seguido de los 8 dígitos. Se guardan solo números automáticamente.
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">
                      Mensaje Predeterminado (Botones Generales)
                    </label>
                    <textarea
                      value={whatsappMessage}
                      onChange={(e) => setWhatsappMessage(e.target.value)}
                      rows={3}
                      className="w-full border border-ink/15 rounded-xl p-4 text-sm bg-[#FAF9FC] focus:bg-white focus:outline-none focus:border-[#25D366] transition-colors"
                      placeholder="Hola, me gustaría consultar por los lentes de Ópticas Quinta."
                    />
                    <p className="text-xs text-ink/50 mt-2">
                      En cada producto del catálogo el mensaje se genera automáticamente con su nombre, marca, SKU y precio referencial.
                    </p>
                  </div>

                  {settingsError && (
                    <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm font-medium">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <span>{settingsError}</span>
                    </div>
                  )}

                  {previewUrl && (
                    <div className="bg-[#25D366]/10 border border-[#25D366]/25 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-[#15803d] flex items-center gap-1.5 mb-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Vista previa del enlace
                        </span>
                        <p className="text-xs font-mono text-ink/70 break-all">
                          https://wa.me/{normalizeWhatsAppNumber(whatsappNumber)}
                        </p>
                      </div>
                      <a
                        href={previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white border border-[#25D366]/40 text-[#15803d] hover:bg-[#25D366] hover:text-white px-4 py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-2 shrink-0 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Probar enlace
                      </a>
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="bg-[#25D366] hover:bg-[#1ebe5d] text-white px-8 py-3.5 rounded-full font-bold text-sm shadow-lg shadow-[#25D366]/25 transition-all flex items-center gap-2 disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" />
                      {savingSettings ? 'Guardando...' : 'Guardar Configuración'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <>
              {/* Inventario Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-ink mb-1">
                    Inventario General
                  </h1>
                  <p className="text-ink/50 text-sm">
                    Gestiona los modelos visibles en el catálogo público.
                  </p>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto flex-wrap">
                  {selectedProductIds.length > 0 && (
                    <div className="flex items-center gap-2 bg-accent/10 text-accent px-3 py-1.5 rounded-full border border-accent/20">
                      <span className="text-xs font-bold whitespace-nowrap">
                        {selectedProductIds.length} selec.
                      </span>
                      <div className="flex items-center gap-1 border-l border-accent/20 pl-2">
                        <input
                          type="number"
                          placeholder="% Desc"
                          min="0"
                          max="100"
                          value={bulkDiscountPercent || ''}
                          onChange={(e) => setBulkDiscountPercent(Number(e.target.value))}
                          className="w-16 h-7 text-xs px-2 rounded bg-white border border-accent/20 text-ink focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleBulkDiscount(false)}
                          className="bg-accent text-white text-[10px] uppercase font-bold px-3 py-1.5 rounded hover:bg-accent/80 transition-colors"
                        >
                          Aplicar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBulkDiscount(true)}
                          className="bg-red-500 text-white text-[10px] uppercase font-bold px-3 py-1.5 rounded hover:bg-red-600 transition-colors"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  )}

                  <label className="flex items-center gap-2 text-sm font-bold cursor-pointer text-ink/70 hover:text-ink transition-colors">
                    <input
                      type="checkbox"
                      checked={showOnlyFeatured}
                      onChange={(e) => setShowOnlyFeatured(e.target.checked)}
                      className="w-4 h-4 rounded border-ink/20 text-accent focus:ring-accent"
                    />
                    Solo Destacados
                  </label>

                  <div className="relative flex-1 md:w-auto">
                    <input
                      type="text"
                      placeholder="Buscar productos..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-white border border-ink/10 focus:border-ink/30 rounded-full py-2.5 pl-11 pr-4 text-sm w-full md:w-72 transition-all focus:outline-none shadow-sm"
                    />
                    <Search className="w-4 h-4 text-ink/40 absolute left-4 top-3.5" />
                  </div>
                </div>
              </div>

              {/* Products Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-ink/5 overflow-hidden">
                <div className="p-6 border-b border-ink/5 flex justify-between items-center bg-white">
                  <h3 className="text-lg font-bold text-ink">Catálogo de Artículos</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingProduct(!isAddingProduct);
                      setEditingProductId(null);
                    }}
                    className="bg-ink text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-md hover:bg-accent transition-colors flex items-center gap-1.5"
                  >
                    {isAddingProduct ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>{isAddingProduct ? 'Cancelar' : 'Agregar Producto'}</span>
                  </button>
                </div>

                {isAddingProduct && (
                  <div className="p-6 bg-paper/30 border-b border-ink/10">
                    <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Nombre</label>
                        <input required value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" placeholder="Ej: Lentes Aviador" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Marca</label>
                        <input required value={newProduct.brand} onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" placeholder="Ej: Ray-Ban" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Precio Ref. ($)</label>
                        <input required type="number" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Stock (0 = Consultar)</label>
                        <input required type="number" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Categoría</label>
                        <select required value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value as 'lente' | 'accesorio' })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white">
                          <option value="lente">Lente</option>
                          <option value="accesorio">Accesorio</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">% Descuento</label>
                        <input type="number" min="0" max="100" value={newProduct.discount_percent || 0} onChange={(e) => setNewProduct({ ...newProduct, discount_percent: Number(e.target.value) })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" />
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Descripción</label>
                        <textarea required value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white min-h-[80px]" placeholder="Breve descripción del producto..." />
                      </div>
                      <div className="flex items-center h-full md:pt-6">
                        <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-ink">
                          <input type="checkbox" checked={newProduct.is_featured || false} onChange={(e) => setNewProduct({ ...newProduct, is_featured: e.target.checked })} className="w-5 h-5 rounded border-ink/20 text-accent focus:ring-accent" />
                          Producto Destacado
                        </label>
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Imagen del Producto</label>
                        <input required type="file" accept="image/*" onChange={handleFileChange} className="w-full border border-ink/10 rounded-lg p-2 text-xs file:mr-4 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-ink/5 file:text-ink cursor-pointer" />
                        {newProduct.image && (
                          <img src={newProduct.image} alt="Vista previa" className="mt-3 h-16 rounded-lg object-cover border border-ink/10" />
                        )}
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Modelo 3D (.GLB opcional)</label>
                        <input type="file" accept=".glb" onChange={handleModelFileChange} className="w-full border border-ink/10 rounded-lg p-2 text-xs file:mr-4 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-ink/5 file:text-ink cursor-pointer" />
                        {newProduct.model_3d && (
                          <p className="mt-3 text-xs text-green-600 font-bold">✓ Modelo 3D cargado</p>
                        )}
                      </div>
                      <div className="col-span-full flex justify-end">
                        <button type="submit" className="bg-ink text-white px-8 py-3 rounded-full font-bold text-sm shadow-lg hover:bg-accent transition-colors">
                          Guardar Producto
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {editingProductId !== null && (
                  <div className="p-6 bg-amber-50/30 border-b border-amber-200/50">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="font-bold text-ink text-sm uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                        Editar Producto: <span className="font-serif normal-case italic text-base text-ink/80">{editProductData.name}</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProductId(null);
                          setEditImageFile(null);
                          setEditModelFile(null);
                        }}
                        className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1 border border-red-200 bg-red-50/50 px-3.5 py-1.5 rounded-full"
                      >
                        <X className="w-4 h-4" /> Cancelar Edición
                      </button>
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); handleSaveProduct(editingProductId); }} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Nombre</label>
                        <input required value={editProductData.name || ''} onChange={(e) => setEditProductData({ ...editProductData, name: e.target.value })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Marca</label>
                        <input required value={editProductData.brand || ''} onChange={(e) => setEditProductData({ ...editProductData, brand: e.target.value })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Precio Ref. ($)</label>
                        <input required type="number" value={editProductData.price || 0} onChange={(e) => setEditProductData({ ...editProductData, price: Number(e.target.value) })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Stock (0 = Consultar)</label>
                        <input required type="number" value={editProductData.stock ?? 0} onChange={(e) => setEditProductData({ ...editProductData, stock: Number(e.target.value) })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Categoría</label>
                        <select required value={editProductData.category || 'lente'} onChange={(e) => setEditProductData({ ...editProductData, category: e.target.value as 'lente' | 'accesorio' })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white">
                          <option value="lente">Lente</option>
                          <option value="accesorio">Accesorio</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">% Descuento</label>
                        <input type="number" min="0" max="100" value={editProductData.discount_percent || 0} onChange={(e) => setEditProductData({ ...editProductData, discount_percent: Number(e.target.value) })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white" />
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Descripción</label>
                        <textarea required value={editProductData.description || ''} onChange={(e) => setEditProductData({ ...editProductData, description: e.target.value })} className="w-full border border-ink/10 rounded-lg p-2.5 text-sm bg-white min-h-[80px]" />
                      </div>
                      <div className="flex items-center h-full md:pt-6">
                        <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-ink">
                          <input type="checkbox" checked={editProductData.is_featured || false} onChange={(e) => setEditProductData({ ...editProductData, is_featured: e.target.checked })} className="w-5 h-5 rounded border-ink/20 text-accent focus:ring-accent" />
                          Producto Destacado
                        </label>
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Imagen del Producto</label>
                        <input type="file" accept="image/*" onChange={handleEditFileChange} className="w-full border border-ink/10 rounded-lg p-2 text-xs file:mr-4 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-ink/5 file:text-ink cursor-pointer" />
                        {editProductData.image && (
                          <img src={editProductData.image} alt="Vista previa" className="mt-3 h-16 w-16 rounded-lg object-cover border border-ink/10" />
                        )}
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-ink/60 mb-2 block">Modelo 3D (.GLB opcional)</label>
                        <input type="file" accept=".glb" onChange={handleEditModelFileChange} className="w-full border border-ink/10 rounded-lg p-2 text-xs file:mr-4 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-ink/5 file:text-ink cursor-pointer" />
                        {editProductData.model_3d && (
                          <p className="mt-3 text-xs text-green-600 font-bold">✓ Modelo 3D cargado</p>
                        )}
                      </div>
                      <div className="col-span-full flex justify-end gap-3 mt-4 pt-4 border-t border-ink/5">
                        <button type="button" onClick={() => { setEditingProductId(null); setEditImageFile(null); setEditModelFile(null); }} className="border border-ink/10 text-ink px-6 py-3 rounded-full font-bold text-sm hover:bg-ink/5 transition-colors">
                          Cancelar
                        </button>
                        <button type="submit" className="bg-ink text-white px-8 py-3 rounded-full font-bold text-sm shadow-lg hover:bg-accent transition-colors flex items-center gap-2">
                          <Save className="w-4 h-4" /> Guardar Cambios
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 text-xs uppercase tracking-widest font-bold border-b border-ink/5">
                        <th className="px-6 py-4 w-12">
                          <input
                            type="checkbox"
                            checked={filteredProducts.length > 0 && selectedProductIds.length === filteredProducts.length}
                            onChange={() => toggleSelectAll(filteredProducts)}
                            className="w-4 h-4 rounded border-ink/20 text-accent focus:ring-accent cursor-pointer"
                          />
                        </th>
                        <th className="px-6 py-4">Producto</th>
                        <th className="px-6 py-4">Marca</th>
                        <th className="px-6 py-4">Categoría</th>
                        <th className="px-6 py-4 text-center">Estado</th>
                        <th className="px-6 py-4">Precio Ref.</th>
                        <th className="px-6 py-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/5">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-12 text-ink/50 font-bold">
                            No se encontraron productos.
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((p) => {
                          const isEditing = editingProductId === p.id;
                          return (
                            <tr
                              key={p.id}
                              className={`transition-all ${
                                isEditing ? 'bg-amber-50 border-l-4 border-l-amber-500' : 'hover:bg-slate-50/50'
                              }`}
                            >
                              <td className="px-6 py-4 text-center">
                                <input
                                  type="checkbox"
                                  checked={selectedProductIds.includes(p.id)}
                                  onChange={() => toggleProductSelection(p.id)}
                                  className="w-4 h-4 rounded border-ink/20 text-accent focus:ring-accent cursor-pointer"
                                />
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-4">
                                  <div className="relative flex-shrink-0">
                                    <img src={p.image} alt={p.name} className="w-12 h-12 rounded-xl object-cover border border-ink/5" />
                                    {p.is_featured && (
                                      <span className="absolute -top-2 -right-2 bg-accent text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                                        ★
                                      </span>
                                    )}
                                  </div>
                                  <div>
                                    <span className="font-bold text-ink block">{p.name}</span>
                                    {p.description && (
                                      <span className="text-xs text-ink/40 line-clamp-1">
                                        {p.description}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-ink/60 text-sm font-semibold">{p.brand}</td>
                              <td className="px-6 py-4">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${p.category === 'accesorio' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                  {p.category === 'accesorio' ? 'Accesorio' : 'Lente'}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${p.stock && p.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                  {p.stock && p.stock > 0 ? `Disponible (${p.stock})` : 'Consultar'}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                {p.discount_percent && p.discount_percent > 0 ? (
                                  <div className="flex flex-col">
                                    <span className="text-xs text-ink/40 line-through font-semibold">
                                      ${p.price.toLocaleString('es-CL')}
                                    </span>
                                    <span className="text-sm font-bold text-red-500">
                                      ${Math.round(p.price * (1 - p.discount_percent / 100)).toLocaleString('es-CL')}
                                      <span className="text-[10px] bg-red-100 text-red-600 px-1 rounded ml-1">
                                        -{p.discount_percent}%
                                      </span>
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-sm font-bold">${p.price.toLocaleString('es-CL')}</span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex gap-2 justify-end">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingProductId(p.id);
                                      setEditProductData(p);
                                      setIsAddingProduct(false);
                                    }}
                                    className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 transition-colors"
                                    title="Editar"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteProduct(p.id)}
                                    className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
