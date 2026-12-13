import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LocationSection } from './components/LocationSection';
import { Navbar } from './components/Navbar';
import { RainCanvas3D } from './components/RainCanvas3D';
import { INITIAL_JEANS } from './data/initialJeans';
import { DenimFit, JeanProduct, RainMode } from './types/denim';

const AdminModal = lazy(() =>
  import('./components/AdminModal').then((m) => ({ default: m.AdminModal }))
);
const ProductDetailModal = lazy(() =>
  import('./components/ProductDetailModal').then((m) => ({ default: m.ProductDetailModal }))
);
const FashionHookModal = lazy(() =>
  import('./components/FashionHookModal').then((m) => ({ default: m.FashionHookModal }))
);

const STORAGE_KEY = 'lublok_boah_jeans_inventory_v1';
const AUTH_SESSION_KEY = 'lublok_boah_admin_session_v1';

function isValidJeanProduct(item: unknown): item is JeanProduct {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Partial<JeanProduct>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.fit === 'string' &&
    typeof candidate.price === 'number' &&
    Number.isFinite(candidate.price) &&
    Array.isArray(candidate.sizes) &&
    (candidate.status === 'available' || candidate.status === 'sold_out')
  );
}

function normalizeImagePath(imageUrl: string): string {
  if (imageUrl.startsWith('/src/assets/')) {
    return `.${imageUrl}`;
  }
  return imageUrl;
}

function loadInitialJeans(): JeanProduct[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_JEANS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const sanitized = parsed.filter(isValidJeanProduct).map((item) => ({
        ...item,
        imageUrl: normalizeImagePath(item.imageUrl ?? ''),
      }));
      return sanitized.length > 0 ? sanitized : INITIAL_JEANS;
    }
    return INITIAL_JEANS;
  } catch {
    return INITIAL_JEANS;
  }
}

export default function App() {
  const [jeans, setJeans] = useState<JeanProduct[]>(() => loadInitialJeans());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFit, setSelectedFit] = useState<DenimFit | 'Todos'>('Todos');
  const [selectedSize, setSelectedSize] = useState<string>('Todas');
  const [rainMode, setRainMode] = useState<RainMode>('normal');

  const [activeJean, setActiveJean] = useState<JeanProduct | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isFashionHookOpen, setIsFashionHookOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Persist every inventory modification to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(jeans));
    } catch {
      // Ignore quota errors silently if storage is restricted
    }
  }, [jeans]);

  // Public catalog strictly hides out-of-stock products
  const publicAvailableJeans = useMemo(
    () => jeans.filter((item) => item.status === 'available'),
    [jeans]
  );

  const filteredPublicJeans = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return publicAvailableJeans.filter((jean) => {
      const matchesFit = selectedFit === 'Todos' || jean.fit === selectedFit;
      const matchesSize = selectedSize === 'Todas' || jean.sizes.includes(selectedSize);

      if (!normalizedQuery) {
        return matchesFit && matchesSize;
      }

      const searchable = `${jean.name} ${jean.fit} ${jean.wash} ${jean.sku} ${jean.description}`.toLowerCase();
      return matchesFit && matchesSize && searchable.includes(normalizedQuery);
    });
  }, [publicAvailableJeans, searchQuery, selectedFit, selectedSize]);

  const featuredJean = useMemo(() => {
    return (
      publicAvailableJeans.find((item) => item.fit === 'Wide Leg') ?? publicAvailableJeans[0]
    );
  }, [publicAvailableJeans]);

  const handleCycleRainMode = useCallback(() => {
    setRainMode((prev) => {
      if (prev === 'normal') return 'subtle';
      if (prev === 'subtle') return 'paused';
      return 'normal';
    });
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedFit('Todos');
    setSelectedSize('Todas');
  }, []);

  const handleAuthenticate = () => {
    setIsAdminAuthenticated(true);
    try {
      window.sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
    } catch {
      // Ignore storage error
    }
  };

  const handleLogout = () => {
    setIsAdminAuthenticated(false);
    try {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Ignore storage error
    }
  };

  const handleToggleStatus = (id: string) => {
    setJeans((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'available' ? 'sold_out' : 'available' }
          : item
      )
    );
    if (activeJean?.id === id) {
      setActiveJean(null);
    }
  };

  const handleDeleteProduct = (id: string) => {
    setJeans((prev) => prev.filter((item) => item.id !== id));
    if (activeJean?.id === id) {
      setActiveJean(null);
    }
  };

  const handleClearAllSoldOut = () => {
    setJeans((prev) => prev.filter((item) => item.status !== 'sold_out'));
  };

  const handleAddProduct = (newProduct: Omit<JeanProduct, 'id' | 'createdAt'>) => {
    const entry: JeanProduct = {
      ...newProduct,
      id: `lb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setJeans((prev) => [entry, ...prev]);
  };

  const handleResetCatalog = () => {
    setJeans(INITIAL_JEANS);
    setActiveJean(null);
  };

  return (
    <div className="relative flex min-h-screen flex-col text-slate-100">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Interactive 3D Runway Corridor & Rain Canvas Background */}
      <RainCanvas3D mode={rainMode} />

      {/* Top Glassy Navigation Bar */}
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        rainMode={rainMode}
        onCycleRainMode={handleCycleRainMode}
        onOpenAdmin={() => setIsAdminOpen(true)}
        isAdminAuthenticated={isAdminAuthenticated}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1">
        <HeroSection
          availableCount={publicAvailableJeans.length}
          featuredJean={featuredJean}
          onSelectFeatured={setActiveJean}
          onOpenFashionHook={() => setIsFashionHookOpen(true)}
        />

        <CatalogSection
          jeans={filteredPublicJeans}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedFit={selectedFit}
          onSelectFit={setSelectedFit}
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          onSelectJean={setActiveJean}
          onResetFilters={handleResetFilters}
          onOpenFashionHook={() => setIsFashionHookOpen(true)}
        />

        <LocationSection />
      </main>

      {/* Footer with Developer & Fiscal Details */}
      <Footer />

      <Suspense fallback={null}>
        {/* Quick Detail Glassy Modal */}
        <ProductDetailModal jean={activeJean} onClose={() => setActiveJean(null)} />

        {/* Interactive Fashion Hook & Style Silhouette Modal */}
        <FashionHookModal
          isOpen={isFashionHookOpen}
          onClose={() => setIsFashionHookOpen(false)}
          availableJeans={publicAvailableJeans}
          onApplyFitFilter={(fit) => {
            setSelectedFit(fit);
            setSelectedSize('Todas');
          }}
          onSelectJean={setActiveJean}
        />

        {/* Protected Admin Modal */}
        <AdminModal
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          isAuthenticated={isAdminAuthenticated}
          onAuthenticate={handleAuthenticate}
          onLogout={handleLogout}
          jeans={jeans}
          onToggleStatus={handleToggleStatus}
          onDeleteProduct={handleDeleteProduct}
          onClearAllSoldOut={handleClearAllSoldOut}
          onAddProduct={handleAddProduct}
          onResetCatalog={handleResetCatalog}
        />
      </Suspense>
    </div>
  );
}
