import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Design3D, Order, OrderStatus, PatternType, Product, SizeKey, UserPublic } from '../types';

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  user: UserPublic | null;
  token: string | null;
  onOpenAuth: () => void;
  onRefreshData: () => Promise<void>;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const SIZES: SizeKey[] = ['S', 'M', 'L', 'XL'];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  orders,
  user,
  token,
  onOpenAuth,
  onRefreshData,
  onNotify,
}) => {
  const [draftStocks, setDraftStocks] = useState<Record<string, Record<SizeKey, number>>>(() => {
    const map: Record<string, Record<SizeKey, number>> = {};
    products.forEach((p) => {
      map[p.id] = { ...p.stock };
    });
    return map;
  });

  const [code, setCode] = useState('NT-CYBER//07');
  const [name, setName] = useState('');
  const [patternType, setPatternType] = useState<PatternType>('cyber_skull');
  const [primaryNeon, setPrimaryNeon] = useState('#00F3FF');
  const [secondaryNeon, setSecondaryNeon] = useState('#FF0055');

  useEffect(() => {
    setDraftStocks((prev) => {
      const next: Record<string, Record<SizeKey, number>> = {};
      products.forEach((product) => {
        next[product.id] = prev[product.id] ? { ...prev[product.id] } : { ...product.stock };
      });
      return next;
    });
  }, [products]);

  if (!user || user.role !== 'ADMIN' || !token) {
    return (
      <div className="admin-container">
        <div className="admin-card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h3>ACCESO RESTRINGIDO // MÓDULO ADMINISTRADOR (RF-04)</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '0.75rem 0 1.25rem' }}>
            Inicia sesión con una cuenta con rol <strong>ADMIN</strong> para modificar inventario por
            talla y publicar nuevos gráficos neón.
          </p>
          <button
            className="btn-cyber-primary"
            style={{ maxWidth: '280px', margin: '0 auto' }}
            onClick={onOpenAuth}
          >
            AUTENTICAR COMO ADMIN
          </button>
        </div>
      </div>
    );
  }

  const handleStockInput = (productId: string, size: SizeKey, val: string) => {
    const num = Math.max(0, parseInt(val || '0', 10));
    setDraftStocks((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || { S: 0, M: 0, L: 0, XL: 0 }),
        [size]: num,
      },
    }));
  };

  const handleSaveStock = async (product: Product) => {
    const updated = draftStocks[product.id] || product.stock;
    try {
      await api.updateStock(product.id, updated, token);
      await onRefreshData();
      onNotify(`Stock actualizado en FastAPI para ${product.name}`, 'success');
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : 'Error al actualizar stock', 'error');
    }
  };

  const handleCreateDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await api.createDesign(
        {
          code,
          name,
          pattern_type: patternType,
          primary_neon: primaryNeon,
          secondary_neon: secondaryNeon,
          glow_intensity: 1.6,
        },
        token
      );
      setName('');
      await onRefreshData();
      onNotify(`Nuevo estampado neón "${name}" publicado en catálogo 3D`, 'success');
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : 'Error al crear diseño', 'error');
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await api.updateOrderStatus(orderId, status, token);
      await onRefreshData();
      onNotify(`Orden ${orderId} actualizada a ${status}`, 'success');
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : 'Error actualizando orden', 'error');
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-grid">
        <div className="admin-card">
          <h3>INVENTARIO POR TALLA (SINCRONIZADO CON VISOR 3D)</h3>
          <table className="stock-table">
            <thead>
              <tr>
                <th>MODELO</th>
                {SIZES.map((s) => (
                  <th key={s}>{s}</th>
                ))}
                <th>ACCIÓN</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => {
                const rowStock = draftStocks[prod.id] || prod.stock;
                return (
                  <tr key={prod.id}>
                    <td>
                      <strong>{prod.name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {prod.sku}
                      </div>
                    </td>
                    {SIZES.map((sz) => (
                      <td key={sz}>
                        <input
                          type="number"
                          min={0}
                          className="stock-input"
                          value={rowStock[sz]}
                          onChange={(e) => handleStockInput(prod.id, sz, e.target.value)}
                        />
                      </td>
                    ))}
                    <td>
                      <button className="save-mini-btn" onClick={() => handleSaveStock(prod)}>
                        GUARDAR
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="admin-card">
          <h3>PUBLICAR NUEVO ESTAMPADO NEÓN (US-04)</h3>
          <form onSubmit={handleCreateDesign}>
            <div className="form-group">
              <label>CÓDIGO TÉCNICO</label>
              <input
                required
                className="cyber-input"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>NOMBRE DEL DISEÑO</label>
              <input
                required
                className="cyber-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Chrome Dragon Override"
              />
            </div>

            <div className="form-group">
              <label>GEOMETRÍA PROCEDURAL 3D</label>
              <select
                className="cyber-input"
                value={patternType}
                onChange={(e) => setPatternType(e.target.value as PatternType)}
              >
                <option value="cyber_skull">Cyber Skull</option>
                <option value="katana_grid">Katana Grid</option>
                <option value="neural_wave">Neural Wave</option>
                <option value="tokyo_kanji">Neo-Tokyo Kanji</option>
                <option value="mecha_wing">Mecha Wing</option>
                <option value="glitch_core">Glitch Core</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.85rem' }}>
              <div className="form-group" style={{ flex: 1, marginTop: 0 }}>
                <label>NEÓN PRIMARIO</label>
                <input
                  type="color"
                  value={primaryNeon}
                  onChange={(e) => setPrimaryNeon(e.target.value)}
                  style={{ width: '100%', height: '38px', background: 'transparent', border: 'none' }}
                />
              </div>
              <div className="form-group" style={{ flex: 1, marginTop: 0 }}>
                <label>NEÓN SECUNDARIO</label>
                <input
                  type="color"
                  value={secondaryNeon}
                  onChange={(e) => setSecondaryNeon(e.target.value)}
                  style={{ width: '100%', height: '38px', background: 'transparent', border: 'none' }}
                />
              </div>
            </div>

            <button type="submit" className="btn-cyber-primary" style={{ marginTop: '1rem' }}>
              INYECTAR DISEÑO AL CATÁLOGO
            </button>
          </form>
        </div>
      </div>

      <div className="admin-card">
        <h3>REGISTRO DE PEDIDOS ({orders.length})</h3>
        {orders.map((ord) => (
          <div key={ord.id} className="order-row">
            <div>
              <strong>{ord.id}</strong> — {ord.customer_name} ({ord.customer_email})
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Dirección: {ord.shipping_address} · Total:{' '}
                <span style={{ color: 'var(--neon-green)' }}>${ord.total.toFixed(2)} USD</span>
              </div>
            </div>

            <select
              className="cyber-input"
              value={ord.status}
              onChange={(e) => handleStatusChange(ord.id, e.target.value as OrderStatus)}
            >
              <option value="PAGADO">PAGADO</option>
              <option value="EN_PRODUCCION">EN_PRODUCCION</option>
              <option value="ENVIADO">ENVIADO</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
};
