import React from 'react';
import { Order, UserPublic } from '../types';

interface DashboardProps {
  user: UserPublic;
  designCount: number;
  orders: Order[];
  onNavigate: (page: 'studio' | 'designs' | 'orders') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  designCount,
  orders,
  onNavigate,
}) => (
  <main className="content-page dashboard-page">
    <div className="page-heading">
      <p className="auth-eyebrow">PANEL DE CONTROL // {user.role}</p>
      <h1>Bienvenido, {user.name}</h1>
      <p>Tu espacio NEONTHREAD: descubre estampados, configura prendas y revisa tus compras.</p>
    </div>

    <section className="dashboard-stats" aria-label="Resumen de cuenta">
      <article className="dashboard-stat">
        <span>DISEÑOS DISPONIBLES</span>
        <strong>{designCount}</strong>
      </article>
      <article className="dashboard-stat">
        <span>MIS PEDIDOS</span>
        <strong>{orders.length}</strong>
      </article>
      <article className="dashboard-stat">
        <span>ÚLTIMO ESTADO</span>
        <strong className="dashboard-status">
          {orders[0]?.status.replace(/_/g, ' ') || 'SIN PEDIDOS'}
        </strong>
      </article>
    </section>

    <section className="dashboard-links">
      <button className="dashboard-link" onClick={() => onNavigate('studio')}>
        <span>01 // ESTUDIO 3D</span>
        <strong>Diseña tu próxima prenda</strong>
        <small>Elige modelo, color, talla y estampado.</small>
      </button>
      <button className="dashboard-link" onClick={() => onNavigate('designs')}>
        <span>02 // GALERÍA</span>
        <strong>Explorar todos los diseños</strong>
        <small>{designCount} estampados disponibles en el catálogo.</small>
      </button>
      <button className="dashboard-link" onClick={() => onNavigate('orders')}>
        <span>03 // PEDIDOS</span>
        <strong>Seguir mis pedidos</strong>
        <small>Revisa el estado de tus compras recientes.</small>
      </button>
    </section>

    {orders[0] && (
      <section className="dashboard-latest">
        <div>
          <span className="design-code">PEDIDO MÁS RECIENTE · {orders[0].id}</span>
          <h2>{orders[0].status.replace(/_/g, ' ')}</h2>
          <p>{orders[0].items.length} artículos · ${orders[0].total.toFixed(2)} USD</p>
        </div>
        <button className="nav-btn" onClick={() => onNavigate('orders')}>VER MIS PEDIDOS</button>
      </section>
    )}
  </main>
);
