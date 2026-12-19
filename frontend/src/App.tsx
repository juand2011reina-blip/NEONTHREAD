import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { api } from './api';
import { AdminPanel } from './components/AdminPanel';
import { AuthPage } from './components/AuthPage';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Configurator } from './components/Configurator';
import { Dashboard } from './components/Dashboard';
import { DesignGallery } from './components/DesignGallery';
import { Header } from './components/Header';
import { OrderHistory } from './components/OrderHistory';
import { ShirtViewer3D } from './components/ShirtViewer3D';
import {
  AuthResponse,
  BaseColorOption,
  CartItem,
  Design3D,
  ImportedImage,
  Order,
  Product,
  SizeKey,
  UserPublic,
} from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'studio' | 'designs' | 'orders' | 'admin'>(
    'dashboard'
  );

  const [products, setProducts] = useState<Product[]>([]);
  const [colors, setColors] = useState<BaseColorOption[]>([]);
  const [designs, setDesigns] = useState<Design3D[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedColor, setSelectedColor] = useState<BaseColorOption | null>(null);
  const [selectedDesign, setSelectedDesign] = useState<Design3D | null>(null);
  const [selectedSize, setSelectedSize] = useState<SizeKey>('M');
  const [printScale, setPrintScale] = useState(100);
  const [importedImage, setImportedImage] = useState<ImportedImage | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const [user, setUser] = useState<UserPublic | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('neonthread-token'));
  const [authReady, setAuthReady] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'info') => {
    toast[type](msg);
  };

  const loadCatalogAndOrders = useCallback(async (accessToken: string) => {
    try {
      const [prods, cols, dsns, ords] = await Promise.all([
        api.getProducts(),
        api.getColors(),
        api.getDesigns(),
        api.getOrders(accessToken),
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
    let active = true;
    if (!token) {
      setAuthReady(true);
      setUser(null);
      return () => {
        active = false;
      };
    }

    api.getCurrentUser(token)
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        localStorage.removeItem('neonthread-token');
        if (active) {
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (user && token) loadCatalogAndOrders(token);
  }, [user, token, loadCatalogAndOrders]);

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

    const uid = `${selectedProduct.id}-${selectedDesign.id}-${selectedColor.id}-${selectedSize}-${printScale}-${importedImage?.name || 'no-image'}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.uid === uid);
      if (existing) {
        if (existing.quantity + 1 > stockAvail) {
          showToast(`Límite de stock alcanzado (${stockAvail} unidades)`, 'error');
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
          printScale,
          quantity: 1,
          importedImage,
        },
      ];
    });
    showToast(`Añadido: ${selectedProduct.name} [${selectedDesign.code}] (${selectedSize})`, 'success');
  };

  const handleRemoveCartItem = (uid: string) => {
    setCart((prev) => prev.filter((i) => i.uid !== uid));
  };

  const handleAuthenticated = (auth: AuthResponse) => {
    setUser(auth.user);
    setToken(auth.access_token);
    localStorage.setItem('neonthread-token', auth.access_token);
    setActiveTab('dashboard');
    showToast(`Sesión iniciada como ${auth.user.name} [${auth.user.role}]`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('neonthread-token');
    setUser(null);
    setToken(null);
    setCart([]);
    showToast('Sesión cerrada');
  };

  const handleOrderSuccess = async () => {
    setCart([]);
    if (token) await loadCatalogAndOrders(token);
  };

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);

  if (!authReady) {
    return (
      <main className="auth-page">
        <p className="auth-eyebrow">VERIFICANDO SESIÓN...</p>
      </main>
    );
  }

  if (!user || !token) {
    return <AuthPage onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div>
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        cartCount={totalItems}
        onOpenCart={() => setIsCartOpen(true)}
        user={user}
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

      {activeTab === 'dashboard' ? (
        <Dashboard
          user={user}
          designCount={designs.length}
          orders={orders}
          onNavigate={setActiveTab}
        />
      ) : activeTab === 'designs' ? (
        <DesignGallery
          designs={designs}
          onUseDesign={(design) => {
            setSelectedDesign(design);
            setActiveTab('studio');
          }}
        />
      ) : activeTab === 'orders' ? (
        <OrderHistory orders={orders} />
      ) : activeTab === 'studio' ? (
        selectedProduct && selectedColor && selectedDesign ? (
          <main className="studio-workspace">
            <ShirtViewer3D
              product={selectedProduct}
              baseColor={selectedColor}
              design={selectedDesign}
              importedImage={importedImage}
              size={selectedSize}
              printScale={printScale}
              onNotify={showToast}
            />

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
              importedImage={importedImage}
              onImportImage={(image) => {
                setImportedImage(image);
                showToast(
                  image ? `Imagen importada: ${image.name}` : 'Imagen importada eliminada',
                  'success'
                );
              }}
              onImageError={(message) => showToast(message, 'error')}
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
              printScale={printScale}
              onPrintScaleChange={setPrintScale}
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
          onOpenAuth={handleLogout}
          onRefreshData={() => loadCatalogAndOrders(token)}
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
        token={token}
        onOrderSuccess={handleOrderSuccess}
      />

    </div>
  );
};
