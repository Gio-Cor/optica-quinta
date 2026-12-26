import { Product } from '../types';

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hola, me gustaría consultar por los lentes de Ópticas Quinta.';

/**
 * Deja solo dígitos (ej: "+56 9 1234 5678" -> "56912345678").
 */
export function normalizeWhatsAppNumber(raw?: string | null): string {
  return (raw || '').replace(/\D/g, '');
}

/**
 * Formatea un número de WhatsApp para mostrarlo legible.
 */
export function formatWhatsAppNumber(raw?: string | null): string {
  const digits = normalizeWhatsAppNumber(raw);
  if (!digits) return 'No configurado';
  return `+${digits}`;
}

/**
 * Construye la URL de redirección a WhatsApp (wa.me).
 * Retorna string vacío si no hay número configurado.
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = normalizeWhatsAppNumber(phone);
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Construye el mensaje prellenado para consultar por un producto específico.
 */
export function buildProductWhatsAppMessage(product: Product): string {
  const discountedPrice =
    product.discount_percent && product.discount_percent > 0
      ? Math.round(product.price * (1 - product.discount_percent / 100))
      : product.price;

  const sku = `${product.id.toString().padStart(5, '0')}OQ`;
  return `Hola, me interesa consultar por "${product.name}" de ${product.brand} (SKU: ${sku}, precio ref: $${discountedPrice.toLocaleString('es-CL')}). ¿Tienen disponibilidad?`;
}

/**
 * Abre WhatsApp en una nueva pestaña si el número está configurado.
 */
export function openWhatsApp(phone: string, message: string): boolean {
  const url = buildWhatsAppUrl(phone, message);
  if (!url) return false;
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}
