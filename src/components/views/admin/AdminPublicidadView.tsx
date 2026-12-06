import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  BarChart3,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Crop,
  Edit3,
  Eye,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  List,
  Lock,
  Monitor,
  MousePointerClick,
  Palette,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  Sliders,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  TrendingUp,
  Upload,
  XCircle,
  FileText,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  AD_CATEGORIAS_COMERCIALES,
  AD_COLOR_PALETTES,
  AD_ETIQUETAS,
  AD_LIMITS,
  AD_PLACEMENTS,
  AD_TARGET_AUDIENCES,
  addToAdMediaLibrary,
  buildAppFullBannerPayload,
  computeCtrPct,
  computeDismissRatePct,
  cropExistingImageUrl,
  DEFAULT_AD_STYLE,
  DEFAULT_PHOTO_CROP,
  loadAdCampaigns,
  loadAdMediaLibrary,
  optimizeAdImageFile,
  PUBLICIDAD_EVENT,
  removeFromAdMediaLibrary,
  resetAdPublicidadDemo,
  resolveAccessibleBannerColors,
  saveAdCampaigns,
  type AdCampaign,
  type AdCampaignStatus,
  type AdCampaignType,
  type AdEtiqueta,
  type AdMediaLibraryItem,
  type AdPlacementId,
  type AdTargetAudience,
} from '../../../services/publicidadState';
import { OfficialAdBannerCard } from '../../ads/AdBannerSlot';
import { AppFullPreviewFrame } from '../../ads/AppFullPreviewFrame';
import { AdminInformesPublicitariosView } from './AdminInformesPublicitariosView';

type PubTab = 'dashboard' | 'campanas' | 'editor' | 'preview' | 'informes';
type EditorStep = 1 | 2 | 3 | 4 | 5;

function createBlankCampaign(tipo: AdCampaignType): AdCampaign {
  const isSponsor = tipo === 'patrocinador_permanente';
  return {
    id: `ad_camp_${Date.now()}`,
    nombre: isSponsor ? 'Nuevo Patrocinador Oficial' : 'Nueva Campaña Visual',
    anunciante: isSponsor ? 'Marca Oficial' : 'Comercio Deportivo Demo',
    categoriaComercial: AD_CATEGORIAS_COMERCIALES[0],
    etiquetaPublicitaria: isSponsor ? 'Patrocinador oficial' : 'Promoción especial',
    tipo,
    estado: 'Borrador',
    titulo: isSponsor
      ? 'Patrocinador Oficial de Sección'
      : 'Beneficio exclusivo para miembros',
    descripcion: isSponsor
      ? 'Presencia oficial permanente en espacio reducido.'
      : 'Presenta tu membresía digital en sede para activar tu descuento deportivo.',
    ctaTexto: isSponsor ? 'Conocer más' : 'Ver promoción',
    enlaceUrl: 'https://manager.tenisclub.net/promociones/demo',
    imagenUrl: isSponsor ? undefined : '/assets/photos/privadas/privada_02.webp',
    fondoImagenUrl: undefined,
    encuadreFoto: { ...DEFAULT_PHOTO_CROP },
    estiloVisual: { ...DEFAULT_AD_STYLE },
    ubicaciones: isSponsor ? ['app_ranking'] : ['app_inicio', 'app_canchas'],
    perfilesDestinatarios: ['Todos los usuarios'],
    fechaInicio: '2026-12-06',
    fechaFin: '2027-01-31',
    prioridad: 'Alta',
    rotacion: 'Por prioridad',
    permitirCerrar: !isSponsor,
    stats: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
    actualizadaEn: '2026-12-06',
  };
}

