import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  PackageCheck,
  PackageX,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AdminInventoryFilter,
  DENIM_FITS,
  DENIM_SIZES,
  DenimFit,
  JeanProduct,
  JeanStatus,
} from '../types/denim';
import { DenimImage } from './DenimImage';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  onAuthenticate: () => void;
  onLogout: () => void;
  jeans: JeanProduct[];
  onToggleStatus: (id: string) => void;
  onDeleteProduct: (id: string) => void;
  onClearAllSoldOut: () => void;
  onAddProduct: (product: Omit<JeanProduct, 'id' | 'createdAt'>) => void;
  onResetCatalog: () => void;
}

const ADMIN_PASSCODE = 'lublokboah2026';

export function AdminModal({
  isOpen,
  onClose,
  isAuthenticated,
  onAuthenticate,
  onLogout,
  jeans,
  onToggleStatus,
  onDeleteProduct,
  onClearAllSoldOut,
  onAddProduct,
  onResetCatalog,
}: AdminModalProps) {
  // Login state
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard tabs & filters
  const [activeTab, setActiveTab] = useState<'inventory' | 'add'>('inventory');
  const [filter, setFilter] = useState<AdminInventoryFilter>('all');
  const [confirmClearSoldOut, setConfirmClearSoldOut] = useState(false);
  const [confirmResetDemo, setConfirmResetDemo] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Add New Jean form state
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [fit, setFit] = useState<DenimFit>('Mom Jeans');
  const [wash, setWash] = useState('');
  const [price, setPrice] = useState('45');
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['26', '28', '30', '32']);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [status, setStatus] = useState<JeanStatus>('available');
  const [formError, setFormError] = useState('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!feedbackBanner) return;
    const timer = setTimeout(() => setFeedbackBanner(null), 3200);
    return () => clearTimeout(timer);
  }, [feedbackBanner]);

  const counts = useMemo(() => {
    const available = jeans.filter((j) => j.status === 'available').length;
    const soldOut = jeans.filter((j) => j.status === 'sold_out').length;
    return { total: jeans.length, available, soldOut };
  }, [jeans]);

  const filteredJeans = useMemo(() => {
    if (filter === 'available') return jeans.filter((j) => j.status === 'available');
    if (filter === 'sold_out') return jeans.filter((j) => j.status === 'sold_out');
    return jeans;
  }, [jeans, filter]);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSCODE) {
      setAuthError('');
      setPassword('');
      onAuthenticate();
    } else {
      setAuthError('Contraseña incorrecta. Verifica la clave de acceso e intenta nuevamente.');
    }
  };

  const toggleFormSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Selecciona un archivo de imagen válido (JPG, PNG o WebP).');
      return;
    }

    setIsProcessingImage(true);
    setFormError('');

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setIsProcessingImage(false);
        setFormError('No se pudo leer el archivo seleccionado.');
        return;
      }

      // Compress to keep localStorage lightweight and fast
      const img = new Image();
      img.onload = () => {
        const maxWidth = 720;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setImageUrl(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          setImageUrl(result);
        }
        setIsProcessingImage(false);
      };
      img.onerror = () => {
        setImageUrl(result);
        setIsProcessingImage(false);
      };
      img.src = result;
    };
    reader.onerror = () => {
      setIsProcessingImage(false);
      setFormError('Error al cargar la imagen desde tu dispositivo.');
    };
    reader.readAsDataURL(file);
  };

  const handleCreateJean = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = name.trim();
    const trimmedWash = wash.trim();
    const numericPrice = Number(price);

    if (!trimmedName) {
      setFormError('Ingresa el nombre del modelo.');
      return;
    }
    if (!trimmedWash) {
      setFormError('Indica el lavado o color del denim.');
      return;
    }
    if (selectedSizes.length === 0) {
      setFormError('Selecciona al menos una talla disponible.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError('Ingresa un precio válido mayor a cero.');
      return;
    }

    const generatedSku =
      sku.trim() ||
      `LB-${fit.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;

    const sortedSizes = [...selectedSizes].sort((a, b) => Number(a) - Number(b));

    onAddProduct({
      sku: generatedSku,
      name: trimmedName,
      fit,
      wash: trimmedWash,
      sizes: sortedSizes,
      price: numericPrice,
      description:
        description.trim() ||
        `Modelo ${trimmedName} en corte ${fit} con acabado ${trimmedWash}, confeccionado por Lublok Boah .C.A.`,
      imageUrl: imageUrl.trim(),
      status,
    });

    // Reset form
    setName('');
    setSku('');
    setWash('');
    setPrice('45');
    setDescription('');
    setImageUrl('');
    setStatus('available');
    setActiveTab('inventory');
    setFilter('all');
    setFeedbackBanner(`"${trimmedName}" agregado al inventario.`);
  };

  const handleConfirmClearAll = () => {
    const removed = counts.soldOut;
    onClearAllSoldOut();
    setConfirmClearSoldOut(false);
    setFeedbackBanner(
      `Se eliminaron definitivamente ${removed} ${
        removed === 1 ? 'producto agotado' : 'productos agotados'
      }.`
    );
  };

  const handleConfirmResetDemo = () => {
    onResetCatalog();
    setConfirmResetDemo(false);
    setFeedbackBanner('Catálogo restaurado a la colección inicial.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      onClick={onClose}
    >
      <div
        className={`glassy-modal glassy-scroll relative max-h-[92vh] w-full overflow-y-auto rounded-3xl ${
          isAuthenticated ? 'max-w-5xl' : 'max-w-md'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-cyan-400/20 bg-[#040a18]/92 px-6 py-4 backdrop-blur-xl">
          <div>
            <p className="text-xs tracking-wider text-cyan-300">
              Lublok Boah .C.A. · RIF J-501179077
            </p>
            <h2 id="admin-modal-title" className="font-display text-2xl font-semibold text-white">
              {isAuthenticated ? 'Panel de Administración e Inventario' : 'Acceso Administrativo'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setConfirmClearSoldOut(false);
                  setConfirmResetDemo(false);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-3 text-xs font-medium text-slate-200 transition-colors hover:border-white/35 hover:text-white whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cerrar sesión</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel de administración"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/[0.06] text-slate-200 transition-colors hover:border-white/40 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Unauthenticated Gate */}
        {!isAuthenticated ? (
          <form onSubmit={handleLoginSubmit} className="p-6 sm:p-8">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-400/15 text-cyan-300 shadow-[0_0_20px_-6px_rgba(34,211,238,0.6)]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>

            <p className="text-sm leading-relaxed text-slate-300">
              Ingresa la contraseña administrativa para gestionar disponibilidad, agregar nuevos
              modelos o eliminar jeans agotados del catálogo.
            </p>

            <div className="mt-5">
              <label htmlFor="admin-password-input" className="block text-xs font-medium text-slate-300">
                Contraseña de acceso
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  placeholder="Ingresa la contraseña"
                  autoFocus
                  className="glassy-input w-full rounded-xl py-2.5 pl-4 pr-11 text-sm text-white placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {authError && (
                <p
                  role="alert"
                  className="mt-2.5 flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn-cyan-glow mt-6 flex h-11 w-full items-center justify-center rounded-xl px-5 text-sm font-semibold"
            >
              Ingresar al panel
            </button>
          </form>
        ) : (
          /* Authenticated Dashboard */
          <div className="p-5 sm:p-7">
            {/* Summary Metrics */}
            <div className="grid grid-cols-3 gap-3 sm:gap-5">
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4">
                <p className="text-xs text-slate-400">Total inventario</p>
                <p className="font-mono-tabular mt-1 text-2xl font-semibold text-white">
                  {counts.total}
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4">
                <p className="text-xs text-slate-400">Disponibles</p>
                <p className="font-mono-tabular mt-1 text-2xl font-semibold text-emerald-300">
                  {counts.available}
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4">
                <p className="text-xs text-slate-400">Agotados</p>
                <p className="font-mono-tabular mt-1 text-2xl font-semibold text-amber-300">
                  {counts.soldOut}
                </p>
              </div>
            </div>

            {feedbackBanner && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-100"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <span>{feedbackBanner}</span>
              </div>
            )}

            {/* Main Mode Navigation Tabs */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-cyan-400/18 pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('inventory')}
                  className={`h-10 rounded-xl px-4 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    activeTab === 'inventory'
                      ? 'bg-cyan-400 text-slate-950 shadow-[0_0_18px_-4px_rgba(34,211,238,0.65)]'
                      : 'border border-white/15 bg-white/[0.05] text-slate-200 hover:border-cyan-400/40 hover:bg-cyan-400/10'
                  }`}
                >
                  Gestionar inventario ({counts.total})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('add')}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    activeTab === 'add'
                      ? 'bg-cyan-400 text-slate-950 shadow-[0_0_18px_-4px_rgba(34,211,238,0.65)]'
                      : 'border border-white/15 bg-white/[0.05] text-slate-200 hover:border-cyan-400/40 hover:bg-cyan-400/10'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Agregar nuevo jean</span>
                </button>
              </div>

              {activeTab === 'inventory' && (
                <div className="flex flex-wrap items-center gap-2">
                  {/* Prominent Clear All Sold-Out Action */}
                  {counts.soldOut > 0 && !confirmClearSoldOut && (
                    <button
                      type="button"
                      onClick={() => setConfirmClearSoldOut(true)}
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-400/45 bg-rose-500/20 px-4 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-500/35 whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Quitar todos los agotados ({counts.soldOut})</span>
                    </button>
                  )}

                  {!confirmResetDemo ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetDemo(true)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Restaurar inicial</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/[0.08] px-2.5 py-1">
                      <span className="text-xs text-slate-200">¿Restaurar?</span>
                      <button
                        type="button"
                        onClick={handleConfirmResetDemo}
                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-950"
                      >
                        Sí
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetDemo(false)}
                        className="rounded-lg px-2 py-1 text-xs text-slate-300 hover:text-white"
                      >
                        No
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Inline Two-Step Confirmation Banner for Bulk Sold-Out Deletion */}
            {activeTab === 'inventory' && confirmClearSoldOut && (
              <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-rose-400/45 bg-rose-500/15 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Confirmar eliminación definitiva de productos agotados
                    </p>
                    <p className="mt-0.5 text-xs text-rose-100/90">
                      Se retirarán permanentemente {counts.soldOut}{' '}
                      {counts.soldOut === 1 ? 'modelo agotado' : 'modelos agotados'} del inventario
                      guardado. Esta acción no se puede deshacer.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmClearSoldOut(false)}
                    className="h-9 rounded-xl border border-white/25 bg-white/[0.06] px-3.5 text-xs font-medium text-slate-100 hover:bg-white/[0.12]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmClearAll}
                    className="h-9 rounded-xl bg-rose-500 px-4 text-xs font-semibold text-white transition-colors hover:bg-rose-400"
                  >
                    Confirmar eliminación
                  </button>
                </div>
              </div>
            )}

            {/* Tab 1: Inventory Table / Cards */}
            {activeTab === 'inventory' ? (
              <div className="mt-5">
                {/* Status Filter Controls */}
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className={`h-9 rounded-lg px-3 text-xs font-medium transition-colors ${
                      filter === 'all'
                        ? 'bg-cyan-400/20 text-cyan-50 border border-cyan-400/60 shadow-[0_0_14px_-4px_rgba(34,211,238,0.45)]'
                        : 'bg-white/[0.04] text-slate-300 border border-white/15 hover:text-white'
                    }`}
                  >
                    Todos ({counts.total})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter('available')}
                    className={`h-9 rounded-lg px-3 text-xs font-medium transition-colors ${
                      filter === 'available'
                        ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/50'
                        : 'bg-white/[0.04] text-slate-300 border border-white/15 hover:text-white'
                    }`}
                  >
                    Disponibles ({counts.available})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter('sold_out')}
                    className={`h-9 rounded-lg px-3 text-xs font-medium transition-colors ${
                      filter === 'sold_out'
                        ? 'bg-amber-400/20 text-amber-100 border border-amber-300/50'
                        : 'bg-white/[0.04] text-slate-300 border border-white/15 hover:text-white'
                    }`}
                  >
                    Agotados ({counts.soldOut})
                  </button>
                </div>

                {filteredJeans.length === 0 ? (
                  <div className="rounded-2xl border border-white/15 bg-white/[0.03] px-6 py-12 text-center">
                    <p className="text-sm font-medium text-white">
                      No hay productos en esta vista
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Cambia el filtro o agrega un nuevo modelo de jean al catálogo.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredJeans.map((item) => {
                      const isSoldOut = item.status === 'sold_out';
                      return (
                        <div
                          key={item.id}
                          className="flex flex-col justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.04] p-4 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-950">
                              <DenimImage
                                src={item.imageUrl}
                                alt={item.name}
                                fitLabel={item.fit}
                                className="h-full w-full object-cover object-top"
                              />
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono-tabular text-slate-400">{item.sku}</span>
                                <span aria-hidden="true" className="text-slate-500">
                                  ·
                                </span>
                                <span className="text-cyan-300">{item.fit}</span>
                                <span aria-hidden="true" className="text-slate-500">
                                  ·
                                </span>
                                <span
                                  className={`font-medium ${
                                    isSoldOut ? 'text-amber-300' : 'text-emerald-300'
                                  }`}
                                >
                                  {isSoldOut ? 'Agotado (oculto al público)' : 'Disponible'}
                                </span>
                              </div>

                              <h3 className="mt-1 truncate text-base font-semibold text-white">
                                {item.name}
                              </h3>

                              <p className="mt-1 text-xs text-slate-300">
                                <span className="font-mono-tabular font-medium text-white">
                                  ${item.price.toFixed(2)}
                                </span>
                                <span className="mx-2 text-slate-500">·</span>
                                <span>{item.wash}</span>
                                <span className="mx-2 text-slate-500">·</span>
                                <span className="font-mono-tabular">
                                  Tallas: {item.sizes.join(', ')}
                                </span>
                              </p>
                            </div>
                          </div>

                          {/* Row Actions */}
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onToggleStatus(item.id);
                                setFeedbackBanner(
                                  isSoldOut
                                    ? `"${item.name}" marcado como Disponible.`
                                    : `"${item.name}" marcado como Agotado y ocultado del catálogo.`
                                );
                              }}
                              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                isSoldOut
                                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25'
                                  : 'border-amber-400/40 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25'
                              }`}
                            >
                              {isSoldOut ? (
                                <>
                                  <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Marcar Disponible</span>
                                </>
                              ) : (
                                <>
                                  <PackageX className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Marcar Agotado</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProduct(item.id);
                                setFeedbackBanner(
                                  `"${item.name}" eliminado definitivamente del catálogo.`
                                );
                              }}
                              title={
                                isSoldOut
                                  ? 'Eliminar definitivamente este producto agotado'
                                  : 'Eliminar producto del inventario'
                              }
                              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                                isSoldOut
                                  ? 'border-rose-400/50 bg-rose-500/25 text-rose-100 hover:bg-rose-500/40'
                                  : 'border-white/20 bg-white/[0.05] text-slate-300 hover:border-rose-400/40 hover:bg-rose-500/20 hover:text-rose-100'
                              }`}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Eliminar</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              /* Tab 2: Add New Jean Form */
              <form onSubmit={handleCreateJean} className="mt-6 space-y-5">
                {formError && (
                  <p
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-100"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{formError}</span>
                  </p>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="jean-name" className="block text-xs font-medium text-slate-300">
                      Nombre del modelo *
                    </label>
                    <input
                      id="jean-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Brisa Oxford Indigo"
                      className="glassy-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400"
                    />
                  </div>

                  <div>
                    <label htmlFor="jean-sku" className="block text-xs font-medium text-slate-300">
                      Código / SKU (opcional)
                    </label>
                    <input
                      id="jean-sku"
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="Ej. LB-MOM-125"
                      className="glassy-input font-mono-tabular mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400"
                    />
                  </div>

                  <div>
                    <label htmlFor="jean-fit" className="block text-xs font-medium text-slate-300">
                      Corte / Categoría *
                    </label>
                    <select
                      id="jean-fit"
                      value={fit}
                      onChange={(e) => setFit(e.target.value as DenimFit)}
                      className="glassy-input mt-1.5 w-full rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm text-white"
                    >
                      {DENIM_FITS.map((itemFit) => (
                        <option key={itemFit} value={itemFit} className="bg-slate-900 text-white">
                          {itemFit}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="jean-wash" className="block text-xs font-medium text-slate-300">
                      Lavado / Color *
                    </label>
                    <input
                      id="jean-wash"
                      type="text"
                      value={wash}
                      onChange={(e) => setWash(e.target.value)}
                      placeholder="Ej. Azul Medio Vintage"
                      className="glassy-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400"
                    />
                  </div>

                  <div>
                    <label htmlFor="jean-price" className="block text-xs font-medium text-slate-300">
                      Precio (USD) *
                    </label>
                    <input
                      id="jean-price"
                      type="number"
                      min="1"
                      step="0.5"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="glassy-input font-mono-tabular mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="jean-status" className="block text-xs font-medium text-slate-300">
                      Estado inicial *
                    </label>
                    <select
                      id="jean-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as JeanStatus)}
                      className="glassy-input mt-1.5 w-full rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm text-white"
                    >
                      <option value="available" className="bg-slate-900 text-white">
                        Disponible (visible en catálogo)
                      </option>
                      <option value="sold_out" className="bg-slate-900 text-white">
                        Agotado (oculto en catálogo)
                      </option>
                    </select>
                  </div>
                </div>

                {/* Sizes Multi-select */}
                <div>
                  <span className="block text-xs font-medium text-slate-300">
                    Tallas disponibles *
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {DENIM_SIZES.map((size) => {
                      const active = selectedSizes.includes(size);
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => toggleFormSize(size)}
                          className={`font-mono-tabular h-9 min-w-[44px] rounded-xl px-3 text-xs font-semibold transition-all ${
                            active
                              ? 'bg-cyan-400 text-slate-950 shadow-[0_0_14px_-4px_rgba(34,211,238,0.55)]'
                              : 'border border-white/20 bg-white/[0.04] text-slate-300 hover:border-cyan-400/45 hover:text-white'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Image URL or Local File Upload */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-8">
                    <label
                      htmlFor="jean-image-url"
                      className="block text-xs font-medium text-slate-300"
                    >
                      URL de imagen o archivo local
                    </label>
                    <input
                      id="jean-image-url"
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://... o sube una fotografía desde tu equipo"
                      className="glassy-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="flex h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-cyan-400/45 bg-cyan-400/15 px-4 text-xs font-semibold text-cyan-50 transition-colors hover:bg-cyan-400/25">
                      <Upload className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      <span>{isProcessingImage ? 'Procesando...' : 'Subir archivo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {imageUrl && (
                  <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.04] p-3">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-white/15">
                      <DenimImage
                        src={imageUrl}
                        alt="Vista previa del jean"
                        fitLabel={fit}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white">Vista previa cargada</p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {imageUrl.startsWith('data:') ? 'Imagen local lista (Base64)' : imageUrl}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="rounded-lg border border-white/20 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                    >
                      Quitar
                    </button>
                  </div>
                )}

                <div>
                  <label htmlFor="jean-desc" className="block text-xs font-medium text-slate-300">
                    Descripción de la prenda
                  </label>
                  <textarea
                    id="jean-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Detalles de tejido, tiro, costuras y confección..."
                    className="glassy-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-cyan-400/18 pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('inventory')}
                    className="h-10 rounded-xl border border-white/20 bg-white/[0.05] px-4 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingImage}
                    className="btn-cyan-glow inline-flex h-10 items-center gap-2 rounded-xl px-5 text-xs font-semibold disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Guardar en catálogo</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
