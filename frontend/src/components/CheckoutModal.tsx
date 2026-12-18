import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { CartItem, Order, UserPublic } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  user: UserPublic | null;
  token: string;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  user,
  token,
  onOrderSuccess,
}) => {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user]);

  if (!isOpen) return null;

  const total = items.reduce((acc, i) => acc + i.product.price * i.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const order = await api.createOrder({
        customer_name: name,
        customer_email: email,
        shipping_address: address,
        payment_method: 'STRIPE_SSL_SIM',
        items: items.map((i) => ({
          product_id: i.product.id,
          design_id: i.design.id,
          base_color_id: i.baseColor.id,
          size: i.size,
          print_scale: i.printScale,
          quantity: i.quantity,
        })),
      }, token);
      setConfirmedOrder(order);
      onOrderSuccess(order);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al procesar pago.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setConfirmedOrder(null);
    setError('');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleResetAndClose}>
      <div className="cyber-modal" onClick={(e) => e.stopPropagation()}>
        {confirmedOrder ? (
          <div>
            <h2 style={{ color: 'var(--neon-green)' }}>✓ PAGO VERIFICADO // {confirmedOrder.id}</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Tu orden ha sido registrada en FastAPI y el stock por talla se ha descontado en tiempo
              real.
            </p>
            <div
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                padding: '0.9rem',
                borderRadius: '6px',
                margin: '1rem 0',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
              }}
            >
              <div>ORDEN: {confirmedOrder.id}</div>
              <div>CLIENTE: {confirmedOrder.customer_name}</div>
              <div>ESTADO: {confirmedOrder.status}</div>
              <div>TOTAL PAGADO: ${confirmedOrder.total.toFixed(2)} USD</div>
            </div>
            <button className="btn-cyber-primary" onClick={handleResetAndClose}>
              VOLVER AL ESTUDIO 3D
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h2>PASARELA DIGITAL // SSL_ENCRYPTED</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Total a procesar: <strong style={{ color: 'var(--neon-green)' }}>${total.toFixed(2)} USD</strong>
            </p>

            {error && (
              <p style={{ color: 'var(--neon-magenta)', fontSize: '0.85rem', marginTop: '0.6rem' }}>
                {error}
              </p>
            )}

            <div className="form-group">
              <label>NOMBRE DEL RECEPTOR</label>
              <input
                required
                className="cyber-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Kira Vance"
              />
            </div>

            <div className="form-group">
              <label>CORREO ELECTRÓNICO</label>
              <input
                required
                type="email"
                className="cyber-input"
                value={email}
                readOnly
                placeholder="rider@neonthread.io"
              />
            </div>

            <div className="form-group">
              <label>DIRECCIÓN DE ENTREGA</label>
              <input
                required
                className="cyber-input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Calle 84 # 45-20, Sector Cyber"
              />
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1.25rem' }}>
              <button type="button" className="nav-btn" onClick={handleResetAndClose}>
                CANCELAR
              </button>
              <button type="submit" className="btn-cyber-primary" disabled={loading}>
                {loading ? 'PROCESANDO...' : 'CONFIRMAR Y PAGAR'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
