import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { AuthForm } from '../components/AuthForm';
import { api } from '../services/api';
import { supabase } from '../supabaseClient';

vi.mock('../supabaseClient', () => ({
  supabase: {
    auth: {
      signOut: vi.fn().mockResolvedValue({ error: null }),
      resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
    },
  },
}));

vi.mock('../services/api', () => {
  return {
    api: {
      loginUser: vi.fn(),
    },
  };
});

describe('AuthForm Component', () => {
  const mockOnLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar el formulario de acceso administrador sin opción de registro público', () => {
    render(<AuthForm onLogin={mockOnLogin} />);

    expect(screen.getByRole('heading', { name: 'Acceso Administrador' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('correo@ejemplo.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeInTheDocument();
    expect(screen.queryByText(/Regístrate/i)).not.toBeInTheDocument();
  });

  it('debe permitir alternar a recuperación de contraseña y volver al login', () => {
    render(<AuthForm onLogin={mockOnLogin} />);

    fireEvent.click(screen.getByRole('button', { name: '¿Olvidaste tu contraseña?' }));
    expect(screen.getByRole('heading', { name: 'Recuperar Contraseña' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Volver al inicio de sesión' }));
    expect(screen.getByRole('heading', { name: 'Acceso Administrador' })).toBeInTheDocument();
  });

  it('debe llamar a api.loginUser y al callback onLogin al enviar credenciales válidas', async () => {
    const mockUserData = {
      id: 'auth-123',
      email: 'admin@test.com',
      role: 'admin',
      full_name: 'Admin User',
      address: '',
      payment_method: '',
    };

    vi.mocked(api.loginUser).mockResolvedValue({
      token: 'mock-jwt-token',
      user: mockUserData,
    });

    render(<AuthForm onLogin={mockOnLogin} />);

    fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), { target: { value: 'admin@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    await waitFor(() => {
      expect(api.loginUser).toHaveBeenCalledWith('admin@test.com', 'password123');
      expect(mockOnLogin).toHaveBeenCalledWith('mock-jwt-token', mockUserData);
    });
  });

  it('debe rechazar y cerrar sesión si la cuenta no tiene rol admin', async () => {
    vi.mocked(api.loginUser).mockResolvedValue({
      token: 'mock-jwt-token',
      user: {
        id: 'user-123',
        email: 'cliente@test.com',
        role: 'user',
        full_name: 'Cliente',
      },
    });

    render(<AuthForm onLogin={mockOnLogin} />);

    fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), { target: { value: 'cliente@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    await waitFor(() => {
      expect(supabase.auth.signOut).toHaveBeenCalled();
      expect(mockOnLogin).not.toHaveBeenCalled();
      expect(screen.getByText(/no tiene permisos de administrador/i)).toBeInTheDocument();
    });
  });
});
