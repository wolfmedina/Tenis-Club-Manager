import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Eye,
  Filter,
  Lock,
  Monitor,
  MousePointerClick,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  Sliders,
  Smartphone,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  AD_PLACEMENTS,
  computeCtrPct,
  computeDismissRatePct,
  createDefaultCommercialRules,
  createDefaultSponsorRules,
  evaluateAdVisibility,
  loadAdCampaigns,
  PUBLICIDAD_EVENT,
  resetAdPublicidadDemo,
  resetScopeExposures,
  saveAdCampaigns,
  type AdCampaign,
  type AdCampaignStatus,
  type AdCampaignType,
  type AdPlacementId,
  type AdPlanFrequencyRule,
  type AdUserPlan,
} from '../../../services/publicidadState';
import { AdBannerSlot } from '../../ads/AdBannerSlot';

type PubTab = 'dashboard' | 'campanas' | 'preview' | 'patrocinadores';

const PREVIEW_SCOPE_KEY = 'tcp_pub_interactive_preview';

function buildEmptyCampaign(tipo: AdCampaignType): AdCampaign {
  const isSponsor = tipo === 'patrocinador_permanente';
  return {
    id: `ad_camp_${Date.now()}`,
    nombre: isSponsor ? 'Nuevo Patrocinador Oficial' : 'Nueva Campaña Comercial',
    anunciante: isSponsor ? 'Marca Oficial Demo' : 'Anunciante Demo',
    tipo,
    estado: 'Activa',
    titulo: isSponsor
      ? 'Patrocinador Oficial de Sección'
      : 'Promoción especial para jugadores del club',
    descripcion: isSponsor
      ? 'Presencia institucional permanente sin botón de cierre.'
      : 'Beneficio exclusivo reservado para miembros activos.',
    ctaTexto: isSponsor ? 'Conocer más' : 'Ver oferta',
    enlaceUrl: 'https://manager.tenisclub.net/promociones/demo',
    imagenUrl: isSponsor ? undefined : '/assets/photos/privadas/privada_04.webp',
    marcaColor: isSponsor ? '#1E3A8A' : '#273758',
    marcaIniciales: isSponsor ? 'PO' : 'AD',
    ubicaciones: isSponsor ? ['app_ranking'] : ['app_inicio', 'manager_dashboard'],
    permitirCerrar: !isSponsor,
    reglas: isSponsor
      ? createDefaultSponsorRules()
      : {
          gratuito: createDefaultCommercialRules('gratuito'),
          premium: createDefaultCommercialRules('premium'),
        },
    stats: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
    statsPorPlan: {
      gratuito: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
      premium: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
    },
    fechaInicio: '2026-12-05',
    actualizadaEn: '2026-12-05',
  };
}

