import React from 'react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemoveItem: (uid: string) => void;
  onProceedCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onProceedCheckout,
}) => {
  if (!isOpen) return null;

  const total = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--neon-cyan)' }}>
              CARRITO_CYBER ({items.length})
            </h2>
            <button className="nav-btn" onClick={onClose}>
              ✕
            </button>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Configuración 3D persistida por ítem.
          </p>
        </div>

        <div className="cart-items-list">
          {items.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>
              Aún no has añadido camisetas personalizadas.
            </p>
          ) : (
            items.map((item) => (
              <div key={item.uid} className="cart-item-card">
                <div>
                  <div style={{ fontWeight: 700 }}>{item.product.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--neon-cyan)' }}>
                    Estampado: {item.design.name} · Tamaño: {item.printScale}%
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Base: {item.baseColor.name} · Talla: <strong>{item.size}</strong> · Cant:{' '}
                    {item.quantity}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.85rem',
                      color: 'var(--neon-green)',
                      marginTop: '0.25rem',
                    }}
                  >
                    ${(item.product.price * item.quantity).toFixed(2)} USD
                  </div>
                </div>

                <div>
                  <button className="remove-btn" onClick={() => onRemoveItem(item.uid)}>
                    QUITAR
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '0.85rem',
              fontFamily: 'var(--font-mono)',
            }}
          >
            <span>TOTAL ESTIMADO:</span>
            <strong style={{ color: 'var(--neon-green)', fontSize: '1.05rem' }}>
              ${total.toFixed(2)} USD
            </strong>
          </div>
          <button
            className="btn-cyber-primary"
            disabled={items.length === 0}
            onClick={onProceedCheckout}
          >
            INICIAR CHECKOUT SSL →
          </button>
        </div>
      </aside>
    </div>
  );
};
