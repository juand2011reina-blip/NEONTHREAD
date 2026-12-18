import React, { useState } from 'react';
import { api } from '../api';
import { AuthResponse } from '../types';

interface AuthPageProps {
  onAuthenticated: (auth: AuthResponse) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const auth =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(name, email, password);
      onAuthenticated(auth);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error de autenticación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">NEON<span>THREAD</span></div>
        <p className="auth-eyebrow">PERSONALIZACIÓN 3D // MODA CYBER-FUTURISTA</p>
        <h1>{mode === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}</h1>
        <p className="auth-description">
          {mode === 'login'
            ? 'Accede a tu espacio para explorar diseños, personalizar prendas y seguir tus pedidos.'
            : 'Regístrate gratis para guardar el acceso a tu espacio y consultar tus pedidos.'}
        </p>

        <div className="auth-demo">
          <span>ACCESO DE DEMOSTRACIÓN</span>
          <button
            type="button"
            className="preset-btn"
            onClick={() => {
              setMode('login');
              setEmail('admin@neonthread.io');
              setPassword('admin123');
            }}
          >
            ADMIN
          </button>
          <button
            type="button"
            className="preset-btn"
            onClick={() => {
              setMode('login');
              setEmail('rider@neonthread.io');
              setPassword('cyber123');
            }}
          >
            CLIENTE
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <p className="auth-error" role="alert">{error}</p>}

          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-name">NOMBRE</label>
              <input
                id="auth-name"
                required
                minLength={2}
                autoComplete="name"
                className="cyber-input"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">CORREO</label>
            <input
              id="auth-email"
              required
              type="email"
              autoComplete="email"
              className="cyber-input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">CONTRASEÑA</label>
            <input
              id="auth-password"
              required
              minLength={mode === 'register' ? 8 : undefined}
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="cyber-input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <button type="submit" className="btn-cyber-primary auth-submit" disabled={loading}>
            {loading
              ? 'VERIFICANDO...'
              : mode === 'login'
                ? 'ENTRAR A MI CUENTA'
                : 'CREAR CUENTA'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? '¿Aún no tienes cuenta?' : '¿Ya tienes una cuenta?'}{' '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Regístrate' : 'Inicia sesión'}
          </button>
        </p>
      </section>
    </main>
  );
};
