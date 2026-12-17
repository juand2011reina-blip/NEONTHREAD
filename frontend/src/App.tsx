import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Configurator } from './components/Configurator';
import { Header } from './components/Header';
import { ShirtViewer3D } from './components/ShirtViewer3D';
import {
  AuthResponse,
  BaseColorOption,
  CartItem,
  Design3D,
  Order,
  Product,
  SizeKey,
  UserPublic,
} from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'studio' | 'admin'>('studio');

  const [products, setProducts] = useState<Product[]>([]);
  const [colors, setColors] = useState<BaseColorOption[]>([]);
  const [designs, setDesigns] = useState<Design3D[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedColor, setSelectedColor] = useState<BaseColorOption | null>(null);
  const [selectedDesign, setSelectedDesign] = useState<Design3D | null>(null);
  const [selectedSize, setSelectedSize] = useState<SizeKey>('M');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [user, setUser] = useState<UserPublic | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  };

  const loadCatalogAndOrders = useCallback(async () => {
    try {
      const [prods, cols, dsns, ords] = await Promise.all([
        api.getProducts(),
        api.getColors(),
        api.getDesigns(),
        api.getOrders(),
      ]);
      setProducts(prods);
      setColors(cols);
      setDesigns(dsns);
      setOrders(ords);
      setApiError(null);

      setSelectedProduct((prev) => {
        if (!prev) return prods[0] || null;
        return prods.find((p) => p.id === prev.id) || prods[0] || null;
      });
      setSelectedColor((prev) => prev || cols[0] || null);
      setSelectedDesign((prev) => prev || dsns[0] || null);
    } catch (err: unknown) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'No se pudo conectar con el backend FastAPI en http://localhost:8000'
      );
    }
  }, []);

  useEffect(() => {
    loadCatalogAndOrders();
  }, [loadCatalogAndOrders]);

  // Asegurar que la talla seleccionada tenga stock al cambiar de modelo
  useEffect(() => {
    if (!selectedProduct) return;
    if ((selectedProduct.stock[selectedSize] ?? 0) <= 0) {
      const available = (['S', 'M', 'L', 'XL'] as SizeKey[]).find(
        (s) => (selectedProduct.stock[s] ?? 0) > 0
      );
      if (available) setSelectedSize(available);
    }
  }, [selectedProduct, selectedSize]);

  const handleAddToCart = () => {
    if (!selectedProduct || !selectedColor || !selectedDesign) return;
    const stockAvail = selectedProduct.stock[selectedSize] ?? 0;
    if (stockAvail <= 0) return;

    const uid = `${selectedProduct.id}-${selectedDesign.id}-${selectedColor.id}-${selectedSize}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.uid === uid);
      if (existing) {
        if (existing.quantity + 1 > stockAvail) {
          showToast(`Límite de stock alcanzado (${stockAvail} unidades)`);
          return prev;
        }
        return prev.map((i) => (i.uid === uid ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          uid,
          product: selectedProduct,
          design: selectedDesign,
          baseColor: selectedColor,
          size: selectedSize,
          quantity: 1,
        },
      ];
    });
    showToast(`Añadido: ${selectedProduct.name} [${selectedDesign.code}] (${selectedSize})`);
  };

  const handleRemoveCartItem = (uid: string) => {
    setCart((prev) => prev.filter((i) => i.uid !== uid));
  };

  const handleAuthenticated = (auth: AuthResponse) => {
    setUser(auth.user);
    setToken(auth.access_token);
    showToast(`Sesión iniciada como ${auth.user.name} [${auth.user.role}]`);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    showToast('Sesión cerrada');
  };

  const handleOrderSuccess = async () => {
    setCart([]);
    await loadCatalogAndOrders();
  };

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div>
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        cartCount={totalItems}
        onOpenCart={() => setIsCartOpen(true)}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      {apiError && (
        <div
          style={{
            background: 'rgba(255, 0, 85, 0.15)',
            borderBottom: '1px solid var(--neon-magenta)',
            padding: '0.75rem 1.75rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: '#ffb3cc',
          }}
        >
          ⚠ BACKEND DESCONECTADO: {apiError} — Ejecuta <code>uvicorn app.main:app --reload</code> en{' '}
          <code>/backend</code>.
        </div>
      )}

      {activeTab === 'studio' ? (
        selectedProduct && selectedColor && selectedDesign ? (
          <main className="studio-workspace">
            <ShirtViewer3D baseColor={selectedColor} design={selectedDesign} />

            <Configurator
              products={products}
              selectedProduct={selectedProduct}
              onSelectProduct={setSelectedProduct}
              colors={colors}
              selectedColor={selectedColor}
              onSelectColor={setSelectedColor}
              designs={designs}
              selectedDesign={selectedDesign}
              onSelectDesign={setSelectedDesign}
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
              onAddToCart={handleAddToCart}
            />
          </main>
        ) : (
          <div style={{ padding: '3rem', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
            CARGANDO TELEMETRÍA DEL CATÁLOGO...
          </div>
        )
      ) : (
        <AdminPanel
          products={products}
          orders={orders}
          user={user}
          token={token}
          onOpenAuth={() => setIsAuthOpen(true)}
          onRefreshData={loadCatalogAndOrders}
          onNotify={showToast}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onRemoveItem={handleRemoveCartItem}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cart}
        user={user}
        onOrderSuccess={handleOrderSuccess}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  );
};
