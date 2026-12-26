import React, { useState } from 'react';
import { Lock, ArrowLeft } from 'lucide-react';
import { User } from '../types';
import { api } from '../services/api';
import { showAlert } from '../utils/swal';
import { supabase } from '../supabaseClient';

interface AuthFormProps {
  onLogin: (token: string, user: User) => void;
  onBackHome?: () => void;
}

export const AuthForm = ({ onLogin, onBackHome }: AuthFormProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'login' | 'forgot'>('login');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.loginUser(username, password);
      if (data.user.role !== 'admin') {
        await supabase.auth.signOut();
        setError('Acceso denegado. Esta cuenta no tiene permisos de administrador.');
        return;
      }
      onLogin(data.token, data.user);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Error de credenciales');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(username, {
        redirectTo: `${window.location.origin}/admin`,
      });

      if (resetError) throw resetError;

      showAlert(
        'Correo Enviado',
        'Se ha enviado un correo con instrucciones para restablecer tu contraseña.',
        'success'
      );
      setView('login');
    } catch (err: any) {
      setError(err.message || 'Error al enviar el correo de recuperación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4EFFF] via-white to-[#FAF9FC] px-6 py-16 flex flex-col justify-center items-center">
      <div className="w-full max-w-md">
        <div className="bg-white p-10 rounded-[32px] shadow-2xl border border-ink/10">
          <div className="flex justify-center mb-5">
            <div className="w-14 h-14 rounded-2xl bg-accent/10 text-accent flex items-center justify-center">
              <Lock className="w-7 h-7" />
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-sans font-bold text-ink tracking-tight mb-2">
              {view === 'forgot' ? 'Recuperar Contraseña' : 'Acceso Administrador'}
            </h2>
            <p className="text-ink/60 text-sm font-medium">
              {view === 'forgot'
                ? 'Ingresa tu correo de administrador para recibir instrucciones'
                : 'Ingresa tus credenciales para gestionar Ópticas Quinta'}
            </p>
          </div>

          {view === 'forgot' ? (
            <form onSubmit={handleForgotPassword} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-bold text-ink mb-2">Correo Electrónico</label>
                <input
                  type="email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-5 py-4 rounded-xl border-2 border-ink/10 bg-ink/5 text-ink font-medium focus:border-accent focus:bg-white focus:outline-none transition-all placeholder-ink/40"
                  placeholder="admin@opticasquinta.com"
                  required
                />
              </div>
              {error && <p className="text-red-500 text-sm font-bold">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full bg-accent text-white py-4 rounded-xl font-bold text-base hover:bg-accent/90 transition-all shadow-lg shadow-accent/30 disabled:opacity-60"
              >
                {loading ? 'Enviando...' : 'Enviar Instrucciones'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setView('login');
                  setError('');
                }}
                className="text-sm text-accent hover:underline font-medium text-center"
              >
                Volver al inicio de sesión
              </button>
            </form>
          ) : (
            <form onSubmit={handleAuth} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-bold text-ink mb-2">Correo Electrónico</label>
                <input
                  type="email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-5 py-4 rounded-xl border-2 border-ink/10 bg-ink/5 text-ink font-medium focus:border-accent focus:bg-white focus:outline-none transition-all placeholder-ink/40"
                  placeholder="correo@ejemplo.com"
                  required
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-bold text-ink">Contraseña</label>
                  <button
                    type="button"
                    onClick={() => {
                      setView('forgot');
                      setError('');
                    }}
                    className="text-xs text-accent hover:underline font-semibold"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-5 py-4 rounded-xl border-2 border-ink/10 bg-ink/5 text-ink font-medium focus:border-accent focus:bg-white focus:outline-none transition-all placeholder-ink/40"
                  placeholder="••••••••"
                  required
                />
              </div>
              {error && <p className="text-red-500 text-sm font-bold">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full bg-accent text-white py-4 rounded-xl font-bold text-base hover:bg-accent/90 transition-all shadow-lg shadow-accent/30 disabled:opacity-60"
              >
                {loading ? 'Ingresando...' : 'Ingresar'}
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 text-center">
          <a
            href="/"
            onClick={(e) => {
              if (onBackHome) {
                e.preventDefault();
                onBackHome();
              }
            }}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ink/50 hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al catálogo
          </a>
        </div>
      </div>
    </div>
  );
};