export const AdminPublicidadView: React.FC = () => {
  const { currentUser, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<PubTab>('dashboard');
  const [campaigns, setCampaigns] = useState<AdCampaign[]>(() => loadAdCampaigns());
  const [planFilter, setPlanFilter] = useState<'global' | 'gratuito' | 'premium'>('global');
  const [typeFilter, setTypeFilter] = useState<'all' | AdCampaignType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AdCampaignStatus>('all');

  // Editor state
  const [editingCampaign, setEditingCampaign] = useState<AdCampaign | null>(null);
  const [editingRulePlan, setEditingRulePlan] = useState<AdUserPlan>('gratuito');

  // Interactive Preview Sandbox state
  const [previewEnv, setPreviewEnv] = useState<'app_full' | 'manager'>('app_full');
  const [previewPlan, setPreviewPlan] = useState<AdUserPlan>('gratuito');
  const [previewPlacement, setPreviewPlacement] = useState<AdPlacementId>('app_inicio');
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('desktop');
  const [previewReloadSeq, setPreviewReloadSeq] = useState<number>(1);
  const [previewVirtualOffsetMs, setPreviewVirtualOffsetMs] = useState<number>(0);
  const [previewTick, setPreviewTick] = useState<number>(0);

  useEffect(() => {
    const sync = () => {
      setCampaigns(loadAdCampaigns());
      setPreviewTick((t) => t + 1);
    };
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
          La configuración de publicidad, reglas de frecuencia y patrocinadores oficiales solo puede ser administrada por el Superadministrador Nacional.
        </p>
      </div>
    );
  }

  // Aggregated KPIs respecting planFilter and typeFilter
  const filteredForDashboard = useMemo(() => {
    return campaigns.filter((c) => typeFilter === 'all' || c.tipo === typeFilter);
  }, [campaigns, typeFilter]);

  const dashboardMetrics = useMemo(() => {
    let impresiones = 0;
    let clics = 0;
    let cierres = 0;
    let reapariciones = 0;

    for (const c of filteredForDashboard) {
      const s = planFilter === 'global' ? c.stats : c.statsPorPlan[planFilter];
      impresiones += s.impresiones;
      clics += s.clics;
      cierres += s.cierres;
      reapariciones += s.reaparicionesVisibles;
    }

    const ctr = computeCtrPct(impresiones, clics);
    const tasaCierre = computeDismissRatePct(impresiones, cierres);

    const highFrictionCampaigns = filteredForDashboard
      .filter((c) => c.tipo === 'banner_comercial')
      .map((c) => {
        const s = planFilter === 'global' ? c.stats : c.statsPorPlan[planFilter];
        return {
          campaign: c,
          impresiones: s.impresiones,
          cierres: s.cierres,
          tasaCierre: computeDismissRatePct(s.impresiones, s.cierres),
        };
      })
      .filter((row) => row.impresiones > 0 && row.tasaCierre >= 20)
      .sort((a, b) => b.tasaCierre - a.tasaCierre);

    return {
      impresiones,
      clics,
      cierres,
      reapariciones,
      ctr,
      tasaCierre,
      highFrictionCampaigns,
    };
  }, [filteredForDashboard, planFilter]);

  const planComparison = useMemo(() => {
    const sumPlan = (plan: AdUserPlan) => {
      let impresiones = 0;
      let clics = 0;
      let cierres = 0;
      let reapariciones = 0;
      for (const c of filteredForDashboard) {
        impresiones += c.statsPorPlan[plan].impresiones;
        clics += c.statsPorPlan[plan].clics;
        cierres += c.statsPorPlan[plan].cierres;
        reapariciones += c.statsPorPlan[plan].reaparicionesVisibles;
      }
      return {
        impresiones,
        clics,
        cierres,
        reapariciones,
        ctr: computeCtrPct(impresiones, clics),
        tasaCierre: computeDismissRatePct(impresiones, cierres),
      };
    };
    return {
      gratuito: sumPlan('gratuito'),
      premium: sumPlan('premium'),
    };
  }, [filteredForDashboard]);

  const filteredCampaignList = useMemo(() => {
    return campaigns.filter((c) => {
      if (typeFilter !== 'all' && c.tipo !== typeFilter) return false;
      if (statusFilter !== 'all' && c.estado !== statusFilter) return false;
      return true;
    });
  }, [campaigns, typeFilter, statusFilter]);

  const sponsorCampaigns = useMemo(
    () => campaigns.filter((c) => c.tipo === 'patrocinador_permanente'),
    [campaigns]
  );

  // Campaign mutations
  const persistAndRefresh = (next: AdCampaign[], toastMsg?: string) => {
    saveAdCampaigns(next);
    setCampaigns(next);
    if (toastMsg) showToast(toastMsg, 'success');
  };

  const handleToggleStatus = (id: string) => {
    const next = campaigns.map((c) => {
      if (c.id !== id) return c;
      const nextStatus: AdCampaignStatus = c.estado === 'Activa' ? 'Pausada' : 'Activa';
      return { ...c, estado: nextStatus, actualizadaEn: '2026-12-05' };
    });
    persistAndRefresh(next, 'Estado de campaña actualizado.');
  };

  const handleDuplicate = (camp: AdCampaign) => {
    const copy: AdCampaign = {
      ...JSON.parse(JSON.stringify(camp)),
      id: `ad_camp_${Date.now()}`,
      nombre: `${camp.nombre} (Copia)`,
      estado: 'Borrador',
      stats: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
      statsPorPlan: {
        gratuito: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
        premium: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
      },
      actualizadaEn: '2026-12-05',
    };
    persistAndRefresh([copy, ...campaigns], 'Campaña duplicada como borrador.');
  };

  const handleDelete = (id: string) => {
    const next = campaigns.filter((c) => c.id !== id);
    persistAndRefresh(next, 'Campaña eliminada del listado.');
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;
    if (!editingCampaign.nombre.trim() || !editingCampaign.titulo.trim()) {
      showToast('Completa el nombre de campaña y el título visible.', 'error');
      return;
    }
    if (editingCampaign.ubicaciones.length === 0) {
      showToast('Selecciona al menos una ubicación en App Full o Manager.', 'error');
      return;
    }

    const normalized: AdCampaign = {
      ...editingCampaign,
      permitirCerrar:
        editingCampaign.tipo === 'patrocinador_permanente' ? false : editingCampaign.permitirCerrar,
      actualizadaEn: '2026-12-05',
    };

    const exists = campaigns.some((c) => c.id === normalized.id);
    const next = exists
      ? campaigns.map((c) => (c.id === normalized.id ? normalized : c))
      : [normalized, ...campaigns];
    persistAndRefresh(next, 'Configuración publicitaria guardada.');
    setEditingCampaign(null);
  };

  const updateEditingRule = (
    plan: AdUserPlan,
    patch: Partial<AdPlanFrequencyRule>
  ) => {
    if (!editingCampaign) return;
    setEditingCampaign({
      ...editingCampaign,
      reglas: {
        ...editingCampaign.reglas,
        [plan]: {
          ...editingCampaign.reglas[plan],
          ...patch,
        },
      },
    });
  };

  const applyRulePreset = (preset: 'balanced' | 'low_friction' | 'once_per_session') => {
    if (!editingCampaign) return;
    if (preset === 'balanced') {
      updateEditingRule(editingRulePlan, {
        habilitadoParaPlan: true,
        permitirCerrar: true,
        reaparecerAlRecargar: true,
        reaparecerAlCambiarSeccion: true,
        reaparecerDespuesTiempo: true,
        tiempoReaparicionSeg: 45,
        permanecerOcultoSesion: false,
        intervaloMinimoSeg: 20,
        maxImpresionesSesion: 4,
      });
    } else if (preset === 'low_friction') {
      updateEditingRule(editingRulePlan, {
        habilitadoParaPlan: true,
        permitirCerrar: true,
        reaparecerAlRecargar: false,
        reaparecerAlCambiarSeccion: false,
        reaparecerDespuesTiempo: false,
        tiempoReaparicionSeg: 180,
        permanecerOcultoSesion: true,
        intervaloMinimoSeg: 120,
        maxImpresionesSesion: 1,
      });
    } else {
      updateEditingRule(editingRulePlan, {
        habilitadoParaPlan: true,
        permitirCerrar: true,
        reaparecerAlRecargar: false,
        reaparecerAlCambiarSeccion: false,
        reaparecerDespuesTiempo: false,
        tiempoReaparicionSeg: 0,
        permanecerOcultoSesion: true,
        intervaloMinimoSeg: 0,
        maxImpresionesSesion: 1,
      });
    }
    showToast(`Preajuste aplicado para usuarios ${editingRulePlan}.`, 'info');
  };

  // Interactive preview helpers
  const envPlacements = useMemo(() => {
    return AD_PLACEMENTS.filter((p) =>
      previewEnv === 'app_full' ? p.entorno === 'App Full' : p.entorno === 'Manager'
    );
  }, [previewEnv]);

  const handleSwitchPreviewEnv = (env: 'app_full' | 'manager') => {
    setPreviewEnv(env);
    setPreviewPlacement(env === 'app_full' ? 'app_inicio' : 'manager_dashboard');
  };

  const previewDiagnostics = useMemo(() => {
    const nowMs = Date.now() + previewVirtualOffsetMs;
    return campaigns
      .filter((c) => c.ubicaciones.includes(previewPlacement))
      .map((campaign) => ({
        campaign,
        evaluation: evaluateAdVisibility(campaign, {
          placementId: previewPlacement,
          userPlan: previewPlan,
          scopeKey: PREVIEW_SCOPE_KEY,
          currentSection: previewPlacement,
          reloadSeq: previewReloadSeq,
          nowMs,
        }),
      }));
  }, [campaigns, previewPlacement, previewPlan, previewReloadSeq, previewVirtualOffsetMs, previewTick]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            Super Admin · Monetización y Experiencia de Usuario
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-0.5">
            Administrador de Publicidad y Patrocinios
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Control de banners cerrables, límites de frecuencia por sesión, diferenciación Gratuito/Premium y patrocinadores oficiales permanentes.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => {
              const created = buildEmptyCampaign('banner_comercial');
              setEditingCampaign(created);
              setEditingRulePlan('gratuito');
            }}
            className="px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Banner Comercial</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const created = buildEmptyCampaign('patrocinador_permanente');
              setEditingCampaign(created);
              setEditingRulePlan('gratuito');
            }}
            className="px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1b2843] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#ACD638]" />
            <span>Nuevo Patrocinador</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-xs flex flex-wrap gap-1">
        {[
          { id: 'dashboard', label: 'Dashboard Publicitario', icon: BarChart3 },
          { id: 'campanas', label: 'Campañas y Frecuencia', icon: Sliders },
          { id: 'preview', label: 'Vista Previa Interactiva', icon: Eye },
          { id: 'patrocinadores', label: 'Patrocinadores Permanentes', icon: Shield },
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

      {/* ==================== TAB 1: DASHBOARD PUBLICITARIO ==================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E2B45]">
              <Filter className="w-4 h-4 text-[#273758]" />
              <span>Filtros de rendimiento publicitario</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                {[
                  { id: 'global', label: 'Global' },
                  { id: 'gratuito', label: 'Usuarios Gratuitos' },
                  { id: 'premium', label: 'Usuarios Premium' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPlanFilter(opt.id as 'global' | 'gratuito' | 'premium')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                      planFilter === opt.id
                        ? 'bg-white text-[#1E2B45] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | AdCampaignType)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1E2B45]"
              >
                <option value="all">Todos los formatos</option>
                <option value="banner_comercial">Banners comerciales</option>
                <option value="patrocinador_permanente">Patrocinadores permanentes</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setCampaigns(resetAdPublicidadDemo());
                  showToast('Estadísticas y campañas publicitarias DEMO restauradas.', 'info');
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar DEMO</span>
              </button>
            </div>
          </div>

          {/* 6 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Impresiones reales</span>
                <Eye className="w-3.5 h-3.5 text-[#273758]" />
              </div>
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums block">
                {dashboardMetrics.impresiones.toLocaleString('en-US')}
              </span>
              <span className="text-[11px] text-slate-500 block">Sin duplicación de recarga</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Clics en anunciante</span>
                <MousePointerClick className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums block">
                {dashboardMetrics.clics.toLocaleString('en-US')}
              </span>
              <span className="text-[11px] text-slate-500 block">Cierres excluidos del conteo</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>CTR acumulado</span>
                <TrendingUp className="w-3.5 h-3.5 text-[#5E8210]" />
              </div>
              <span className="text-2xl font-extrabold text-[#5E8210] tabular-nums block">
                {dashboardMetrics.ctr.toFixed(2)}%
              </span>
              <span className="text-[11px] text-slate-500 block">Clics / Impresiones</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Cierres de banners</span>
                <XCircle className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums block">
                {dashboardMetrics.cierres.toLocaleString('en-US')}
              </span>
              <span className="text-[11px] text-slate-500 block">Pulsaciones en botón X</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Tasa de cierre</span>
                <AlertTriangle
                  className={`w-3.5 h-3.5 ${
                    dashboardMetrics.tasaCierre >= 20 ? 'text-rose-600' : 'text-amber-600'
                  }`}
                />
              </div>
              <span
                className={`text-2xl font-extrabold tabular-nums block ${
                  dashboardMetrics.tasaCierre >= 20 ? 'text-rose-600' : 'text-[#1E2B45]'
                }`}
              >
                {dashboardMetrics.tasaCierre.toFixed(2)}%
              </span>
              <span className="text-[11px] text-slate-500 block">
                {dashboardMetrics.tasaCierre >= 20
                  ? 'Alerta de fricción (>=20%)'
                  : 'Nivel saludable (<20%)'}
              </span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Reapariciones visibles</span>
                <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <span className="text-2xl font-extrabold text-[#273758] tabular-nums block">
                {dashboardMetrics.reapariciones.toLocaleString('en-US')}
              </span>
              <span className="text-[11px] text-slate-500 block">Tras cierre previo válido</span>
            </div>
          </div>

          {/* High Dismissal Rate Alert */}
          {dashboardMetrics.highFrictionCampaigns.length > 0 && (
            <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  <h2 className="text-xs sm:text-sm font-extrabold">
                    Campañas con tasa de cierre elevada (posible fricción para el usuario)
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-amber-800">
                  Umbral de alerta: ≥ 20.0% de cierres sobre impresiones
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {dashboardMetrics.highFrictionCampaigns.map((item) => (
                  <div
                    key={item.campaign.id}
                    className="bg-white rounded-xl p-3.5 border border-amber-200/80 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#1E2B45] truncate">
                        {item.campaign.nombre}
                      </p>
                      <p className="text-[11px] text-slate-600 tabular-nums mt-0.5">
                        Tasa de cierre:{' '}
                        <strong className="text-rose-600">{item.tasaCierre.toFixed(1)}%</strong> ·{' '}
                        {item.cierres} cierres en {item.impresiones} impresiones
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCampaign(JSON.parse(JSON.stringify(item.campaign)));
                        setEditingRulePlan(planFilter === 'premium' ? 'premium' : 'gratuito');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#273758] hover:bg-[#1b2843] text-white text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ajustar frecuencia
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Tasa de cierre vs CTR */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">
                    Tasa de Cierre vs CTR por Campaña
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Comparación porcentual entre aceptación (CTR) y rechazo manual (X)
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {filteredForDashboard.map((camp) => {
                  const s = planFilter === 'global' ? camp.stats : camp.statsPorPlan[planFilter];
                  const ctr = computeCtrPct(s.impresiones, s.clics);
                  const dismissRate = computeDismissRatePct(s.impresiones, s.cierres);
                  const dismissBarWidth = Math.min(100, dismissRate * 2);
                  const ctrBarWidth = Math.min(100, ctr * 8);

                  return (
                    <div key={camp.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-bold text-[#1E2B45] truncate">{camp.nombre}</span>
                        <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                          {camp.tipo === 'patrocinador_permanente'
                            ? 'Patrocinador permanente'
                            : `${s.impresiones} imp.`}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="w-16 text-[10px] font-semibold text-slate-500 shrink-0">
                            CTR
                          </span>
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#ACD638] rounded-full"
                              style={{ width: `${Math.max(ctr > 0 ? 4 : 0, ctrBarWidth)}%` }}
                            />
                          </div>
                          <span className="w-12 text-right text-[11px] font-bold text-[#5E8210] tabular-nums">
                            {ctr.toFixed(1)}%
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="w-16 text-[10px] font-semibold text-slate-500 shrink-0">
                            Cierre (X)
                          </span>
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                dismissRate >= 20 ? 'bg-rose-500' : 'bg-amber-400'
                              }`}
                              style={{
                                width: `${Math.max(dismissRate > 0 ? 4 : 0, dismissBarWidth)}%`,
                              }}
                            />
                          </div>
                          <span
                            className={`w-12 text-right text-[11px] font-bold tabular-nums ${
                              dismissRate >= 20 ? 'text-rose-600' : 'text-slate-600'
                            }`}
                          >
                            {dismissRate.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chart 2: Gratuito vs Premium comparison & Reappearances */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">
                    Exposición Diferenciada: Gratuito vs Premium
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Impacto de las reglas de frecuencia y cierres según nivel de suscripción
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: 'Usuarios Gratuitos',
                    data: planComparison.gratuito,
                    accent: 'bg-[#273758] text-white',
                  },
                  {
                    title: 'Usuarios Premium',
                    data: planComparison.premium,
                    accent: 'bg-[#ACD638] text-[#16223B]',
                  },
                ].map((block) => (
                  <div
                    key={block.title}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#1E2B45]">{block.title}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${block.accent}`}>
                        CTR {block.data.ctr.toFixed(1)}%
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Impresiones</span>
                        <span className="font-bold text-[#1E2B45] tabular-nums">
                          {block.data.impresiones.toLocaleString('en-US')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Clics</span>
                        <span className="font-bold text-emerald-700 tabular-nums">
                          {block.data.clics.toLocaleString('en-US')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Cierres (X)</span>
                        <span className="font-bold text-amber-700 tabular-nums">
                          {block.data.cierres.toLocaleString('en-US')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Tasa de cierre</span>
                        <span
                          className={`font-extrabold tabular-nums ${
                            block.data.tasaCierre >= 20 ? 'text-rose-600' : 'text-[#1E2B45]'
                          }`}
                        >
                          {block.data.tasaCierre.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Reapariciones</span>
                        <span className="font-bold text-[#273758] tabular-nums">
                          {block.data.reapariciones.toLocaleString('en-US')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                Los cierres mediante el botón <strong>X (44×44 px)</strong> se contabilizan de forma independiente y nunca alteran los clics comerciales ni el CTR.
              </div>
            </div>
          </div>

          {/* Detailed Campaign Metrics Table */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-[#1E2B45]">
              Desglose Completo de Estadísticas por Campaña
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400">
                    <th className="py-2.5 pr-3">Campaña / Anunciante</th>
                    <th className="py-2.5 px-2">Formato</th>
                    <th className="py-2.5 px-2 text-right">Impresiones</th>
                    <th className="py-2.5 px-2 text-right">Clics</th>
                    <th className="py-2.5 px-2 text-right">CTR</th>
                    <th className="py-2.5 px-2 text-right">Cierres (X)</th>
                    <th className="py-2.5 px-2 text-right">Tasa de cierre</th>
                    <th className="py-2.5 pl-2 text-right">Reapariciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredForDashboard.map((c) => {
                    const s = planFilter === 'global' ? c.stats : c.statsPorPlan[planFilter];
                    const ctr = computeCtrPct(s.impresiones, s.clics);
                    const dismissRate = computeDismissRatePct(s.impresiones, s.cierres);
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-3">
                          <span className="font-bold text-[#1E2B45] block">{c.nombre}</span>
                          <span className="text-[11px] text-slate-500">
                            {c.anunciante} · {c.estado}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-slate-600">
                          {c.tipo === 'patrocinador_permanente'
                            ? 'Patrocinador permanente'
                            : 'Banner comercial'}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold tabular-nums text-[#1E2B45]">
                          {s.impresiones.toLocaleString('en-US')}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold tabular-nums text-emerald-700">
                          {s.clics.toLocaleString('en-US')}
                        </td>
                        <td className="py-3 px-2 text-right font-bold tabular-nums text-[#5E8210]">
                          {ctr.toFixed(2)}%
                        </td>
                        <td className="py-3 px-2 text-right font-semibold tabular-nums text-slate-700">
                          {s.cierres.toLocaleString('en-US')}
                        </td>
                        <td
                          className={`py-3 px-2 text-right font-bold tabular-nums ${
                            dismissRate >= 20 ? 'text-rose-600' : 'text-slate-700'
                          }`}
                        >
                          {dismissRate.toFixed(2)}%
                        </td>
                        <td className="py-3 pl-2 text-right font-bold tabular-nums text-[#273758]">
                          {s.reaparicionesVisibles.toLocaleString('en-US')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: CAMPAÑAS Y REGLAS DE FRECUENCIA ==================== */}
      {activeTab === 'campanas' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | AdCampaignType)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1E2B45]"
              >
                <option value="all">Todos los formatos</option>
                <option value="banner_comercial">Banners comerciales</option>
                <option value="patrocinador_permanente">Patrocinadores permanentes</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | AdCampaignStatus)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1E2B45]"
              >
                <option value="all">Todos los estados</option>
                <option value="Activa">Activa</option>
                <option value="Pausada">Pausada</option>
                <option value="Borrador">Borrador</option>
              </select>
            </div>
            <span className="text-xs text-slate-500 font-semibold">
              {filteredCampaignList.length} campañas configuradas
            </span>
          </div>

          <div className="space-y-3">
            {filteredCampaignList.map((camp) => {
              const dismissRate = computeDismissRatePct(camp.stats.impresiones, camp.stats.cierres);
              const ctr = computeCtrPct(camp.stats.impresiones, camp.stats.clics);

              return (
                <div
                  key={camp.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                        <span
                          className={`font-extrabold ${
                            camp.estado === 'Activa'
                              ? 'text-emerald-700'
                              : camp.estado === 'Pausada'
                                ? 'text-amber-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {camp.estado}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#273758]">
                          {camp.tipo === 'patrocinador_permanente'
                            ? 'Patrocinador oficial permanente (sin X)'
                            : camp.permitirCerrar
                              ? 'Banner cerrable (X 44×44px)'
                              : 'Banner sin cierre'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{camp.anunciante}</span>
                      </div>
                      <h3 className="text-base font-extrabold text-[#1E2B45]">{camp.nombre}</h3>
                      <p className="text-xs text-slate-600">
                        {camp.titulo} — {camp.descripcion}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Ubicaciones:{' '}
                        {camp.ubicaciones
                          .map((u) => AD_PLACEMENTS.find((p) => p.id === u)?.label || u)
                          .join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCampaign(JSON.parse(JSON.stringify(camp)));
                          setEditingRulePlan('gratuito');
                        }}
                        className="px-3 py-2 rounded-xl bg-[#273758] hover:bg-[#1b2843] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Configurar reglas</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(camp.id)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1E2B45] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        {camp.estado === 'Activa' ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pausar</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Activar</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDuplicate(camp)}
                        className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                        title="Duplicar campaña"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(camp.id)}
                        className="p-2 rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Eliminar campaña"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Rule Summary per Plan (Free vs Premium) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                    {(['gratuito', 'premium'] as AdUserPlan[]).map((plan) => {
                      const r = camp.reglas[plan];
                      return (
                        <div
                          key={plan}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-[#1E2B45]">
                              Plan {plan === 'gratuito' ? 'Gratuito' : 'Premium'}
                            </span>
                            <span
                              className={`text-[11px] font-bold ${
                                r.habilitadoParaPlan ? 'text-emerald-700' : 'text-slate-400'
                              }`}
                            >
                              {r.habilitadoParaPlan ? 'Exposición activa' : 'Sin publicidad'}
                            </span>
                          </div>
                          {r.habilitadoParaPlan && (
                            <p className="text-[11px] text-slate-600 tabular-nums">
                              {camp.tipo === 'patrocinador_permanente'
                                ? 'Patrocinador permanente sin botón X'
                                : `Máx. ${r.maxImpresionesSesion === 0 ? '∞' : r.maxImpresionesSesion}/sesión · Intervalo mín. ${r.intervaloMinimoSeg}s · ${
                                    r.permanecerOcultoSesion
                                      ? 'Oculto toda la sesión al cerrar'
                                      : [
                                          r.reaparecerAlRecargar && 'recarga',
                                          r.reaparecerAlCambiarSeccion && 'cambio de sección',
                                          r.reaparecerDespuesTiempo && `${r.tiempoReaparicionSeg}s`,
                                        ]
                                          .filter(Boolean)
                                          .join(', ') || 'sin reaparición'
                                  }`}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Inline Stats Footer */}
                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 tabular-nums pt-1">
                    <span>Impresiones: <strong className="text-[#1E2B45]">{camp.stats.impresiones}</strong></span>
                    <span>Clics: <strong className="text-emerald-700">{camp.stats.clics}</strong></span>
                    <span>CTR: <strong className="text-[#5E8210]">{ctr.toFixed(1)}%</strong></span>
                    <span>Cierres (X): <strong className="text-[#1E2B45]">{camp.stats.cierres}</strong></span>
                    <span>
                      Tasa cierre:{' '}
                      <strong className={dismissRate >= 20 ? 'text-rose-600' : 'text-[#1E2B45]'}>
                        {dismissRate.toFixed(1)}%
                      </strong>
                    </span>
                    <span>Reapariciones: <strong className="text-[#273758]">{camp.stats.reaparicionesVisibles}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: VISTA PREVIA INTERACTIVA ==================== */}
      {activeTab === 'preview' && (
        <div className="space-y-6">
          {/* Interactive Controls Bar */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-extrabold text-[#1E2B45]">
                  Simulador Interactivo de Cierre y Frecuencia (App Full y Manager)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Prueba en vivo el botón X (44×44 px), la recuperación inmediata del espacio y la reaparición condicionada por recarga, sección, intervalo mínimo y tope por sesión.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewReloadSeq((s) => s + 1);
                    showToast('Recarga de aplicación simulada (límites de frecuencia vigentes).', 'info');
                  }}
                  className="px-3 py-2 rounded-xl bg-[#273758] hover:bg-[#1b2843] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Simular recarga (#{previewReloadSeq})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPreviewVirtualOffsetMs((v) => v + 30000);
                    showToast('Reloj de prueba adelantado +30 segundos.', 'info');
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1E2B45] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>+30 seg</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPreviewVirtualOffsetMs((v) => v + 120000);
                    showToast('Reloj de prueba adelantado +2 minutos.', 'info');
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1E2B45] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>+2 min</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    resetScopeExposures(PREVIEW_SCOPE_KEY);
                    setPreviewVirtualOffsetMs(0);
                    setPreviewReloadSeq(1);
                    setPreviewTick((t) => t + 1);
                    showToast('Sesión de prueba reiniciada desde cero.', 'info');
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar sesión</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Entorno
                </label>
                <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => handleSwitchPreviewEnv('app_full')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      previewEnv === 'app_full'
                        ? 'bg-white text-[#1E2B45] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    App Full
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchPreviewEnv('manager')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      previewEnv === 'manager'
                        ? 'bg-white text-[#1E2B45] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Manager
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Tipo de usuario
                </label>
                <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPreviewPlan('gratuito')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      previewPlan === 'gratuito'
                        ? 'bg-white text-[#1E2B45] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Gratuito
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewPlan('premium')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      previewPlan === 'premium'
                        ? 'bg-[#ACD638] text-[#16223B] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Premium
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Sección (cambiar prueba reaparición)
                </label>
                <select
                  value={previewPlacement}
                  onChange={(e) => setPreviewPlacement(e.target.value as AdPlacementId)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-[#1E2B45]"
                >
                  {envPlacements.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Formato de pantalla
                </label>
                <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      previewDevice === 'desktop'
                        ? 'bg-white text-[#1E2B45] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Escritorio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      previewDevice === 'mobile'
                        ? 'bg-white text-[#1E2B45] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Móvil</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Canvas + Diagnostics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Simulated Viewport */}
            <div className="lg:col-span-7 bg-slate-100/90 rounded-2xl p-4 sm:p-6 border border-slate-200 flex justify-center">
              <div
                className={`w-full transition-all duration-200 bg-[#F4F6F9] rounded-2xl border border-slate-300 shadow-sm overflow-hidden ${
                  previewDevice === 'mobile' ? 'max-w-[390px]' : 'max-w-full'
                }`}
              >
                {/* Simulated App Top Bar */}
                <div className="bg-[#18243E] text-white px-4 py-3 flex items-center justify-between text-xs">
                  <span className="font-extrabold tracking-wide">
                    {previewEnv === 'app_full' ? 'TENIS CLUB · APP FULL' : 'TENIS CLUB · MANAGER'}
                  </span>
                  <span className="text-[#ACD638] font-bold">
                    {previewPlan === 'premium' ? 'Plan Premium' : 'Plan Gratuito'}
                  </span>
                </div>

                {/* Simulated Content Flow — Notice how closing the ad immediately reclaims space with ZERO gap */}
                <div className="p-4 space-y-3">
                  <div className="bg-white rounded-xl p-3.5 border border-slate-200">
                    <p className="text-xs font-extrabold text-[#1E2B45]">
                      {AD_PLACEMENTS.find((p) => p.id === previewPlacement)?.label}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Al pulsar la X del banner superior, el bloque desaparece de inmediato y el módulo inferior ocupa su espacio sin dejar huecos vacíos.
                    </p>
                  </div>

                  {/* LIVE AD SLOT UNDER TEST */}
                  <AdBannerSlot
                    placementId={previewPlacement}
                    userPlan={previewPlan}
                    scopeKey={PREVIEW_SCOPE_KEY}
                    currentSection={previewPlacement}
                    reloadSeq={previewReloadSeq}
                    virtualTimeOffsetMs={previewVirtualOffsetMs}
                    compact={previewDevice === 'mobile'}
                    onActionToast={(msg) => showToast(msg, 'info')}
                  />

                  {/* Adjacent Content that shifts smoothly up when banner closes */}
                  <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#1E2B45]">
                        Contenido operativo de la sección
                      </span>
                      <span className="text-[11px] font-bold text-[#5E8210]">Interactivo</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Cancha 1 · Dura</span>
                        <span className="font-bold text-[#1E2B45]">Disponible · 18:00</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Ranking Amateur</span>
                        <span className="font-bold text-[#1E2B45]">1,540 pts Elo</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Diagnostics Panel */}
            <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-[#1E2B45]">
                  Diagnóstico de Reglas en Tiempo Real
                </h3>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  Reloj demo: +{Math.round(previewVirtualOffsetMs / 1000)}s
                </span>
              </div>

              {previewDiagnostics.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No hay campañas asignadas a esta ubicación actualmente.
                </p>
              ) : (
                <div className="space-y-3">
                  {previewDiagnostics.map(({ campaign, evaluation }) => (
                    <div
                      key={campaign.id}
                      className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-[#1E2B45] truncate">
                          {campaign.nombre}
                        </span>
                        <span
                          className={`text-[11px] font-extrabold shrink-0 ${
                            evaluation.visible ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {evaluation.visible ? 'Visible' : 'Oculto'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">{evaluation.reason}</p>
                      <div className="flex items-center justify-between text-[10.5px] text-slate-500 tabular-nums pt-1 border-t border-slate-200/60">
                        <span>
                          Impresiones en sesión:{' '}
                          <strong>
                            {evaluation.impresionesSesion} /{' '}
                            {evaluation.rule.maxImpresionesSesion === 0
                              ? '∞'
                              : evaluation.rule.maxImpresionesSesion}
                          </strong>
                        </span>
                        <span>
                          Botón X:{' '}
                          <strong>{evaluation.canClose ? 'Activo (44×44px)' : 'Sin cierre'}</strong>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: PATROCINADORES PERMANENTES ==================== */}
      {activeTab === 'patrocinadores' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#1E2B45]">
                Patrocinadores Oficiales Permanentes (Sin Botón de Cierre)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Logotipos compactos permanentes para secciones oficiales. Ocupan un espacio mínimo y no interfieren con la navegación ni muestran botón X.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const created = buildEmptyCampaign('patrocinador_permanente');
                setEditingCampaign(created);
                setEditingRulePlan('gratuito');
              }}
              className="px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1b2843] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar patrocinador</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sponsorCampaigns.map((sp) => (
              <div
                key={sp.id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-extrabold shrink-0"
                      style={{ backgroundColor: sp.marcaColor }}
                    >
                      {sp.marcaIniciales}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-[#5E8210] block">
                        Patrocinador oficial permanente · Sin botón X
                      </span>
                      <h3 className="text-sm font-extrabold text-[#1E2B45] truncate">
                        {sp.anunciante}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate">
                        {sp.ubicaciones
                          .map((u) => AD_PLACEMENTS.find((p) => p.id === u)?.label || u)
                          .join(' · ')}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(sp.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 ${
                      sp.estado === 'Activa'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {sp.estado === 'Activa' ? 'Visible' : 'Pausado'}
                  </button>
                </div>

                {/* Live Compact Strip Representation */}
                <div className="space-y-1.5">
                  <span className="text-[10.5px] font-bold text-slate-400 block">
                    Vista real del espacio reducido en sección:
                  </span>
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] font-extrabold shrink-0"
                        style={{ backgroundColor: sp.marcaColor }}
                      >
                        {sp.marcaIniciales}
                      </div>
                      <span className="text-[11px] text-slate-600 truncate">
                        <strong className="text-[#273758]">Patrocinador oficial</strong> ·{' '}
                        <strong className="text-[#1E2B45]">{sp.anunciante}</strong> · {sp.titulo}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#273758] shrink-0">
                      {sp.ctaTexto}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {sp.stats.impresiones.toLocaleString('en-US')} impresiones · {sp.stats.clics} clics ·{' '}
                    {computeCtrPct(sp.stats.impresiones, sp.stats.clics).toFixed(1)}% CTR
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCampaign(JSON.parse(JSON.stringify(sp)));
                      setEditingRulePlan('gratuito');
                    }}
                    className="text-xs font-bold text-[#273758] hover:underline cursor-pointer"
                  >
                    Editar patrocinador
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== MODAL EDITOR DE CAMPAÑA Y FRECUENCIA ==================== */}
      {editingCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-3xl w-full shadow-2xl border border-slate-200 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Configurar Campaña y Reglas de Frecuencia
                </h3>
                <p className="text-xs text-slate-500">
                  {editingCampaign.tipo === 'patrocinador_permanente'
                    ? 'Patrocinador permanente de sección (sin botón de cierre)'
                    : 'Banner comercial cerrable con límites diferenciados Gratuito / Premium'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCampaign(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Cerrar editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditor} className="space-y-5 text-xs">
              {/* General Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nombre interno de campaña</label>
                  <input
                    type="text"
                    required
                    value={editingCampaign.nombre}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, nombre: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Anunciante / Marca</label>
                  <input
                    type="text"
                    required
                    value={editingCampaign.anunciante}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, anunciante: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Formato</label>
                  <select
                    value={editingCampaign.tipo}
                    onChange={(e) => {
                      const nextTipo = e.target.value as AdCampaignType;
                      setEditingCampaign({
                        ...editingCampaign,
                        tipo: nextTipo,
                        permitirCerrar: nextTipo === 'banner_comercial',
                        reglas:
                          nextTipo === 'patrocinador_permanente'
                            ? createDefaultSponsorRules()
                            : editingCampaign.reglas,
                      });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                  >
                    <option value="banner_comercial">Banner comercial (cerrable por defecto)</option>
                    <option value="patrocinador_permanente">
                      Patrocinador oficial permanente (sin cierre)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Estado</label>
                  <select
                    value={editingCampaign.estado}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        estado: e.target.value as AdCampaignStatus,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-[#1E2B45]"
                  >
                    <option value="Activa">Activa</option>
                    <option value="Pausada">Pausada</option>
                    <option value="Borrador">Borrador</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Título visible</label>
                  <input
                    type="text"
                    required
                    value={editingCampaign.titulo}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, titulo: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Descripción breve</label>
                  <input
                    type="text"
                    value={editingCampaign.descripcion}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, descripcion: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium text-[#1E2B45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Texto del botón / enlace</label>
                  <input
                    type="text"
                    value={editingCampaign.ctaTexto}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, ctaTexto: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">URL del anunciante</label>
                  <input
                    type="text"
                    value={editingCampaign.enlaceUrl}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, enlaceUrl: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium text-[#1E2B45]"
                  />
                </div>
              </div>

              {/* Locations */}
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <label className="font-extrabold text-[#1E2B45] block">
                  Ubicaciones en App Full y Manager
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {AD_PLACEMENTS.map((pl) => {
                    const checked = editingCampaign.ubicaciones.includes(pl.id);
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
                              ? editingCampaign.ubicaciones.filter((u) => u !== pl.id)
                              : [...editingCampaign.ubicaciones, pl.id];
                            setEditingCampaign({ ...editingCampaign, ubicaciones: nextLocs });
                          }}
                          className="accent-[#273758]"
                        />
                        <span className="font-bold">{pl.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Frequency & Dismissal Rules per Tier */}
              <div className="space-y-4 pt-3 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-extrabold text-[#1E2B45]">
                      Reglas de Cierre y Frecuencia por Tipo de Usuario
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Los límites de intervalo mínimo e impresiones máximas se aplican siempre, incluso tras recargar o cambiar de sección.
                    </p>
                  </div>

                  {/* Plan Selector */}
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
                    {(['gratuito', 'premium'] as AdUserPlan[]).map((plan) => (
                      <button
                        key={plan}
                        type="button"
                        onClick={() => setEditingRulePlan(plan)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          editingRulePlan === plan
                            ? 'bg-[#273758] text-white shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        {plan === 'gratuito' ? 'Usuarios Gratuitos' : 'Usuarios Premium'}
                      </button>
                    ))}
                  </div>
                </div>

                {editingCampaign.tipo === 'patrocinador_permanente' ? (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-slate-700">
                    <Lock className="w-4 h-4 text-[#273758] shrink-0" />
                    <div className="space-y-1">
                      <p className="font-bold text-[#1E2B45]">
                        Patrocinador permanente oficial en secciones asignadas
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Este formato permanece visible en un espacio reducido sin botón de cierre X. Puedes activar o desactivar su visibilidad para el plan seleccionado.
                      </p>
                      <label className="inline-flex items-center gap-2 pt-1 cursor-pointer font-bold text-[#1E2B45]">
                        <input
                          type="checkbox"
                          checked={editingCampaign.reglas[editingRulePlan].habilitadoParaPlan}
                          onChange={(e) =>
                            updateEditingRule(editingRulePlan, {
                              habilitadoParaPlan: e.target.checked,
                            })
                          }
                          className="accent-[#273758]"
                        />
                        <span>
                          Mostrar patrocinador en plan{' '}
                          {editingRulePlan === 'gratuito' ? 'Gratuito' : 'Premium'}
                        </span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                      <label className="flex items-center gap-2 font-extrabold text-[#1E2B45] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingCampaign.reglas[editingRulePlan].habilitadoParaPlan}
                          onChange={(e) =>
                            updateEditingRule(editingRulePlan, {
                              habilitadoParaPlan: e.target.checked,
                            })
                          }
                          className="accent-[#273758]"
                        />
                        <span>
                          Mostrar banner a usuarios{' '}
                          {editingRulePlan === 'gratuito' ? 'Gratuitos' : 'Premium'}
                        </span>
                      </label>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => applyRulePreset('balanced')}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          Balanceado
                        </button>
                        <button
                          type="button"
                          onClick={() => applyRulePreset('low_friction')}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          Baja fricción
                        </button>
                        <button
                          type="button"
                          onClick={() => applyRulePreset('once_per_session')}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          1 vez/sesión
                        </button>
                      </div>
                    </div>

                    {editingCampaign.reglas[editingRulePlan].habilitadoParaPlan && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={
                                editingCampaign.permitirCerrar &&
                                editingCampaign.reglas[editingRulePlan].permitirCerrar
                              }
                              onChange={(e) => {
                                setEditingCampaign({
                                  ...editingCampaign,
                                  permitirCerrar: e.target.checked || editingCampaign.permitirCerrar,
                                  reglas: {
                                    ...editingCampaign.reglas,
                                    [editingRulePlan]: {
                                      ...editingCampaign.reglas[editingRulePlan],
                                      permitirCerrar: e.target.checked,
                                    },
                                  },
                                });
                              }}
                              className="accent-[#273758]"
                            />
                            <span className="font-bold text-[#1E2B45]">
                              Permitir cerrar el banner (X 44×44px)
                            </span>
                          </label>

                          <label className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editingCampaign.reglas[editingRulePlan].permanecerOcultoSesion}
                              onChange={(e) =>
                                updateEditingRule(editingRulePlan, {
                                  permanecerOcultoSesion: e.target.checked,
                                })
                              }
                              className="accent-[#273758]"
                            />
                            <span className="font-bold text-[#1E2B45]">
                              Permanecer oculto durante la sesión
                            </span>
                          </label>

                          <label
                            className={`flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer ${
                              editingCampaign.reglas[editingRulePlan].permanecerOcultoSesion
                                ? 'opacity-55'
                                : ''
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={editingCampaign.reglas[editingRulePlan].reaparecerAlRecargar}
                              onChange={(e) =>
                                updateEditingRule(editingRulePlan, {
                                  reaparecerAlRecargar: e.target.checked,
                                })
                              }
                              className="accent-[#273758]"
                            />
                            <span className="font-semibold text-slate-700">
                              Reaparecer al recargar la aplicación
                            </span>
                          </label>

                          <label
                            className={`flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer ${
                              editingCampaign.reglas[editingRulePlan].permanecerOcultoSesion
                                ? 'opacity-55'
                                : ''
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={
                                editingCampaign.reglas[editingRulePlan].reaparecerAlCambiarSeccion
                              }
                              onChange={(e) =>
                                updateEditingRule(editingRulePlan, {
                                  reaparecerAlCambiarSeccion: e.target.checked,
                                })
                              }
                              className="accent-[#273758]"
                            />
                            <span className="font-semibold text-slate-700">
                              Reaparecer al cambiar de sección
                            </span>
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
                            <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={
                                  editingCampaign.reglas[editingRulePlan].reaparecerDespuesTiempo
                                }
                                onChange={(e) =>
                                  updateEditingRule(editingRulePlan, {
                                    reaparecerDespuesTiempo: e.target.checked,
                                  })
                                }
                                className="accent-[#273758]"
                              />
                              <span>Reaparecer tras tiempo (seg)</span>
                            </label>
                            <input
                              type="number"
                              min={5}
                              max={86400}
                              disabled={
                                !editingCampaign.reglas[editingRulePlan].reaparecerDespuesTiempo
                              }
                              value={editingCampaign.reglas[editingRulePlan].tiempoReaparicionSeg}
                              onChange={(e) =>
                                updateEditingRule(editingRulePlan, {
                                  tiempoReaparicionSeg: Math.max(5, Number(e.target.value) || 30),
                                })
                              }
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold tabular-nums text-[#1E2B45] disabled:opacity-50"
                            />
                          </div>

                          <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
                            <label className="font-semibold text-slate-700 block">
                              Intervalo mínimo entre exposiciones (seg)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={86400}
                              value={editingCampaign.reglas[editingRulePlan].intervaloMinimoSeg}
                              onChange={(e) =>
                                updateEditingRule(editingRulePlan, {
                                  intervaloMinimoSeg: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold tabular-nums text-[#1E2B45]"
                            />
                          </div>

                          <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
                            <label className="font-semibold text-slate-700 block">
                              Máx. impresiones por sesión (0 = sin tope)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={editingCampaign.reglas[editingRulePlan].maxImpresionesSesion}
                              onChange={(e) =>
                                updateEditingRule(editingRulePlan, {
                                  maxImpresionesSesion: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold tabular-nums text-[#1E2B45]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCampaign(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Guardar configuración</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
