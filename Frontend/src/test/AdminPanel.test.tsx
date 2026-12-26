import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { AdminPanel } from '../components/AdminPanel';
import { api } from '../services/api';
import { User } from '../types';

vi.mock('../services/api', () => ({
  api: {
    getProducts: vi.fn().mockResolvedValue([]),
    getSiteSettings: vi.fn().mockResolvedValue({
      whatsapp_number: '56912345678',
      whatsapp_message: 'Hola, consulta de prueba.',
    }),
    updateSiteSettings: vi.fn().mockResolvedValue({
      whatsapp_number: '56987654321',
      whatsapp_message: 'Nuevo saludo.',
    }),
    deleteProduct: vi.fn().mockResolvedValue(undefined),
    updateProduct: vi.fn().mockResolvedValue(undefined),
  },
}));

Object.defineProperty(window, 'confirm', { writable: true, value: vi.fn(() => true) });

const adminUser: User = {
  id: 'admin-uuid-001',
  email: 'admin@optica.cl',
  role: 'admin',
  full_name: 'Administrador Principal',
};

const regularUser: User = {
  id: 'user-uuid-002',
  email: 'cliente@mail.cl',
  role: 'user',
  full_name: 'Cliente Normal',
};

describe('AdminPanel Component', () => {
  const mockOnLogout = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.getProducts).mockResolvedValue([]);
    vi.mocked(api.getSiteSettings).mockResolvedValue({
      whatsapp_number: '56912345678',
      whatsapp_message: 'Hola, consulta de prueba.',
    });
  });

  it('debe mostrar "Acceso Denegado" cuando el usuario no es admin', () => {
    render(<AdminPanel loggedInUser={regularUser} onLogout={mockOnLogout} />);
    expect(screen.getByText('Acceso Denegado')).toBeInTheDocument();
    expect(screen.getByText(/No tienes permisos de administrador/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar Sesión' })).toBeInTheDocument();
  });

  it('debe mostrar el Dashboard General con tarjetas de catálogo y WhatsApp para un admin', async () => {
    render(<AdminPanel loggedInUser={adminUser} onLogout={mockOnLogout} />);

    await waitFor(() => {
      expect(screen.getByText('Dashboard General')).toBeInTheDocument();
    });

    expect(screen.getByText('Total Productos')).toBeInTheDocument();
    expect(screen.getByText('Destacados')).toBeInTheDocument();
    expect(screen.getByText('En Descuento')).toBeInTheDocument();
    expect(screen.getByText('WhatsApp Vendedor')).toBeInTheDocument();
    expect(screen.getByText('+56912345678')).toBeInTheDocument();
  });

  it('debe navegar a la vista de Inventario y mostrar los productos', async () => {
    const mockProducts = [
      { id: 1, name: 'Lente Aviador Premium', brand: 'Oakley', price: 75000, stock: 8, category: 'lente' as const, image: '', description: '', model_3d: '' },
      { id: 2, name: 'Armazón Clásico Negro', brand: 'Rayban', price: 55000, stock: 3, category: 'lente' as const, image: '', description: '', model_3d: '' },
    ];
    vi.mocked(api.getProducts).mockResolvedValue(mockProducts);

    render(<AdminPanel loggedInUser={adminUser} onLogout={mockOnLogout} />);
    fireEvent.click(screen.getByRole('button', { name: /Inventario/i }));

    await waitFor(() => {
      expect(screen.getByText('Lente Aviador Premium')).toBeInTheDocument();
    });
    expect(screen.getByText('Armazón Clásico Negro')).toBeInTheDocument();
    expect(screen.getByText('Catálogo de Artículos')).toBeInTheDocument();
  });

  it('debe permitir editar y guardar el número de WhatsApp del vendedor', async () => {
    const onSettingsUpdated = vi.fn();
    render(
      <AdminPanel
        loggedInUser={adminUser}
        onLogout={mockOnLogout}
        onSettingsUpdated={onSettingsUpdated}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^WhatsApp$/i }));

    await waitFor(() => {
      expect(screen.getByText('Configuración de WhatsApp')).toBeInTheDocument();
    });

    const phoneInput = screen.getByPlaceholderText('Ej: 56912345678');
    fireEvent.change(phoneInput, { target: { value: '+56 9 8765 4321' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Configuración/i }));

    await waitFor(() => {
      expect(api.updateSiteSettings).toHaveBeenCalledWith({
        whatsapp_number: '56987654321',
        whatsapp_message: 'Hola, consulta de prueba.',
      });
      expect(onSettingsUpdated).toHaveBeenCalled();
    });
  });
});