export const AdminPublicidadView: React.FC = () => {
  const { currentUser, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<PubTab>('campanas');
  const [campaigns, setCampaigns] = useState<AdCampaign[]>(() => loadAdCampaigns());
  const [mediaLibrary, setMediaLibrary] = useState<AdMediaLibraryItem[]>(() =>
    loadAdMediaLibrary()
  );

  // Gallery & filter states
  const [statusFilter, setStatusFilter] = useState<'all' | AdCampaignStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | AdCampaignType>('all');
  const [galleryMode, setGalleryMode] = useState<'galeria' | 'tabla'>('galeria');

  // Visual Editor state
  const [draftCampaign, setDraftCampaign] = useState<AdCampaign>(() =>
    JSON.parse(JSON.stringify(loadAdCampaigns()[0] || createBlankCampaign('banner_comercial')))
  );
  const [editorStep, setEditorStep] = useState<EditorStep>(1);
  const [editorPreviewDevice, setEditorPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [editorPreviewPlacement, setEditorPreviewPlacement] = useState<AdPlacementId>('app_inicio');
  const [editorReloadSeq, setEditorReloadSeq] = useState<number>(1);
  const [showJsonSchema, setShowJsonSchema] = useState<boolean>(false);
  const [isProcessingImage, setIsProcessingImage] = useState<boolean>(false);

  // Interactive Full Preview tab state
  const [simDevice, setSimDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [simPlacement, setSimPlacement] = useState<AdPlacementId>('app_inicio');
  const [simAudience, setSimAudience] = useState<AdTargetAudience | 'all'>('all');
  const [simReloadSeq, setSimReloadSeq] = useState<number>(1);
  const [simFocusedCampaignId, setSimFocusedCampaignId] = useState<string>('AUTO');
  const [simLastClosedNotice, setSimLastClosedNotice] = useState<string>('');

  const photoInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => setCampaigns(loadAdCampaigns());
    window.addEventListener(PUBLICIDAD_EVENT, sync);
    return () => window.removeEventListener(PUBLICIDAD_EVENT, sync);
  }, []);

  if (currentUser.rol !== 'superadmin') {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center max-w-lg mx-auto my-10 space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <Shield className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-extrabold text-[#1E2B45]">
          Módulo exclusivo del Super Admin
        </h2>
        <p className="text-xs text-slate-600">
          El editor visual de banners, distribución y estadísticas publicitarias solo puede ser gestionado por el Superadministrador Nacional.
        </p>
      </div>
    );
  }

  // ==================== DASHBOARD METRICS ====================
  const dashboardStats = useMemo(() => {
    const list = campaigns.filter((c) => typeFilter === 'all' || c.tipo === typeFilter);
    let impresiones = 0;
    let clics = 0;
    let cierres = 0;
    let reapariciones = 0;

    for (const c of list) {
      impresiones += c.stats.impresiones;
      clics += c.stats.clics;
      cierres += c.stats.cierres;
      reapariciones += c.stats.reaparicionesVisibles;
    }

    const ctr = computeCtrPct(impresiones, clics);
    const tasaCierre = computeDismissRatePct(impresiones, cierres);
    const highFriction = list
      .filter(
        (c) =>
          c.tipo === 'banner_comercial' &&
          c.stats.impresiones > 0 &&
          computeDismissRatePct(c.stats.impresiones, c.stats.cierres) >= 20
      )
      .sort(
        (a, b) =>
          computeDismissRatePct(b.stats.impresiones, b.stats.cierres) -
          computeDismissRatePct(a.stats.impresiones, a.stats.cierres)
      );

    return { list, impresiones, clics, cierres, reapariciones, ctr, tasaCierre, highFriction };
  }, [campaigns, typeFilter]);

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      if (statusFilter !== 'all' && c.estado !== statusFilter) return false;
      if (typeFilter !== 'all' && c.tipo !== typeFilter) return false;
      return true;
    });
  }, [campaigns, statusFilter, typeFilter]);

  // ==================== CAMPAIGN MUTATIONS ====================
  const persistCampaigns = (next: AdCampaign[], msg?: string) => {
    saveAdCampaigns(next);
    setCampaigns(next);
    if (msg) showToast(msg, 'success');
  };

  const openEditorWithCampaign = (camp: AdCampaign, startStep: EditorStep = 1) => {
    const cloned: AdCampaign = JSON.parse(JSON.stringify(camp));
    setDraftCampaign(cloned);
    setEditorStep(startStep);
    if (cloned.ubicaciones.length > 0) {
      setEditorPreviewPlacement(cloned.ubicaciones[0]);
    }
    setActiveTab('editor');
  };

  const handleSaveDraftWithStatus = (targetStatus?: AdCampaignStatus) => {
    if (!draftCampaign.anunciante.trim() || !draftCampaign.titulo.trim()) {
      showToast('Completa al menos el nombre del anunciante y el titular principal.', 'error');
      return;
    }
    if (draftCampaign.ubicaciones.length === 0) {
      showToast('Selecciona al menos una ubicación de destino en el Paso 5.', 'error');
      return;
    }

    const nextCamp: AdCampaign = {
      ...draftCampaign,
      estado: targetStatus ?? draftCampaign.estado,
      permitirCerrar: draftCampaign.tipo === 'banner_comercial',
      actualizadaEn: '2026-12-06',
    };

    const exists = campaigns.some((c) => c.id === nextCamp.id);
    const next = exists
      ? campaigns.map((c) => (c.id === nextCamp.id ? nextCamp : c))
      : [nextCamp, ...campaigns];

    setDraftCampaign(nextCamp);
    persistCampaigns(
      next,
      nextCamp.estado === 'Activa'
        ? 'Campaña activada y publicada en vista local.'
        : nextCamp.estado === 'Programada'
          ? 'Campaña programada correctamente.'
          : 'Campaña guardada correctamente.'
    );
  };

  const handleSetCampaignStatus = (id: string, nextStatus: AdCampaignStatus) => {
    const next = campaigns.map((c) =>
      c.id === id ? { ...c, estado: nextStatus, actualizadaEn: '2026-12-06' } : c
    );
    persistCampaigns(next, `Campaña marcada como ${nextStatus}.`);
  };

  const handleDuplicateCampaign = (camp: AdCampaign) => {
    const copy: AdCampaign = {
      ...JSON.parse(JSON.stringify(camp)),
      id: `ad_camp_${Date.now()}`,
      nombre: `${camp.nombre} (Copia)`,
      estado: 'Borrador',
      stats: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
      actualizadaEn: '2026-12-06',
    };
    persistCampaigns([copy, ...campaigns], 'Campaña duplicada como borrador.');
    openEditorWithCampaign(copy, 1);
  };

  const handleDeleteCampaign = (id: string) => {
    persistCampaigns(
      campaigns.filter((c) => c.id !== id),
      'Campaña eliminada.'
    );
  };

  const handleVisualizeCampaign = (camp: AdCampaign) => {
    setSimFocusedCampaignId(camp.id);
    if (camp.ubicaciones.length > 0) {
      setSimPlacement(camp.ubicaciones[0]);
    }
    setSimLastClosedNotice('');
    setActiveTab('preview');
  };

  // ==================== IMAGE UPLOAD & CROP HANDLERS ====================
  const handleUploadCommercialPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsProcessingImage(true);
    try {
      const res = await optimizeAdImageFile(file, {
        maxWidth: 1000,
        maxHeight: 620,
        aspecto: draftCampaign.encuadreFoto.aspecto,
        posX: draftCampaign.encuadreFoto.posX,
        posY: draftCampaign.encuadreFoto.posY,
        zoom: draftCampaign.encuadreFoto.zoom,
      });
      setDraftCampaign((prev) => ({ ...prev, imagenUrl: res.dataUrl }));
      const nextLib = addToAdMediaLibrary({
        id: `up_${Date.now()}`,
        nombre: file.name.replace(/\.[^.]+$/, '').slice(0, 28) || 'Foto comercial',
        url: res.dataUrl,
        origen: 'subida',
        tamanoKb: res.sizeKb,
      });
      setMediaLibrary(nextLib);
      showToast(`Fotografía optimizada (${res.sizeKb} KB WebP) y añadida a la biblioteca.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al procesar imagen.', 'error');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleUploadBackgroundPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsProcessingImage(true);
    try {
      const res = await optimizeAdImageFile(file, {
        maxWidth: 1080,
        maxHeight: 420,
        aspecto: '16:9',
      });
      setDraftCampaign((prev) => ({ ...prev, fondoImagenUrl: res.dataUrl }));
      const nextLib = addToAdMediaLibrary({
        id: `bg_${Date.now()}`,
        nombre: `Fondo · ${file.name.replace(/\.[^.]+$/, '').slice(0, 20)}`,
        url: res.dataUrl,
        origen: 'subida',
        tamanoKb: res.sizeKb,
      });
      setMediaLibrary(nextLib);
      showToast(`Imagen de fondo optimizada (${res.sizeKb} KB).`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al procesar fondo.', 'error');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsProcessingImage(true);
    try {
      const res = await optimizeAdImageFile(file, {
        maxWidth: 220,
        maxHeight: 220,
        aspecto: '1:1',
      });
      setDraftCampaign((prev) => ({ ...prev, logoUrl: res.dataUrl }));
      showToast(`Logotipo optimizado (${res.sizeKb} KB).`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al procesar logotipo.', 'error');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleApplyCanvasCrop = async () => {
    if (!draftCampaign.imagenUrl) return;
    setIsProcessingImage(true);
    try {
      const res = await cropExistingImageUrl(draftCampaign.imagenUrl, {
        maxWidth: 960,
        maxHeight: 600,
        aspecto: draftCampaign.encuadreFoto.aspecto,
        posX: draftCampaign.encuadreFoto.posX,
        posY: draftCampaign.encuadreFoto.posY,
        zoom: draftCampaign.encuadreFoto.zoom,
      });
      setDraftCampaign((prev) => ({
        ...prev,
        imagenUrl: res.dataUrl,
        encuadreFoto: { ...prev.encuadreFoto, posX: 50, posY: 50, zoom: 1 },
      }));
      showToast(`Recorte aplicado y optimizado (${res.sizeKb} KB WebP).`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'No se pudo recortar la imagen.', 'error');
    } finally {
      setIsProcessingImage(false);
    }
  };

  // Legibility & WCAG diagnostics for Editor
  const contrastAudit = useMemo(
    () => resolveAccessibleBannerColors(draftCampaign.estiloVisual),
    [draftCampaign.estiloVisual]
  );

  const mobileLegibilityIssues = useMemo(() => {
    const warnings: string[] = [];
    if (draftCampaign.anunciante.length > AD_LIMITS.anunciante) {
      warnings.push(`Anunciante supera ${AD_LIMITS.anunciante} caracteres`);
    }
    if (draftCampaign.titulo.length > AD_LIMITS.titulo) {
      warnings.push(`Titular supera ${AD_LIMITS.titulo} caracteres`);
    }
    if (draftCampaign.descripcion.length > AD_LIMITS.descripcion) {
      warnings.push(`Descripción supera ${AD_LIMITS.descripcion} caracteres`);
    }
    if (draftCampaign.ctaTexto.length > AD_LIMITS.ctaTexto) {
      warnings.push(`Botón supera ${AD_LIMITS.ctaTexto} caracteres`);
    }
    return warnings;
  }, [draftCampaign]);

  const simFocusedCampaign = useMemo(
    () => campaigns.find((c) => c.id === simFocusedCampaignId) || null,
    [campaigns, simFocusedCampaignId]
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            Super Admin · Editor Visual y Gestión Publicitaria
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-0.5">
            Administrador de Publicidad
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Crea banners oficiales con plantilla deportiva uniforme, control automático de contraste, galería real y vista previa multidispositivo.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => openEditorWithCampaign(createBlankCampaign('banner_comercial'), 1)}
            className="px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Banner Oficial</span>
          </button>
          <button
            type="button"
            onClick={() => openEditorWithCampaign(createBlankCampaign('patrocinador_permanente'), 1)}
            className="px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1b2843] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#ACD638]" />
            <span>Nuevo Logotipo Patrocinador</span>
          </button>
        </div>
      </div>

      {/* Top Sub-Tabs */}
      <div className="bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-xs flex flex-wrap gap-1">
        {[
          { id: 'campanas', label: 'Galería y Campañas', icon: LayoutGrid },
          { id: 'editor', label: 'Editor Visual de Banners', icon: Palette },
          { id: 'preview', label: 'Vista Previa App Full', icon: Eye },
          { id: 'dashboard', label: 'Estadísticas Publicitarias', icon: BarChart3 },
          { id: 'informes', label: 'Informes Publicitarios', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as PubTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#273758] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: GALERÍA Y CAMPAÑAS ==================== */}
      {activeTab === 'campanas' && (
        <div className="space-y-5">
          {/* Filters & View Mode Bar */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
              {(['all', 'Activa', 'Programada', 'Borrador', 'Pausada', 'Archivada'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white text-[#1E2B45] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st === 'all' ? 'Todas' : st}
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | AdCampaignType)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1E2B45]"
              >
                <option value="all">Todos los formatos</option>
                <option value="banner_comercial">Banners comerciales</option>
                <option value="patrocinador_permanente">Logotipos patrocinadores</option>
              </select>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setGalleryMode('galeria')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                    galleryMode === 'galeria' ? 'bg-white text-[#1E2B45] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Miniaturas</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryMode('tabla')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                    galleryMode === 'tabla' ? 'bg-white text-[#1E2B45] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Lista</span>
                </button>
              </div>
            </div>
          </div>

          {filteredCampaigns.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-3">
              <p className="text-sm font-extrabold text-[#1E2B45]">
                No hay campañas en este filtro
              </p>
              <p className="text-xs text-slate-500">
                Crea una nueva campaña desde el editor visual o ajusta el estado seleccionado.
              </p>
              <button
                type="button"
                onClick={() => openEditorWithCampaign(createBlankCampaign('banner_comercial'), 1)}
                className="px-4 py-2 rounded-xl bg-[#ACD638] text-[#16223B] text-xs font-extrabold cursor-pointer"
              >
                Crear primera campaña
              </button>
            </div>
          ) : galleryMode === 'galeria' ? (
            /* REAL MINIATURE GALLERY */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredCampaigns.map((camp) => {
                const ctr = computeCtrPct(camp.stats.impresiones, camp.stats.clics);
                const dismissRate = computeDismissRatePct(
                  camp.stats.impresiones,
                  camp.stats.cierres
                );
                return (
                  <div
                    key={camp.id}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      {/* Header Metadata */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap">
                            <span
                              className={`font-extrabold ${
                                camp.estado === 'Activa'
                                  ? 'text-emerald-700'
                                  : camp.estado === 'Programada'
                                    ? 'text-blue-700'
                                    : camp.estado === 'Pausada'
                                      ? 'text-amber-700'
                                      : 'text-slate-500'
                              }`}
                            >
                              {camp.estado}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{camp.categoriaComercial}</span>
                            <span aria-hidden="true">·</span>
                            <span>Prioridad {camp.prioridad}</span>
                          </div>
                          <h3 className="text-sm font-extrabold text-[#1E2B45] truncate mt-0.5">
                            {camp.nombre}
                          </h3>
                        </div>

                        <span className="text-[11px] font-bold text-slate-500 tabular-nums shrink-0">
                          {camp.fechaInicio}
                          {camp.fechaFin ? ` → ${camp.fechaFin}` : ''}
                        </span>
                      </div>

                      {/* Real Official Miniature Preview */}
                      <OfficialAdBannerCard
                        campaign={camp}
                        miniature
                        interactive={false}
                      />

                      {/* Distribution & Stats Summary */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                        <span className="truncate">
                          Ubicaciones:{' '}
                          <strong className="text-[#1E2B45]">
                            {camp.ubicaciones
                              .map((u) => AD_PLACEMENTS.find((p) => p.id === u)?.shortLabel || u)
                              .join(', ')}
                          </strong>
                        </span>
                        <span className="tabular-nums shrink-0">
                          {camp.stats.impresiones.toLocaleString('en-US')} imp ·{' '}
                          <strong className="text-[#5E8210]">{ctr.toFixed(1)}% CTR</strong> ·{' '}
                          <strong className={dismissRate >= 20 ? 'text-rose-600' : 'text-[#1E2B45]'}>
                            {dismissRate.toFixed(1)}% cierre
                          </strong>
                        </span>
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => openEditorWithCampaign(camp, 1)}
                          className="px-3 py-1.5 rounded-xl bg-[#273758] hover:bg-[#1b2843] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVisualizeCampaign(camp)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1E2B45] text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Visualizar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateCampaign(camp)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          title="Duplicar campaña"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Duplicar</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {camp.estado !== 'Activa' ? (
                          <button
                            type="button"
                            onClick={() => handleSetCampaignStatus(camp.id, 'Activa')}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>Activar</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetCampaignStatus(camp.id, 'Pausada')}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Pause className="w-3 h-3" />
                            <span>Pausar</span>
                          </button>
                        )}
                        {camp.estado !== 'Archivada' && (
                          <button
                            type="button"
                            onClick={() => handleSetCampaignStatus(camp.id, 'Archivada')}
                            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
                            title="Archivar campaña"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteCampaign(camp.id)}
                          className="p-1.5 rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Eliminar campaña"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* DETAILED TABLE VIEW */
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400">
                    <th className="py-2.5 pr-3">Campaña</th>
                    <th className="py-2.5 px-2">Etiqueta</th>
                    <th className="py-2.5 px-2">Estado</th>
                    <th className="py-2.5 px-2">Vigencia</th>
                    <th className="py-2.5 px-2 text-right">Imp.</th>
                    <th className="py-2.5 px-2 text-right">CTR</th>
                    <th className="py-2.5 pl-2 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCampaigns.map((camp) => (
                    <tr key={camp.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3">
                        <span className="font-bold text-[#1E2B45] block">{camp.nombre}</span>
                        <span className="text-[11px] text-slate-500">{camp.anunciante}</span>
                      </td>
                      <td className="py-3 px-2 text-slate-600">{camp.etiquetaPublicitaria}</td>
                      <td className="py-3 px-2 font-bold text-[#273758]">{camp.estado}</td>
                      <td className="py-3 px-2 text-slate-500 tabular-nums">
                        {camp.fechaInicio}
                        {camp.fechaFin ? ` / ${camp.fechaFin}` : ''}
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums font-semibold">
                        {camp.stats.impresiones.toLocaleString('en-US')}
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums font-bold text-[#5E8210]">
                        {computeCtrPct(camp.stats.impresiones, camp.stats.clics).toFixed(1)}%
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditorWithCampaign(camp, 1)}
                            className="px-2.5 py-1 rounded-lg bg-[#273758] text-white font-bold cursor-pointer"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVisualizeCampaign(camp)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 text-[#1E2B45] font-bold cursor-pointer"
                          >
                            Ver
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: EDITOR VISUAL INTUITIVO ==================== */}
      {activeTab === 'editor' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: STEP-BY-STEP VISUAL FORM */}
          <div className="xl:col-span-6 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-5">
            {/* Step Progress Navigation */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 flex-wrap">
              <div>
                <h2 className="text-base font-extrabold text-[#1E2B45]">
                  Editor Visual de Plantilla Oficial
                </h2>
                <p className="text-[11px] text-slate-500">
                  Configura sin diseño gráfico ni código; todos los cambios actualizan la vista previa al instante.
                </p>
              </div>
              <select
                value={draftCampaign.id}
                onChange={(e) => {
                  const found = campaigns.find((c) => c.id === e.target.value);
                  if (found) setDraftCampaign(JSON.parse(JSON.stringify(found)));
                }}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1E2B45] max-w-[220px]"
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    Editando: {c.nombre}
                  </option>
                ))}
                {!campaigns.some((c) => c.id === draftCampaign.id) && (
                  <option value={draftCampaign.id}>Nueva: {draftCampaign.nombre}</option>
                )}
              </select>
            </div>

            {/* 5 Steps Segmented Selector */}
            <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-xl">
              {[
                { step: 1 as EditorStep, label: '1. Marca' },
                { step: 2 as EditorStep, label: '2. Fotos' },
                { step: 3 as EditorStep, label: '3. Textos' },
                { step: 4 as EditorStep, label: '4. Color' },
                { step: 5 as EditorStep, label: '5. Envío' },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setEditorStep(s.step)}
                  className={`py-2 px-1.5 rounded-lg text-[11px] font-extrabold transition truncate cursor-pointer ${
                    editorStep === s.step
                      ? 'bg-[#273758] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* STEP 1: IDENTIFICACIÓN COMERCIAL */}
            {editorStep === 1 && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Formato publicitario
                    </label>
                    <select
                      value={draftCampaign.tipo}
                      onChange={(e) => {
                        const tipo = e.target.value as AdCampaignType;
                        setDraftCampaign((prev) => ({
                          ...prev,
                          tipo,
                          permitirCerrar: tipo === 'banner_comercial',
                          etiquetaPublicitaria:
                            tipo === 'patrocinador_permanente'
                              ? 'Patrocinador oficial'
                              : prev.etiquetaPublicitaria,
                        }));
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                    >
                      <option value="banner_comercial">Banner comercial oficial (con X)</option>
                      <option value="patrocinador_permanente">
                        Logotipo pequeño de patrocinador oficial
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Nombre interno de campaña
                    </label>
                    <input
                      type="text"
                      value={draftCampaign.nombre}
                      onChange={(e) =>
                        setDraftCampaign({ ...draftCampaign, nombre: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700">Nombre comercial / Anunciante</label>
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        draftCampaign.anunciante.length > AD_LIMITS.anunciante
                          ? 'text-amber-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {draftCampaign.anunciante.length} / {AD_LIMITS.anunciante}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={draftCampaign.anunciante}
                    onChange={(e) =>
                      setDraftCampaign({ ...draftCampaign, anunciante: e.target.value })
                    }
                    placeholder="ej. Pro Shop Tenis Club Panamá"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                  />
                  {draftCampaign.anunciante.length > AD_LIMITS.anunciante && (
                    <p className="text-[11px] text-amber-700 mt-1">
                      Supera los {AD_LIMITS.anunciante} caracteres recomendados; podría recortarse en pantallas pequeñas.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Categoría comercial</label>
                    <select
                      value={draftCampaign.categoriaComercial}
                      onChange={(e) =>
                        setDraftCampaign({ ...draftCampaign, categoriaComercial: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                    >
                      {AD_CATEGORIAS_COMERCIALES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Etiqueta publicitaria
                    </label>
                    <select
                      value={draftCampaign.etiquetaPublicitaria}
                      onChange={(e) =>
                        setDraftCampaign({
                          ...draftCampaign,
                          etiquetaPublicitaria: e.target.value as AdEtiqueta,
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                    >
                      {AD_ETIQUETAS.map((et) => (
                        <option key={et} value={et}>
                          {et}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Optional Logo Upload */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {draftCampaign.logoUrl ? (
                      <img
                        src={draftCampaign.logoUrl}
                        alt="Logo anunciante"
                        className="w-10 h-10 rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="font-bold text-[#1E2B45] block">Logotipo opcional</span>
                      <span className="text-[11px] text-slate-500 block truncate">
                        JPG, PNG o WEBP (optimizado automáticamente para PWA)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadLogo}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isProcessingImage}
                      onClick={() => logoInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-xl bg-[#273758] text-white font-bold cursor-pointer"
                    >
                      {draftCampaign.logoUrl ? 'Sustituir' : 'Subir logo'}
                    </button>
                    {draftCampaign.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setDraftCampaign({ ...draftCampaign, logoUrl: undefined })}
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-rose-600 font-bold cursor-pointer"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: CONFIGURACIÓN DE IMÁGENES, RECORTE Y BIBLIOTECA */}
            {editorStep === 2 && (
              <div className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-[#1E2B45]">
                      Fotografía comercial e integración artística
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Acepta JPG, PNG y WEBP. Se comprime automáticamente a WebP ligero y se fusiona con degradado oscuro.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadCommercialPhoto}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isProcessingImage}
                      onClick={() => photoInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{draftCampaign.imagenUrl ? 'Sustituir foto' : 'Cargar foto'}</span>
                    </button>
                    {draftCampaign.imagenUrl && (
                      <button
                        type="button"
                        onClick={() => setDraftCampaign({ ...draftCampaign, imagenUrl: undefined })}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-rose-600 font-bold cursor-pointer"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>

                {/* Framing & Crop Controls */}
                {draftCampaign.imagenUrl && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-extrabold text-[#1E2B45] flex items-center gap-1.5">
                        <Crop className="w-3.5 h-3.5 text-[#273758]" />
                        <span>Encuadre, recorte y acercamiento</span>
                      </span>
                      <div className="flex items-center gap-1">
                        {(['16:9', '4:3', '1:1'] as const).map((ratio) => (
                          <button
                            key={ratio}
                            type="button"
                            onClick={() =>
                              setDraftCampaign({
                                ...draftCampaign,
                                encuadreFoto: { ...draftCampaign.encuadreFoto, aspecto: ratio },
                              })
                            }
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                              draftCampaign.encuadreFoto.aspecto === ratio
                                ? 'bg-[#273758] text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            {ratio}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Visual Crop Window */}
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                      <div
                        className={`relative overflow-hidden rounded-xl border border-slate-300 bg-slate-900 shrink-0 w-full sm:w-44 ${
                          draftCampaign.encuadreFoto.aspecto === '1:1'
                            ? 'aspect-square'
                            : draftCampaign.encuadreFoto.aspecto === '4:3'
                              ? 'aspect-[4/3]'
                              : 'aspect-video'
                        }`}
                      >
                        <img
                          src={draftCampaign.imagenUrl}
                          alt="Vista previa recorte"
                          className="w-full h-full object-cover"
                          style={{
                            objectPosition: `${draftCampaign.encuadreFoto.posX}% ${draftCampaign.encuadreFoto.posY}%`,
                            transform: `scale(${draftCampaign.encuadreFoto.zoom})`,
                          }}
                        />
                      </div>

                      <div className="flex-1 w-full space-y-2.5">
                        <div>
                          <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                            <span>Posición horizontal</span>
                            <span className="tabular-nums font-bold">
                              {draftCampaign.encuadreFoto.posX}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={draftCampaign.encuadreFoto.posX}
                            onChange={(e) =>
                              setDraftCampaign({
                                ...draftCampaign,
                                encuadreFoto: {
                                  ...draftCampaign.encuadreFoto,
                                  posX: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full accent-[#273758]"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                            <span>Posición vertical</span>
                            <span className="tabular-nums font-bold">
                              {draftCampaign.encuadreFoto.posY}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={draftCampaign.encuadreFoto.posY}
                            onChange={(e) =>
                              setDraftCampaign({
                                ...draftCampaign,
                                encuadreFoto: {
                                  ...draftCampaign.encuadreFoto,
                                  posY: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full accent-[#273758]"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                            <span>Acercamiento (Zoom)</span>
                            <span className="tabular-nums font-bold">
                              {draftCampaign.encuadreFoto.zoom.toFixed(2)}x
                            </span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={2.2}
                            step={0.05}
                            value={draftCampaign.encuadreFoto.zoom}
                            onChange={(e) =>
                              setDraftCampaign({
                                ...draftCampaign,
                                encuadreFoto: {
                                  ...draftCampaign.encuadreFoto,
                                  zoom: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full accent-[#273758]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-slate-600">Ubicación:</span>
                        {(
                          [
                            { id: 'derecha', label: 'Derecha' },
                            { id: 'izquierda', label: 'Izquierda' },
                            { id: 'fondo_completo', label: 'Fondo integrado' },
                          ] as const
                        ).map((pos) => (
                          <button
                            key={pos.id}
                            type="button"
                            onClick={() =>
                              setDraftCampaign({
                                ...draftCampaign,
                                encuadreFoto: {
                                  ...draftCampaign.encuadreFoto,
                                  ubicacionFoto: pos.id,
                                },
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                              draftCampaign.encuadreFoto.ubicacionFoto === pos.id
                                ? 'bg-[#273758] text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            {pos.label}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={isProcessingImage}
                        onClick={handleApplyCanvasCrop}
                        className="px-3 py-1.5 rounded-xl bg-[#273758] text-white text-[11px] font-bold cursor-pointer"
                      >
                        Aplicar recorte WebP
                      </button>
                    </div>
                  </div>
                )}

                {/* Optional Background Image */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-bold text-[#1E2B45] block">
                      Imagen de fondo opcional (textura sutil)
                    </span>
                    <span className="text-[11px] text-slate-500 block truncate">
                      {draftCampaign.fondoImagenUrl
                        ? 'Fondo decorativo activo con máscara de transparencia automática'
                        : 'Sin textura de fondo adicional'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      ref={bgInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadBackgroundPhoto}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isProcessingImage}
                      onClick={() => bgInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-bold text-[#1E2B45] cursor-pointer"
                    >
                      {draftCampaign.fondoImagenUrl ? 'Cambiar fondo' : 'Cargar fondo'}
                    </button>
                    {draftCampaign.fondoImagenUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraftCampaign({ ...draftCampaign, fondoImagenUrl: undefined })
                        }
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-rose-600 font-bold cursor-pointer"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>

                {/* Reusable Image Library */}
                <div className="space-y-2">
                  <span className="font-extrabold text-[#1E2B45] block">
                    Biblioteca de imágenes reutilizables ({mediaLibrary.length})
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-48 overflow-y-auto pr-1">
                    {mediaLibrary.map((item) => {
                      const isSelected = draftCampaign.imagenUrl === item.url;
                      return (
                        <div
                          key={item.id}
                          className={`group relative rounded-xl overflow-hidden border cursor-pointer transition ${
                            isSelected
                              ? 'border-[#ACD638] ring-2 ring-[#ACD638]'
                              : 'border-slate-200 hover:border-slate-400'
                          }`}
                          onClick={() =>
                            setDraftCampaign({
                              ...draftCampaign,
                              imagenUrl: item.url,
                            })
                          }
                        >
                          <img
                            src={item.url}
                            alt={item.nombre}
                            className="w-full h-16 object-cover"
                          />
                          <div className="p-1.5 bg-white text-[10px] font-bold text-[#1E2B45] truncate">
                            {item.nombre}
                          </div>
                          {item.origen === 'subida' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMediaLibrary(removeFromAdMediaLibrary(item.id));
                              }}
                              className="absolute top-1 right-1 p-1 rounded-md bg-black/65 text-white opacity-0 group-hover:opacity-100 transition cursor-pointer"
                              title="Quitar de biblioteca"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: CONTENIDO PUBLICITARIO */}
            {editorStep === 3 && (
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700">Titular principal</label>
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        draftCampaign.titulo.length > AD_LIMITS.titulo
                          ? 'text-amber-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {draftCampaign.titulo.length} / {AD_LIMITS.titulo}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={draftCampaign.titulo}
                    onChange={(e) =>
                      setDraftCampaign({ ...draftCampaign, titulo: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                  />
                  {draftCampaign.titulo.length > AD_LIMITS.titulo && (
                    <p className="text-[11px] text-amber-700 mt-1">
                      Excede los {AD_LIMITS.titulo} caracteres recomendados para lectura directa en móvil.
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700">Descripción comercial breve</label>
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        draftCampaign.descripcion.length > AD_LIMITS.descripcion
                          ? 'text-amber-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {draftCampaign.descripcion.length} / {AD_LIMITS.descripcion}
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={draftCampaign.descripcion}
                    onChange={(e) =>
                      setDraftCampaign({ ...draftCampaign, descripcion: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium text-[#1E2B45]"
                  />
                  {draftCampaign.descripcion.length > AD_LIMITS.descripcion && (
                    <p className="text-[11px] text-amber-700 mt-1">
                      Excede los {AD_LIMITS.descripcion} caracteres recomendados; se aplicará recorte automático en 2 líneas.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-700">Texto del botón</label>
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          draftCampaign.ctaTexto.length > AD_LIMITS.ctaTexto
                            ? 'text-amber-600'
                            : 'text-slate-400'
                        }`}
                      >
                        {draftCampaign.ctaTexto.length} / {AD_LIMITS.ctaTexto}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={draftCampaign.ctaTexto}
                      onChange={(e) =>
                        setDraftCampaign({ ...draftCampaign, ctaTexto: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                    />
                    {draftCampaign.ctaTexto.length > AD_LIMITS.ctaTexto && (
                      <p className="text-[11px] text-amber-700 mt-1">
                        Supera {AD_LIMITS.ctaTexto} caracteres; un botón compacto mejora la respuesta táctil.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">URL de destino</label>
                    <input
                      type="text"
                      value={draftCampaign.enlaceUrl}
                      onChange={(e) =>
                        setDraftCampaign({ ...draftCampaign, enlaceUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium text-[#1E2B45]"
                    />
                  </div>
                </div>

                {/* Mobile Legibility Validator */}
                <div
                  className={`p-3.5 rounded-xl border ${
                    mobileLegibilityIssues.length === 0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-center gap-2 font-extrabold">
                    {mobileLegibilityIssues.length === 0 ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    )}
                    <span>
                      {mobileLegibilityIssues.length === 0
                        ? 'Validación móvil: textos optimizados y legibles en pantallas pequeñas.'
                        : `Revisión recomendada en móvil: ${mobileLegibilityIssues.join(' · ')}.`}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: PERSONALIZACIÓN VISUAL CONTROLADA */}
            {editorStep === 4 && (
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-[#1E2B45]">
                      Paletas oficiales prediseñadas
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      La tipografía, proporciones y estructura oficial se mantienen protegidas automáticamente.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftCampaign({
                        ...draftCampaign,
                        estiloVisual: { ...DEFAULT_AD_STYLE },
                        encuadreFoto: { ...draftCampaign.encuadreFoto, ubicacionFoto: 'derecha' },
                      });
                      showToast('Estilo predeterminado restablecido.', 'info');
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restablecer estilo</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {AD_COLOR_PALETTES.map((pal) => {
                    const selected = draftCampaign.estiloVisual.paletaId === pal.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() =>
                          setDraftCampaign({
                            ...draftCampaign,
                            estiloVisual: {
                              paletaId: pal.id,
                              colorPrincipal: pal.colorPrincipal,
                              colorSecundario: pal.colorSecundario,
                              colorBoton: pal.colorBoton,
                              colorBorde: pal.colorBorde,
                              intensidadDegradado: pal.intensidadDegradado,
                            },
                          })
                        }
                        className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                          selected
                            ? 'border-[#273758] bg-slate-50 ring-1 ring-[#273758]'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-bold text-[#1E2B45]">{pal.nombre}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: pal.colorPrincipal }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: pal.colorSecundario }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: pal.colorBoton }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Color Fine-Tuning */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {[
                    { key: 'colorPrincipal', label: 'Color principal' },
                    { key: 'colorSecundario', label: 'Color secundario' },
                    { key: 'colorBoton', label: 'Color del botón' },
                    { key: 'colorBorde', label: 'Color del borde' },
                  ].map((field) => (
                    <div
                      key={field.key}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                    >
                      <label className="text-[11px] font-bold text-slate-600 block">
                        {field.label}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={
                            draftCampaign.estiloVisual[
                              field.key as keyof typeof draftCampaign.estiloVisual
                            ] as string
                          }
                          onChange={(e) =>
                            setDraftCampaign({
                              ...draftCampaign,
                              estiloVisual: {
                                ...draftCampaign.estiloVisual,
                                paletaId: 'personalizada',
                                [field.key]: e.target.value,
                              },
                            })
                          }
                          className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
                        />
                        <span className="font-mono text-[10.5px] font-bold text-[#1E2B45]">
                          {
                            draftCampaign.estiloVisual[
                              field.key as keyof typeof draftCampaign.estiloVisual
                            ]
                          }
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>Intensidad del degradado oscuro sobre fotografía</span>
                    <span className="tabular-nums">
                      {draftCampaign.estiloVisual.intensidadDegradado}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={45}
                    max={95}
                    value={draftCampaign.estiloVisual.intensidadDegradado}
                    onChange={(e) =>
                      setDraftCampaign({
                        ...draftCampaign,
                        estiloVisual: {
                          ...draftCampaign.estiloVisual,
                          intensidadDegradado: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-[#273758]"
                  />
                </div>

                {/* Automatic WCAG Contrast Audit */}
                <div
                  className={`p-3.5 rounded-xl border text-[11px] space-y-1 ${
                    contrastAudit.surfaceAdjusted
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <div className="flex items-center justify-between font-extrabold">
                    <span>Control automático de contraste y legibilidad (WCAG)</span>
                    <span className="tabular-nums">
                      Fondo {contrastAudit.contrastSurfaceRatio}:1 · Botón{' '}
                      {contrastAudit.contrastButtonRatio}:1
                    </span>
                  </div>
                  <p>
                    {contrastAudit.surfaceAdjusted
                      ? 'El color de fondo seleccionado era demasiado claro para texto blanco; se oscureció automáticamente en la plantilla para impedir baja legibilidad.'
                      : 'Contraste validado automáticamente. El color de texto del botón se ajustó para lectura óptima.'}
                  </p>
                </div>
              </div>
            )}

            {/* STEP 5: DISTRIBUCIÓN Y REGLA DEFINITIVA DEL BOTÓN X */}
            {editorStep === 5 && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-extrabold text-[#1E2B45] block mb-2">
                    Ubicaciones publicitarias (App Full y Manager)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                    {AD_PLACEMENTS.map((pl) => {
                      const checked = draftCampaign.ubicaciones.includes(pl.id);
                      return (
                        <label
                          key={pl.id}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                            checked
                              ? 'bg-[#ACD638]/15 border-[#ACD638] text-[#1E2B45]'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const nextLocs = checked
                                ? draftCampaign.ubicaciones.filter((u) => u !== pl.id)
                                : [...draftCampaign.ubicaciones, pl.id];
                              setDraftCampaign({ ...draftCampaign, ubicaciones: nextLocs });
                              if (!checked) setEditorPreviewPlacement(pl.id);
                            }}
                            className="accent-[#273758]"
                          />
                          <span className="font-bold truncate">{pl.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="font-extrabold text-[#1E2B45] block mb-2">
                    Perfiles destinatarios
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AD_TARGET_AUDIENCES.map((aud) => {
                      const checked = draftCampaign.perfilesDestinatarios.includes(aud);
                      return (
                        <button
                          key={aud}
                          type="button"
                          onClick={() => {
                            const nextAud = checked
                              ? draftCampaign.perfilesDestinatarios.filter((x) => x !== aud)
                              : [...draftCampaign.perfilesDestinatarios, aud];
                            setDraftCampaign({
                              ...draftCampaign,
                              perfilesDestinatarios:
                                nextAud.length > 0 ? nextAud : ['Todos los usuarios'],
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
                            checked
                              ? 'bg-[#273758] text-white border-[#273758]'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 inline mr-1" />}
                          {aud}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Fecha de inicio</label>
                    <input
                      type="date"
                      value={draftCampaign.fechaInicio}
                      onChange={(e) =>
                        setDraftCampaign({ ...draftCampaign, fechaInicio: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Fecha de vencimiento
                    </label>
                    <input
                      type="date"
                      value={draftCampaign.fechaFin || ''}
                      onChange={(e) =>
                        setDraftCampaign({
                          ...draftCampaign,
                          fechaFin: e.target.value || undefined,
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Prioridad</label>
                    <select
                      value={draftCampaign.prioridad}
                      onChange={(e) =>
                        setDraftCampaign({
                          ...draftCampaign,
                          prioridad: e.target.value as 'Alta' | 'Media' | 'Baja',
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                    >
                      <option value="Alta">Alta</option>
                      <option value="Media">Media</option>
                      <option value="Baja">Baja</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Rotación</label>
                    <select
                      value={draftCampaign.rotacion}
                      onChange={(e) =>
                        setDraftCampaign({
                          ...draftCampaign,
                          rotacion: e.target.value as 'Secuencial' | 'Equitativa' | 'Por prioridad',
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                    >
                      <option value="Por prioridad">Por prioridad</option>
                      <option value="Equitativa">Equitativa</option>
                      <option value="Secuencial">Secuencial</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Estado de campaña</label>
                    <select
                      value={draftCampaign.estado}
                      onChange={(e) =>
                        setDraftCampaign({
                          ...draftCampaign,
                          estado: e.target.value as AdCampaignStatus,
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                    >
                      <option value="Activa">Activa</option>
                      <option value="Borrador">Borrador</option>
                      <option value="Programada">Programada</option>
                      <option value="Pausada">Pausada</option>
                      <option value="Archivada">Archivada</option>
                    </select>
                  </div>
                </div>

                {/* Locked Definitive Rule §9 */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-[11px] text-slate-600">
                  <Lock className="w-4 h-4 text-[#273758] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-extrabold text-[#1E2B45]">
                      Regla definitiva del botón X (aplicada automáticamente)
                    </p>
                    <p>
                      {draftCampaign.tipo === 'banner_comercial'
                        ? 'Todos los banners comerciales incluyen el botón X (≥ 44×44 px). Al pulsarlo se oculta solo en la visita actual a la pantalla (sin guardar en almacenamiento local ni intervalos de espera) y vuelve a aparecer al cambiar de pantalla y regresar o recargar la app, igual para jugadores gratuitos y Premium.'
                        : 'Logotipo oficial compacto permanente de sección sin botón de cierre X.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step Navigation + Save Footer */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={editorStep === 1}
                  onClick={() => setEditorStep((s) => Math.max(1, s - 1) as EditorStep)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 disabled:opacity-40 cursor-pointer"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={editorStep === 5}
                  onClick={() => setEditorStep((s) => Math.min(5, s + 1) as EditorStep)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#1E2B45] disabled:opacity-40 cursor-pointer"
                >
                  Siguiente
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleSaveDraftWithStatus('Borrador')}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1E2B45] text-xs font-bold cursor-pointer"
                >
                  Guardar borrador
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveDraftWithStatus('Programada')}
                  className="px-3.5 py-2 rounded-xl bg-[#273758] hover:bg-[#1b2843] text-white text-xs font-bold cursor-pointer"
                >
                  Programar
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveDraftWithStatus('Activa')}
                  className="px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Publicar / Activar</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: PERMANENT REAL-TIME PREVIEW */}
          <div className="xl:col-span-6 xl:sticky xl:top-4 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2B45]">
                  Vista Previa Permanente en Tiempo Real
                </h3>
                <p className="text-[11px] text-slate-500">
                  Integración directa en pantalla real de App Full y Manager (vista local demostrativa)
                </p>
              </div>

              {/* Device Mode Switcher */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
                {[
                  { id: 'desktop', label: 'Escritorio', icon: Monitor },
                  { id: 'tablet', label: 'Tablet', icon: Tablet },
                  { id: 'mobile', label: 'Móvil', icon: Smartphone },
                ].map((dev) => {
                  const Icon = dev.icon;
                  return (
                    <button
                      key={dev.id}
                      type="button"
                      onClick={() => setEditorPreviewDevice(dev.id as 'desktop' | 'tablet' | 'mobile')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                        editorPreviewDevice === dev.id
                          ? 'bg-white text-[#1E2B45] shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{dev.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Screen Selector & X-Behavior Test Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={editorPreviewPlacement}
                onChange={(e) => setEditorPreviewPlacement(e.target.value as AdPlacementId)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1E2B45]"
              >
                {AD_PLACEMENTS.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.label}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditorReloadSeq((s) => s + 1)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1E2B45] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Simular recarga / reaparición</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowJsonSchema((v) => !v)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{showJsonSchema ? 'Ocultar JSON' : 'JSON PWA'}</span>
                </button>
              </div>
            </div>

            {/* Live App Full Frame with forced draft campaign */}
            <AppFullPreviewFrame
              placementId={editorPreviewPlacement}
              deviceMode={editorPreviewDevice}
              reloadSeq={editorReloadSeq}
              forcedCampaign={draftCampaign}
              onActionToast={(msg) => showToast(msg, 'info')}
              onCampaignClosed={() =>
                showToast(
                  'Banner cerrado solo para esta visita. Cambia de pantalla o recarga para verlo reaparecer.',
                  'info'
                )
              }
            />

            {showJsonSchema && (
              <div className="bg-[#121C30] text-slate-200 rounded-xl p-3.5 text-[11px] space-y-2">
                <div className="flex items-center justify-between text-[#ACD638] font-bold">
                  <span>Esquema estructurado listo para componente PWA de App Full</span>
                  <span>Sin sincronización en vivo todavía</span>
                </div>
                <pre className="overflow-x-auto max-h-48 font-mono text-[10.5px] leading-relaxed">
                  {JSON.stringify(buildAppFullBannerPayload(draftCampaign), null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: VISTA PREVIA APP FULL ==================== */}
      {activeTab === 'preview' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#1E2B45]">
                  Simulador en Tiempo Real · Tennis Club App Full y Manager
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comprueba cómo se integra la plantilla oficial en cada pantalla. Al pulsar la X el espacio se recupera al instante; al cambiar de pantalla y volver o recargar, el banner reaparece.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    const current = simPlacement;
                    const tempOther: AdPlacementId =
                      current === 'app_inicio' ? 'app_canchas' : 'app_inicio';
                    setSimPlacement(tempOther);
                    window.setTimeout(() => {
                      setSimPlacement(current);
                      setSimLastClosedNotice('');
                    }, 180);
                    showToast('Cambio de pantalla y regreso simulados: el banner reaparece.', 'info');
                  }}
                  className="px-3 py-2 rounded-xl bg-[#273758] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Cambiar pantalla y volver</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSimReloadSeq((s) => s + 1);
                    setSimLastClosedNotice('');
                    showToast('Recarga de aplicación simulada: el banner reaparece.', 'info');
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1E2B45] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Simular recarga (#{simReloadSeq})</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <label className="font-bold text-slate-600 block mb-1">Pantalla destino</label>
                <select
                  value={simPlacement}
                  onChange={(e) => {
                    setSimPlacement(e.target.value as AdPlacementId);
                    setSimLastClosedNotice('');
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                >
                  {AD_PLACEMENTS.map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      {pl.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">Dispositivo</label>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {(
                    [
                      { id: 'desktop', label: 'PC', icon: Monitor },
                      { id: 'tablet', label: 'Tablet', icon: Tablet },
                      { id: 'mobile', label: 'Móvil', icon: Smartphone },
                    ] as const
                  ).map((d) => {
                    const Icon = d.icon;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSimDevice(d.id)}
                        className={`flex-1 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer ${
                          simDevice === d.id
                            ? 'bg-white text-[#1E2B45] shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{d.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">Perfil usuario</label>
                <select
                  value={simAudience}
                  onChange={(e) => setSimAudience(e.target.value as AdTargetAudience | 'all')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                >
                  <option value="all">Todos los perfiles</option>
                  {AD_TARGET_AUDIENCES.filter((a) => a !== 'Todos los usuarios').map((aud) => (
                    <option key={aud} value={aud}>
                      {aud}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">Campaña en vista</label>
                <select
                  value={simFocusedCampaignId}
                  onChange={(e) => {
                    setSimFocusedCampaignId(e.target.value);
                    setSimLastClosedNotice('');
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                >
                  <option value="AUTO">Selección automática por ubicación</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      Forzar: {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {simLastClosedNotice && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
                {simLastClosedNotice}
              </div>
            )}
          </div>

          <AppFullPreviewFrame
            placementId={simPlacement}
            audience={simAudience}
            deviceMode={simDevice}
            reloadSeq={simReloadSeq}
            forcedCampaign={simFocusedCampaign}
            onActionToast={(msg) => showToast(msg, 'info')}
            onCampaignClosed={() =>
              setSimLastClosedNotice(
                'Banner ocultado únicamente durante esta visita a la pantalla. Cambia de pantalla y vuelve o simula recarga para verlo reaparecer.'
              )
            }
          />

          <p className="text-[11px] text-slate-500 text-center">
            Vista previa local de demostración. Manager y Tennis Club App Full operan de forma independiente hasta conectar un backend compartido.
          </p>
        </div>
      )}

      {/* ==================== TAB 4: ESTADÍSTICAS PUBLICITARIAS ==================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-extrabold text-[#1E2B45]">
              Registro comercial y métricas de exposición
            </span>
            <div className="flex items-center gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | AdCampaignType)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1E2B45]"
              >
                <option value="all">Todos los formatos</option>
                <option value="banner_comercial">Banners comerciales</option>
                <option value="patrocinador_permanente">Patrocinadores oficiales</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setCampaigns(resetAdPublicidadDemo());
                  showToast('Campañas y estadísticas demostrativas restauradas.', 'info');
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar DEMO</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Impresiones</span>
                <Eye className="w-3.5 h-3.5 text-[#273758]" />
              </div>
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums block">
                {dashboardStats.impresiones.toLocaleString('en-US')}
              </span>
              <span className="text-[11px] text-slate-500 block">Visitas reales registradas</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Clics</span>
                <MousePointerClick className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums block">
                {dashboardStats.clics.toLocaleString('en-US')}
              </span>
              <span className="text-[11px] text-slate-500 block">Cierres X excluidos</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>CTR</span>
                <TrendingUp className="w-3.5 h-3.5 text-[#5E8210]" />
              </div>
              <span className="text-2xl font-extrabold text-[#5E8210] tabular-nums block">
                {dashboardStats.ctr.toFixed(2)}%
              </span>
              <span className="text-[11px] text-slate-500 block">Clics / Impresiones</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Cierres (X)</span>
                <XCircle className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums block">
                {dashboardStats.cierres.toLocaleString('en-US')}
              </span>
              <span className="text-[11px] text-slate-500 block">Ocultamientos por visita</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Tasa de cierre</span>
                <AlertTriangle
                  className={`w-3.5 h-3.5 ${
                    dashboardStats.tasaCierre >= 20 ? 'text-rose-600' : 'text-amber-600'
                  }`}
                />
              </div>
              <span
                className={`text-2xl font-extrabold tabular-nums block ${
                  dashboardStats.tasaCierre >= 20 ? 'text-rose-600' : 'text-[#1E2B45]'
                }`}
              >
                {dashboardStats.tasaCierre.toFixed(2)}%
              </span>
              <span className="text-[11px] text-slate-500 block">
                {dashboardStats.tasaCierre >= 20 ? 'Revisar creatividad' : 'Nivel saludable'}
              </span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Reapariciones</span>
                <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <span className="text-2xl font-extrabold text-[#273758] tabular-nums block">
                {dashboardStats.reapariciones.toLocaleString('en-US')}
              </span>
              <span className="text-[11px] text-slate-500 block">Al volver o recargar</span>
            </div>
          </div>

          {dashboardStats.highFriction.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <span>Campañas con tasa de cierre elevada (≥ 20%)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {dashboardStats.highFriction.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-xl p-3 border border-amber-200/80 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-[#1E2B45] block truncate">{c.nombre}</span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {computeDismissRatePct(c.stats.impresiones, c.stats.cierres).toFixed(1)}%
                        de cierre ({c.stats.cierres} / {c.stats.impresiones})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditorWithCampaign(c, 3)}
                      className="px-3 py-1.5 rounded-xl bg-[#273758] text-white font-bold cursor-pointer shrink-0"
                    >
                      Mejorar diseño
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Table */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400">
                  <th className="py-2.5 pr-3">Campaña / Anunciante</th>
                  <th className="py-2.5 px-2">Etiqueta</th>
                  <th className="py-2.5 px-2 text-right">Impresiones</th>
                  <th className="py-2.5 px-2 text-right">Clics</th>
                  <th className="py-2.5 px-2 text-right">CTR</th>
                  <th className="py-2.5 px-2 text-right">Cierres (X)</th>
                  <th className="py-2.5 px-2 text-right">Tasa de cierre</th>
                  <th className="py-2.5 pl-2 text-right">Reapariciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dashboardStats.list.map((c) => {
                  const ctr = computeCtrPct(c.stats.impresiones, c.stats.clics);
                  const dr = computeDismissRatePct(c.stats.impresiones, c.stats.cierres);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3">
                        <span className="font-bold text-[#1E2B45] block">{c.nombre}</span>
                        <span className="text-[11px] text-slate-500">
                          {c.anunciante} · {c.estado}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-slate-600">{c.etiquetaPublicitaria}</td>
                      <td className="py-3 px-2 text-right tabular-nums font-semibold">
                        {c.stats.impresiones.toLocaleString('en-US')}
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums font-semibold text-emerald-700">
                        {c.stats.clics.toLocaleString('en-US')}
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums font-bold text-[#5E8210]">
                        {ctr.toFixed(2)}%
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums font-semibold">
                        {c.stats.cierres.toLocaleString('en-US')}
                      </td>
                      <td
                        className={`py-3 px-2 text-right tabular-nums font-bold ${
                          dr >= 20 ? 'text-rose-600' : 'text-slate-700'
                        }`}
                      >
                        {dr.toFixed(2)}%
                      </td>
                      <td className="py-3 pl-2 text-right tabular-nums font-bold text-[#273758]">
                        {c.stats.reaparicionesVisibles.toLocaleString('en-US')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'informes' && (
        <AdminInformesPublicitariosView
          campaigns={campaigns}
          onToast={(msg, tone) => showToast(msg, tone || 'success')}
        />
      )}
    </div>
  );
};
