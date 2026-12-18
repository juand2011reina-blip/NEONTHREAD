import React from 'react';
import { Order } from '../types';

interface OrderHistoryProps {
  orders: Order[];
}

export const OrderHistory: React.FC<OrderHistoryProps> = ({ orders }) => (
  <main className="content-page">
    <div className="page-heading">
      <p className="auth-eyebrow">TU ACTIVIDAD</p>
      <h1>Mis pedidos</h1>
      <p>Consulta el estado y el resumen de las compras de tu cuenta.</p>
    </div>

    {orders.length === 0 ? (
      <div className="empty-state">
        Aún no tienes pedidos. Explora la galería y crea una prenda personalizada.
      </div>
    ) : (
      <div className="order-history">
        {orders.map((order) => (
          <article className="history-card" key={order.id}>
            <div className="history-heading">
              <div>
                <span className="design-code">{order.id}</span>
                <h2>{new Date(order.created_at).toLocaleDateString()}</h2>
              </div>
              <span className="order-status">{order.status.replace(/_/g, ' ')}</span>
            </div>
            <div className="history-items">
              {order.items.length > 0 ? (
                order.items.map((item, index) => (
                  <p key={`${item.product_id}-${item.design_id}-${index}`}>
                    {item.quantity} × {item.product_name} · {item.design_name} ·{' '}
                    {item.print_scale}% · Talla {item.size}
                  </p>
                ))
              ) : (
                <p>Detalle de artículos no disponible.</p>
              )}
            </div>
            <strong className="history-total">${order.total.toFixed(2)} USD</strong>
          </article>
        ))}
      </div>
    )}
  </main>
);
