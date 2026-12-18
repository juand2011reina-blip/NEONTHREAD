import React from 'react';
import { BaseColorOption, Design3D, ImportedImage, Product, SizeKey } from '../types';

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
  importedImage: ImportedImage | null;
  onImportImage: (image: ImportedImage | null) => void;
  onImageError: (message: string) => void;

  selectedSize: SizeKey;
  onSelectSize: (s: SizeKey) => void;

  printScale: number;
  onPrintScaleChange: (scale: number) => void;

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
  importedImage,
  onImportImage,
  onImageError,
  selectedSize,
  onSelectSize,
  printScale,
  onPrintScaleChange,
  onAddToCart,
}) => {
  const currentStock = selectedProduct.stock[selectedSize] ?? 0;
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleImageImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onImageError('Formato no válido. Usa PNG, JPG o WEBP.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      onImageError('La imagen supera el límite de 10 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportImage({ name: file.name, dataUrl: reader.result });
      }
    };
    reader.onerror = () => onImageError('No se pudo leer la imagen seleccionada.');
    reader.readAsDataURL(file);
  };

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
        <label className="section-label" htmlFor="print-scale">
          04 // TAMAÑO DEL ESTAMPADO · {printScale}%
        </label>
        <div className="print-scale-control">
          <span>50%</span>
          <input
            id="print-scale"
            type="range"
            min={50}
            max={150}
            step={5}
            value={printScale}
            onChange={(event) => onPrintScaleChange(Number(event.target.value))}
            aria-label="Tamaño del estampado"
          />
          <span>150%</span>
        </div>
      </div>

      <div>
        <span className="section-label">05 // IMAGEN IMPORTADA (OPCIONAL)</span>
        <input
          ref={fileInputRef}
          className="image-input"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleImageImport}
        />
        {importedImage ? (
          <div className="imported-image-row">
            <img src={importedImage.dataUrl} alt="Vista previa del diseño importado" />
            <div>
              <strong>{importedImage.name}</strong>
              <span>Se aplica sobre el gráfico frontal.</span>
            </div>
            <button type="button" className="remove-image-btn" onClick={() => onImportImage(null)}>
              QUITAR
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="image-import-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            + IMPORTAR PNG, JPG O WEBP
          </button>
        )}
      </div>

      <div>
        <span className="section-label">06 // TALLA E INVENTARIO EN TIEMPO REAL</span>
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
