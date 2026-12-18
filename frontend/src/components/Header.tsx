import React from 'react';
import { UserPublic } from '../types';

interface HeaderProps {
  activeTab: 'dashboard' | 'studio' | 'designs' | 'orders' | 'admin';
  onSelectTab: (tab: HeaderProps['activeTab']) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: UserPublic | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
  onOpenCart,
  user,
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
          className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => onSelectTab('dashboard')}
        >
          [00] INICIO
        </button>
        <button
          className={`nav-btn ${activeTab === 'studio' ? 'active' : ''}`}
          onClick={() => onSelectTab('studio')}
        >
          [01] ESTUDIO_3D
        </button>
        <button
          className={`nav-btn ${activeTab === 'designs' ? 'active' : ''}`}
          onClick={() => onSelectTab('designs')}
        >
          [02] DISEÑOS
        </button>
        <button
          className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => onSelectTab('orders')}
        >
          [03] PEDIDOS
        </button>
        {user?.role === 'ADMIN' && (
          <button
            className={`nav-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => onSelectTab('admin')}
          >
            [04] ADMIN
          </button>
        )}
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
        ) : null}

        <button className="cart-trigger" onClick={onOpenCart}>
          CARRITO
          <span className="cart-badge">{cartCount}</span>
        </button>
      </div>
    </header>
  );
};
