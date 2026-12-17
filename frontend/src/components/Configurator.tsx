import React from 'react';
import { BaseColorOption, Design3D, Product, SizeKey } from '../types';

interface ConfiguratorProps {
  products: Product[];
  selectedProduct: Product;
  onSelectProduct: (p: Product) => void;

  colors: BaseColorOption[];
  selectedColor: BaseColorOption;
  onSelectColor: (c: BaseColorOption) => void;

  designs: Design3D[];
  selectedDesign: Design3D;
  onSelectDesign: (d: Design3D) => void;

  selectedSize: SizeKey;
  onSelectSize: (s: SizeKey) => void;

  onAddToCart: () => void;
}

const ALL_SIZES: SizeKey[] = ['S', 'M', 'L', 'XL'];

export const Configurator: React.FC<ConfiguratorProps> = ({
  products,
  selectedProduct,
  onSelectProduct,
  colors,
  selectedColor,
  onSelectColor,
  designs,
  selectedDesign,
  onSelectDesign,
  selectedSize,
  onSelectSize,
  onAddToCart,
}) => {
  const currentStock = selectedProduct.stock[selectedSize] ?? 0;

  return (
    <section className="configurator-panel">
      <div>
        <span className="section-label">01 // SELECCIÓN DE CHASIS TEXTIL</span>
        <div className="model-grid">
          {products.map((prod) => (
            <button
              key={prod.id}
              className={`model-card ${prod.id === selectedProduct.id ? 'selected' : ''}`}
              onClick={() => onSelectProduct(prod)}
            >
              <div className="model-card-title">{prod.name}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{prod.fit}</div>
              <div className="model-card-price">${prod.price.toFixed(2)} USD</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="section-label">02 // COLOR BASE DEL TEJIDO (4 VARIANTES)</span>
        <div className="color-swatches">
          {colors.map((color) => (
            <button
              key={color.id}
              className={`swatch-btn ${color.id === selectedColor.id ? 'selected' : ''}`}
              onClick={() => onSelectColor(color)}
            >
              <span className="swatch-dot" style={{ backgroundColor: color.hex }} />
              {color.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="section-label">03 // GRÁFICO REACTIVO NEÓN ({designs.length} ESTAMPADOS)</span>
        <div className="designs-grid">
          {designs.map((dsn) => (
            <button
              key={dsn.id}
              className={`design-chip ${dsn.id === selectedDesign.id ? 'selected' : ''}`}
              onClick={() => onSelectDesign(dsn)}
            >
              <div>
                <div className="design-code">{dsn.code}</div>
                <div style={{ fontWeight: 600 }}>{dsn.name}</div>
              </div>
              <div className="neon-dual-dot">
                <span style={{ backgroundColor: dsn.primary_neon }} />
                <span style={{ backgroundColor: dsn.secondary_neon }} />
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="section-label">04 // TALLA E INVENTARIO EN TIEMPO REAL</span>
        <div className="sizes-row">
          {ALL_SIZES.map((sz) => {
            const qty = selectedProduct.stock[sz] ?? 0;
            const outOfStock = qty <= 0;
            return (
              <button
                key={sz}
                disabled={outOfStock}
                className={`size-btn ${selectedSize === sz && !outOfStock ? 'selected' : ''} ${
                  outOfStock ? 'out-of-stock' : ''
                }`}
                onClick={() => onSelectSize(sz)}
              >
                <strong>{sz}</strong>
                <span className="size-stock-hint">{outOfStock ? 'AGOTADO' : `${qty} DISP`}</span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        className="btn-cyber-primary"
        disabled={currentStock <= 0}
        onClick={onAddToCart}
      >
        {currentStock > 0
          ? `AÑADIR CONFIGURACIÓN AL CARRITO — $${selectedProduct.price.toFixed(2)}`
          : 'TALLA SIN STOCK DISPONIBLE'}
      </button>
    </section>
  );
};
