import React, { useState } from 'react';
import { api } from '../api';
import { AuthResponse } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (auth: AuthResponse) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthenticated }) => {
  const [email, setEmail] = useState('admin@neonthread.io');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const auth = await api.login(email, password);
      onAuthenticated(auth);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error de autenticación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="cyber-modal" onClick={(e) => e.stopPropagation()}>
        <h2>AUTENTICACIÓN JWT // NEONTHREAD</h2>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Usa las credenciales demo precargadas para operar como Administrador o Cliente.
        </p>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
          <button
            type="button"
            className="preset-btn"
            onClick={() => {
              setEmail('admin@neonthread.io');
              setPassword('admin123');
            }}
          >
            DEMO ADMIN
          </button>
          <button
            type="button"
            className="preset-btn"
            onClick={() => {
              setEmail('rider@neonthread.io');
              setPassword('cyber123');
            }}
          >
            DEMO COMPRADOR
          </button>
        </div>

        <form onSubmit={handleLogin}>
          {error && (
            <p style={{ color: 'var(--neon-magenta)', fontSize: '0.85rem', marginTop: '0.6rem' }}>
              {error}
            </p>
          )}

          <div className="form-group">
            <label>CORREO</label>
            <input
              required
              type="email"
              className="cyber-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>CONTRASEÑA</label>
            <input
              required
              type="password"
              className="cyber-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1.25rem' }}>
            <button type="button" className="nav-btn" onClick={onClose}>
              CERRAR
            </button>
            <button type="submit" className="btn-cyber-primary" disabled={loading}>
              {loading ? 'VERIFICANDO...' : 'OBTENER TOKEN JWT'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
