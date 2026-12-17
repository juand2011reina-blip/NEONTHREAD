import React from 'react';
import { UserPublic } from '../types';

interface HeaderProps {
  activeTab: 'studio' | 'admin';
  onSelectTab: (tab: 'studio' | 'admin') => void;
  cartCount: number;
  onOpenCart: () => void;
  user: UserPublic | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
  onOpenCart,
  user,
  onOpenAuth,
  onLogout,
}) => {
  return (
    <header className="hud-header">
      <div className="brand-cluster">
        <div className="brand-logo">
          NEON<span>THREAD</span>
        </div>
        <span className="sys-tag">SYS.ONLINE // REACT+TS+THREE+FASTAPI</span>
      </div>

      <nav className="hud-nav">
        <button
          className={`nav-btn ${activeTab === 'studio' ? 'active' : ''}`}
          onClick={() => onSelectTab('studio')}
        >
          [01] ESTUDIO_3D
        </button>
        <button
          className={`nav-btn ${activeTab === 'admin' ? 'active' : ''}`}
          onClick={() => onSelectTab('admin')}
        >
          [02] ADMIN_INVENTARIO
        </button>
      </nav>

      <div className="hud-actions">
        {user ? (
          <>
            <span className="sys-tag" style={{ borderColor: '#00f3ff', color: '#00f3ff' }}>
              {user.name} ({user.role})
            </span>
            <button className="nav-btn" onClick={onLogout}>
              SALIR
            </button>
          </>
        ) : (
          <button className="nav-btn" onClick={onOpenAuth}>
            JWT_LOGIN
          </button>
        )}

        <button className="cart-trigger" onClick={onOpenCart}>
          CARRITO
          <span className="cart-badge">{cartCount}</span>
        </button>
      </div>
    </header>
  );
};
