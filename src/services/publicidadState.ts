export type AdCampaignType = 'banner_comercial' | 'patrocinador_permanente';
export type AdCampaignStatus = 'Activa' | 'Pausada' | 'Borrador';
export type AdUserPlan = 'gratuito' | 'premium';

export type AdPlacementId =
  | 'app_inicio'
  | 'app_reservas'
  | 'app_ranking'
  | 'app_torneos'
  | 'manager_dashboard'
  | 'manager_calendario'
  | 'manager_comunidad'
  | 'manager_instructor';

export interface AdPlacementDef {
  id: AdPlacementId;
  label: string;
  entorno: 'App Full' | 'Manager';
  descripcion: string;
}

export const AD_PLACEMENTS: AdPlacementDef[] = [
  {
    id: 'app_inicio',
    label: 'Inicio App Full',
    entorno: 'App Full',
    descripcion: 'Banner compacto bajo el resumen principal del jugador',
  },
  {
    id: 'app_reservas',
    label: 'Reservar Cancha (App Full)',
    entorno: 'App Full',
    descripcion: 'Franja superior discreta en selección de sedes y horarios',
  },
  {
    id: 'app_ranking',
    label: 'Ranking Amateur (App Full)',
    entorno: 'App Full',
    descripcion: 'Espacio oficial de marca junto al listado Elo',
  },
  {
    id: 'app_torneos',
    label: 'Torneos Juveniles (App Full)',
    entorno: 'App Full',
    descripcion: 'Patrocinador oficial y avisos de torneos',
  },
  {
    id: 'manager_dashboard',
    label: 'Manager · Dashboard de Sede',
    entorno: 'Manager',
    descripcion: 'Espacio informativo compacto en el panel de administración de sede',
  },
  {
    id: 'manager_calendario',
    label: 'Manager · Calendario',
    entorno: 'Manager',
    descripcion: 'Banner discreto en gestión de agenda y reservas',
  },
  {
    id: 'manager_comunidad',
    label: 'Manager · Comunidad y Rankings',
    entorno: 'Manager',
    descripcion: 'Espacio publicitario y patrocinio oficial en rankings del Manager',
  },
  {
    id: 'manager_instructor',
    label: 'Manager · Portal del Instructor',
    entorno: 'Manager',
    descripcion: 'Beneficios y alianzas profesionales para entrenadores',
  },
];

export interface AdPlanFrequencyRule {
  habilitadoParaPlan: boolean;
  permitirCerrar: boolean;
  reaparecerAlRecargar: boolean;
  reaparecerAlCambiarSeccion: boolean;
  reaparecerDespuesTiempo: boolean;
  tiempoReaparicionSeg: number;
  permanecerOcultoSesion: boolean;
  intervaloMinimoSeg: number;
  maxImpresionesSesion: number; // 0 = sin límite
}

export interface AdPlanStats {
  impresiones: number;
  clics: number;
  cierres: number;
  reaparicionesVisibles: number;
}

export interface AdCampaign {
  id: string;
  nombre: string;
  anunciante: string;
  tipo: AdCampaignType;
  estado: AdCampaignStatus;
  titulo: string;
  descripcion: string;
  ctaTexto: string;
  enlaceUrl: string;
  imagenUrl?: string;
  marcaColor: string;
  marcaIniciales: string;
  ubicaciones: AdPlacementId[];
  permitirCerrar: boolean;
  reglas: {
    gratuito: AdPlanFrequencyRule;
    premium: AdPlanFrequencyRule;
  };
  stats: AdPlanStats;
  statsPorPlan: {
    gratuito: AdPlanStats;
    premium: AdPlanStats;
  };
  fechaInicio: string;
  fechaFin?: string;
  actualizadaEn: string;
}

export interface AdExposureRecord {
  impresionesSesion: number;
  ultimaExposicionAt: number;
  cerradoAt: number | null;
  cerradoEnReloadSeq: number | null;
  cerradoEnSeccion: string | null;
  tuvoCierrePrevio: boolean;
  visibleEnContextoKey: string | null;
}

export interface AdVisibilityEvaluation {
  visible: boolean;
  canClose: boolean;
  isReappearance: boolean;
  reason: string;
  nextEligibleInSec: number;
  rule: AdPlanFrequencyRule;
  impresionesSesion: number;
}

const STORAGE_CAMPAIGNS_KEY = 'tcp_publicidad_v1_campaigns';
const STORAGE_EXPOSURES_KEY = 'tcp_publicidad_v1_exposures';
const SESSION_RELOAD_KEY = 'tcp_publicidad_v1_reload_seq';
export const PUBLICIDAD_EVENT = 'tcp_publicidad_updated';

function emitPublicidadChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PUBLICIDAD_EVENT));
  }
}

export function getInitialBrowserReloadSeq(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const win = window as unknown as { __tcpPubReloadInitialized?: boolean };
    const stored = Number(window.sessionStorage.getItem(SESSION_RELOAD_KEY) || '0');
    if (!win.__tcpPubReloadInitialized) {
      const next = stored + 1;
      window.sessionStorage.setItem(SESSION_RELOAD_KEY, String(next));
      win.__tcpPubReloadInitialized = true;
      return next;
    }
    return Math.max(1, stored);
  } catch {
    return 1;
  }
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '#';
}

export function createDefaultCommercialRules(plan: AdUserPlan): AdPlanFrequencyRule {
  if (plan === 'premium') {
    return {
      habilitadoParaPlan: false,
      permitirCerrar: true,
      reaparecerAlRecargar: false,
      reaparecerAlCambiarSeccion: false,
      reaparecerDespuesTiempo: false,
      tiempoReaparicionSeg: 300,
      permanecerOcultoSesion: true,
      intervaloMinimoSeg: 180,
      maxImpresionesSesion: 1,
    };
  }
  return {
    habilitadoParaPlan: true,
    permitirCerrar: true,
    reaparecerAlRecargar: true,
    reaparecerAlCambiarSeccion: true,
    reaparecerDespuesTiempo: true,
    tiempoReaparicionSeg: 45,
    permanecerOcultoSesion: false,
    intervaloMinimoSeg: 20,
    maxImpresionesSesion: 4,
  };
}

export function createDefaultSponsorRules(): {
  gratuito: AdPlanFrequencyRule;
  premium: AdPlanFrequencyRule;
} {
  const base: AdPlanFrequencyRule = {
    habilitadoParaPlan: true,
    permitirCerrar: false,
    reaparecerAlRecargar: true,
    reaparecerAlCambiarSeccion: true,
    reaparecerDespuesTiempo: false,
    tiempoReaparicionSeg: 0,
    permanecerOcultoSesion: false,
    intervaloMinimoSeg: 0,
    maxImpresionesSesion: 0,
  };
  return {
    gratuito: { ...base },
    premium: { ...base },
  };
}

const INITIAL_CAMPAIGNS: AdCampaign[] = [
  {
    id: 'ad_camp_proshop_raquetas',
    nombre: 'Pro Shop · Encordado & Raquetas Tour',
    anunciante: 'Pro Shop Tenis Club Panamá',
    tipo: 'banner_comercial',
    estado: 'Activa',
    titulo: '15% de descuento en encordado profesional y grips',
    descripcion: 'Servicio express en Costa del Este y Punta Pacífica con cuerdas multifilamento y poliéster.',
    ctaTexto: 'Ver beneficio',
    enlaceUrl: 'https://manager.tenisclub.net/pro-shop/encordado',
    imagenUrl: '/assets/photos/privadas/privada_02.webp',
    marcaColor: '#273758',
    marcaIniciales: 'PS',
    ubicaciones: ['app_inicio', 'app_reservas', 'manager_dashboard', 'manager_calendario'],
    permitirCerrar: true,
    reglas: {
      gratuito: {
        habilitadoParaPlan: true,
        permitirCerrar: true,
        reaparecerAlRecargar: true,
        reaparecerAlCambiarSeccion: true,
        reaparecerDespuesTiempo: true,
        tiempoReaparicionSeg: 30,
        permanecerOcultoSesion: false,
        intervaloMinimoSeg: 15,
        maxImpresionesSesion: 4,
      },
      premium: {
        habilitadoParaPlan: true,
        permitirCerrar: true,
        reaparecerAlRecargar: false,
        reaparecerAlCambiarSeccion: false,
        reaparecerDespuesTiempo: false,
        tiempoReaparicionSeg: 180,
        permanecerOcultoSesion: true,
        intervaloMinimoSeg: 120,
        maxImpresionesSesion: 2,
      },
    },
    stats: {
      impresiones: 1420,
      clics: 68,
      cierres: 194,
      reaparicionesVisibles: 82,
    },
    statsPorPlan: {
      gratuito: { impresiones: 1150, clics: 52, cierres: 168, reaparicionesVisibles: 74 },
      premium: { impresiones: 270, clics: 16, cierres: 26, reaparicionesVisibles: 8 },
    },
    fechaInicio: '2026-11-01',
    fechaFin: '2026-12-31',
    actualizadaEn: '2026-12-05',
  },
  {
    id: 'ad_camp_clases_clinica',
    nombre: 'Clínica Biomecánica de Saque',
    anunciante: 'Academia Tenis Club Panamá',
    tipo: 'banner_comercial',
    estado: 'Activa',
    titulo: 'Evaluación técnica de servicio con radar en diciembre',
    descripcion: 'Reserva una sesión diagnóstica individual de 60 min con entrenadores certificados ITF.',
    ctaTexto: 'Explorar clínica',
    enlaceUrl: 'https://manager.tenisclub.net/academia/clinica-saque',
    imagenUrl: '/assets/photos/privadas/privada_03.webp',
    marcaColor: '#1E3A5F',
    marcaIniciales: 'AC',
    ubicaciones: ['app_ranking', 'manager_comunidad', 'manager_instructor'],
    permitirCerrar: true,
    reglas: {
      gratuito: {
        habilitadoParaPlan: true,
        permitirCerrar: true,
        reaparecerAlRecargar: true,
        reaparecerAlCambiarSeccion: false,
        reaparecerDespuesTiempo: true,
        tiempoReaparicionSeg: 60,
        permanecerOcultoSesion: false,
        intervaloMinimoSeg: 25,
        maxImpresionesSesion: 3,
      },
      premium: {
        habilitadoParaPlan: true,
        permitirCerrar: true,
        reaparecerAlRecargar: false,
        reaparecerAlCambiarSeccion: false,
        reaparecerDespuesTiempo: false,
        tiempoReaparicionSeg: 300,
        permanecerOcultoSesion: true,
        intervaloMinimoSeg: 300,
        maxImpresionesSesion: 1,
      },
    },
    stats: {
      impresiones: 890,
      clics: 44,
      cierres: 112,
      reaparicionesVisibles: 31,
    },
    statsPorPlan: {
      gratuito: { impresiones: 890, clics: 44, cierres: 112, reaparicionesVisibles: 31 },
      premium: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
    },
    fechaInicio: '2026-11-15',
    fechaFin: '2026-12-31',
    actualizadaEn: '2026-12-04',
  },
  {
    id: 'ad_camp_alta_friccion',
    nombre: 'Seguro Deportivo Anual (Frecuencia Alta)',
    anunciante: 'Aseguradora Istmo Demo',
    tipo: 'banner_comercial',
    estado: 'Activa',
    titulo: 'Protege tus partidos y reservas contra lesiones e imprevistos',
    descripcion: 'Cobertura mensual inmediata en todas las sedes afiliadas de Panamá.',
    ctaTexto: 'Cotizar plan',
    enlaceUrl: 'https://manager.tenisclub.net/alianzas/seguro-deportivo',
    imagenUrl: '/assets/photos/publicas/publica_01.webp',
    marcaColor: '#7C2D12',
    marcaIniciales: 'SI',
    ubicaciones: ['app_torneos'],
    permitirCerrar: true,
    reglas: {
      gratuito: {
        habilitadoParaPlan: true,
        permitirCerrar: true,
        reaparecerAlRecargar: true,
        reaparecerAlCambiarSeccion: true,
        reaparecerDespuesTiempo: true,
        tiempoReaparicionSeg: 15,
        permanecerOcultoSesion: false,
        intervaloMinimoSeg: 10,
        maxImpresionesSesion: 6,
      },
      premium: {
        habilitadoParaPlan: true,
        permitirCerrar: true,
        reaparecerAlRecargar: false,
        reaparecerAlCambiarSeccion: false,
        reaparecerDespuesTiempo: false,
        tiempoReaparicionSeg: 180,
        permanecerOcultoSesion: true,
        intervaloMinimoSeg: 120,
        maxImpresionesSesion: 1,
      },
    },
    stats: {
      impresiones: 640,
      clics: 11,
      cierres: 218,
      reaparicionesVisibles: 96,
    },
    statsPorPlan: {
      gratuito: { impresiones: 560, clics: 9, cierres: 196, reaparicionesVisibles: 91 },
      premium: { impresiones: 80, clics: 2, cierres: 22, reaparicionesVisibles: 5 },
    },
    fechaInicio: '2026-11-20',
    fechaFin: '2026-12-25',
    actualizadaEn: '2026-12-03',
  },
  {
    id: 'pat_1',
    nombre: 'Patrocinio Ranking Amateur · Banco Istmo',
    anunciante: 'Banco Istmo Demo',
    tipo: 'patrocinador_permanente',
    estado: 'Activa',
    titulo: 'Patrocinador Oficial del Ranking Amateur Panamá',
    descripcion: 'Respaldo oficial a la temporada competitiva Amateur 2026.',
    ctaTexto: 'Banco Istmo',
    enlaceUrl: 'https://manager.tenisclub.net/patrocinadores/banco-istmo',
    marcaColor: '#1E3A8A',
    marcaIniciales: 'BI',
    ubicaciones: ['app_ranking', 'manager_comunidad'],
    permitirCerrar: false,
    reglas: createDefaultSponsorRules(),
    stats: {
      impresiones: 3180,
      clics: 89,
      cierres: 0,
      reaparicionesVisibles: 0,
    },
    statsPorPlan: {
      gratuito: { impresiones: 2140, clics: 58, cierres: 0, reaparicionesVisibles: 0 },
      premium: { impresiones: 1040, clics: 31, cierres: 0, reaparicionesVisibles: 0 },
    },
    fechaInicio: '2026-01-01',
    actualizadaEn: '2026-12-01',
  },
  {
    id: 'pat_2',
    nombre: 'Patrocinio Torneos Juveniles · TropiSport',
    anunciante: 'Hidratación TropiSport Demo',
    tipo: 'patrocinador_permanente',
    estado: 'Activa',
    titulo: 'Hidratación Oficial de Torneos Juveniles',
    descripcion: 'Puntos de hidratación gratuita en sedes durante torneos Junior.',
    ctaTexto: 'TropiSport',
    enlaceUrl: 'https://manager.tenisclub.net/patrocinadores/tropisport',
    marcaColor: '#0F766E',
    marcaIniciales: 'TS',
    ubicaciones: ['app_torneos'],
    permitirCerrar: false,
    reglas: createDefaultSponsorRules(),
    stats: {
      impresiones: 1960,
      clics: 64,
      cierres: 0,
      reaparicionesVisibles: 0,
    },
    statsPorPlan: {
      gratuito: { impresiones: 1410, clics: 47, cierres: 0, reaparicionesVisibles: 0 },
      premium: { impresiones: 550, clics: 17, cierres: 0, reaparicionesVisibles: 0 },
    },
    fechaInicio: '2026-03-01',
    actualizadaEn: '2026-12-01',
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function loadAdCampaigns(): AdCampaign[] {
  const stored = safeReadJson<AdCampaign[] | null>(STORAGE_CAMPAIGNS_KEY, null);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  safeWriteJson(STORAGE_CAMPAIGNS_KEY, INITIAL_CAMPAIGNS);
  return INITIAL_CAMPAIGNS;
}

export function saveAdCampaigns(campaigns: AdCampaign[]): void {
  safeWriteJson(STORAGE_CAMPAIGNS_KEY, campaigns);
  emitPublicidadChange();
}

// Strict in-memory + storage idempotency to prevent artificial impressions when React components re-render
const recordedContextDedupe = new Set<string>();

export function resetAdPublicidadDemo(): AdCampaign[] {
  recordedContextDedupe.clear();
  safeWriteJson(STORAGE_CAMPAIGNS_KEY, INITIAL_CAMPAIGNS);
  safeWriteJson(STORAGE_EXPOSURES_KEY, {});
  emitPublicidadChange();
  return INITIAL_CAMPAIGNS;
}

export type ExposureMap = Record<string, Record<string, AdExposureRecord>>;

export function loadExposuresMap(): ExposureMap {
  return safeReadJson<ExposureMap>(STORAGE_EXPOSURES_KEY, {});
}

export function getAdExposureRecord(scopeKey: string, campaignId: string): AdExposureRecord {
  const all = loadExposuresMap();
  return (
    all[scopeKey]?.[campaignId] ?? {
      impresionesSesion: 0,
      ultimaExposicionAt: 0,
      cerradoAt: null,
      cerradoEnReloadSeq: null,
      cerradoEnSeccion: null,
      tuvoCierrePrevio: false,
      visibleEnContextoKey: null,
    }
  );
}

export function resetScopeExposures(scopeKey: string): void {
  const prefix = `${scopeKey}::`;
  for (const key of Array.from(recordedContextDedupe)) {
    if (key.startsWith(prefix)) {
      recordedContextDedupe.delete(key);
    }
  }
  const all = loadExposuresMap();
  delete all[scopeKey];
  safeWriteJson(STORAGE_EXPOSURES_KEY, all);
  emitPublicidadChange();
}

function updateAdExposureRecord(
  scopeKey: string,
  campaignId: string,
  updater: (prev: AdExposureRecord) => AdExposureRecord
): void {
  const all = loadExposuresMap();
  const scope = all[scopeKey] ?? {};
  const prev = scope[campaignId] ?? {
    impresionesSesion: 0,
    ultimaExposicionAt: 0,
    cerradoAt: null,
    cerradoEnReloadSeq: null,
    cerradoEnSeccion: null,
    tuvoCierrePrevio: false,
    visibleEnContextoKey: null,
  };
  all[scopeKey] = {
    ...scope,
    [campaignId]: updater(prev),
  };
  safeWriteJson(STORAGE_EXPOSURES_KEY, all);
}

export function evaluateAdVisibility(
  campaign: AdCampaign,
  options: {
    placementId: AdPlacementId;
    userPlan: AdUserPlan;
    scopeKey: string;
    currentSection: string;
    reloadSeq: number;
    nowMs?: number;
  }
): AdVisibilityEvaluation {
  const nowMs = options.nowMs ?? Date.now();
  const rule = campaign.reglas[options.userPlan];
  const exposure = getAdExposureRecord(options.scopeKey, campaign.id);
  const currentContextKey = `${options.reloadSeq}::${options.currentSection}`;
  const canClose =
    campaign.tipo === 'patrocinador_permanente'
      ? false
      : campaign.permitirCerrar && rule.permitirCerrar;

  if (campaign.estado !== 'Activa') {
    return {
      visible: false,
      canClose,
      isReappearance: false,
      reason: `Campaña en estado ${campaign.estado}`,
      nextEligibleInSec: 0,
      rule,
      impresionesSesion: exposure.impresionesSesion,
    };
  }

  if (!campaign.ubicaciones.includes(options.placementId)) {
    return {
      visible: false,
      canClose,
      isReappearance: false,
      reason: 'No asignada a esta ubicación',
      nextEligibleInSec: 0,
      rule,
      impresionesSesion: exposure.impresionesSesion,
    };
  }

  if (!rule.habilitadoParaPlan) {
    return {
      visible: false,
      canClose,
      isReappearance: false,
      reason: `Oculto para plan ${options.userPlan === 'premium' ? 'Premium' : 'Gratuito'}`,
      nextEligibleInSec: 0,
      rule,
      impresionesSesion: exposure.impresionesSesion,
    };
  }

  // Patrocinador permanente: siempre visible sin botón de cierre en su sección
  if (campaign.tipo === 'patrocinador_permanente') {
    return {
      visible: true,
      canClose: false,
      isReappearance: false,
      reason: 'Patrocinador oficial permanente (sin botón de cierre)',
      nextEligibleInSec: 0,
      rule,
      impresionesSesion: exposure.impresionesSesion,
    };
  }

  // Si ya está visible en este mismo contexto sin haberse cerrado aún, mantener estable sin parpadeo
  const isSameOpenContext =
    exposure.cerradoAt === null && exposure.visibleEnContextoKey === currentContextKey;

  if (isSameOpenContext) {
    return {
      visible: true,
      canClose,
      isReappearance: exposure.tuvoCierrePrevio,
      reason: 'Visible en vista actual',
      nextEligibleInSec: 0,
      rule,
      impresionesSesion: exposure.impresionesSesion,
    };
  }

  // 1. Límite máximo de impresiones por sesión (SIEMPRE se aplica, incluso tras recargar o cambiar sección)
  if (rule.maxImpresionesSesion > 0 && exposure.impresionesSesion >= rule.maxImpresionesSesion) {
    return {
      visible: false,
      canClose,
      isReappearance: false,
      reason: `Límite máximo alcanzado (${exposure.impresionesSesion}/${rule.maxImpresionesSesion} impresiones en sesión)`,
      nextEligibleInSec: 0,
      rule,
      impresionesSesion: exposure.impresionesSesion,
    };
  }

  // 2. Intervalo mínimo entre exposiciones (SIEMPRE se aplica, incluso tras recargar o cambiar sección)
  if (exposure.ultimaExposicionAt > 0 && rule.intervaloMinimoSeg > 0) {
    const elapsedMs = nowMs - exposure.ultimaExposicionAt;
    const minMs = rule.intervaloMinimoSeg * 1000;
    if (elapsedMs < minMs) {
      const remaining = Math.max(1, Math.ceil((minMs - elapsedMs) / 1000));
      return {
        visible: false,
        canClose,
        isReappearance: false,
        reason: `Intervalo mínimo entre exposiciones activo (faltan ${remaining}s)`,
        nextEligibleInSec: remaining,
        rule,
        impresionesSesion: exposure.impresionesSesion,
      };
    }
  }

  // 3. Evaluación tras cierre previo del usuario
  if (exposure.cerradoAt !== null) {
    if (rule.permanecerOcultoSesion) {
      return {
        visible: false,
        canClose,
        isReappearance: false,
        reason: 'Oculto durante toda la sesión tras cierre manual',
        nextEligibleInSec: 0,
        rule,
        impresionesSesion: exposure.impresionesSesion,
      };
    }

    const reloadTriggered =
      rule.reaparecerAlRecargar &&
      exposure.cerradoEnReloadSeq !== null &&
      options.reloadSeq > exposure.cerradoEnReloadSeq;

    const sectionTriggered =
      rule.reaparecerAlCambiarSeccion &&
      exposure.cerradoEnSeccion !== null &&
      options.currentSection !== exposure.cerradoEnSeccion;

    const elapsedCloseMs = nowMs - exposure.cerradoAt;
    const timerMs = Math.max(1, rule.tiempoReaparicionSeg) * 1000;
    const timerTriggered = rule.reaparecerDespuesTiempo && elapsedCloseMs >= timerMs;

    if (!reloadTriggered && !sectionTriggered && !timerTriggered) {
      const remainingTimer = rule.reaparecerDespuesTiempo
        ? Math.max(1, Math.ceil((timerMs - elapsedCloseMs) / 1000))
        : 0;

      const hints: string[] = [];
      if (rule.reaparecerAlRecargar) hints.push('recargar app');
      if (rule.reaparecerAlCambiarSeccion) hints.push('cambiar de sección');
      if (rule.reaparecerDespuesTiempo) hints.push(`esperar ${remainingTimer}s`);

      return {
        visible: false,
        canClose,
        isReappearance: false,
        reason:
          hints.length > 0
            ? `Cerrado por el usuario (${hints.join(' · ')})`
            : 'Cerrado por el usuario (sin reaparición automática)',
        nextEligibleInSec: remainingTimer,
        rule,
        impresionesSesion: exposure.impresionesSesion,
      };
    }

    return {
      visible: true,
      canClose,
      isReappearance: true,
      reason: reloadTriggered
        ? 'Reaparición visible al recargar aplicación'
        : sectionTriggered
          ? 'Reaparición visible al cambiar de sección'
          : 'Reaparición visible tras tiempo configurado',
      nextEligibleInSec: 0,
      rule,
      impresionesSesion: exposure.impresionesSesion,
    };
  }

  return {
    visible: true,
    canClose,
    isReappearance: false,
    reason: 'Disponible para primera exposición',
    nextEligibleInSec: 0,
    rule,
    impresionesSesion: exposure.impresionesSesion,
  };
}

export function recordAdImpression(
  campaignId: string,
  options: {
    scopeKey: string;
    currentSection: string;
    reloadSeq: number;
    userPlan: AdUserPlan;
    isReappearance: boolean;
    nowMs?: number;
  }
): boolean {
  const nowMs = options.nowMs ?? Date.now();
  const contextKey = `${options.reloadSeq}::${options.currentSection}`;
  const exposure = getAdExposureRecord(options.scopeKey, campaignId);

  // If already visible in this exact context and not closed since, do NOT double-count impressions
  if (exposure.cerradoAt === null && exposure.visibleEnContextoKey === contextKey) {
    return false;
  }

  const dedupeKey = `${options.scopeKey}::${campaignId}::${contextKey}::${exposure.impresionesSesion}`;
  if (recordedContextDedupe.has(dedupeKey)) {
    return false;
  }
  recordedContextDedupe.add(dedupeKey);

  updateAdExposureRecord(options.scopeKey, campaignId, (prev) => ({
    ...prev,
    impresionesSesion: prev.impresionesSesion + 1,
    ultimaExposicionAt: nowMs,
    cerradoAt: null,
    cerradoEnReloadSeq: null,
    cerradoEnSeccion: null,
    visibleEnContextoKey: contextKey,
  }));

  const campaigns = loadAdCampaigns();
  const updated = campaigns.map((c) => {
    if (c.id !== campaignId) return c;
    const planStats = c.statsPorPlan[options.userPlan];
    const reappInc = options.isReappearance ? 1 : 0;
    return {
      ...c,
      stats: {
        ...c.stats,
        impresiones: c.stats.impresiones + 1,
        reaparicionesVisibles: c.stats.reaparicionesVisibles + reappInc,
      },
      statsPorPlan: {
        ...c.statsPorPlan,
        [options.userPlan]: {
          ...planStats,
          impresiones: planStats.impresiones + 1,
          reaparicionesVisibles: planStats.reaparicionesVisibles + reappInc,
        },
      },
    };
  });

  saveAdCampaigns(updated);
  return true;
}

export function recordAdClick(campaignId: string, userPlan: AdUserPlan): void {
  const campaigns = loadAdCampaigns();
  const updated = campaigns.map((c) => {
    if (c.id !== campaignId) return c;
    const planStats = c.statsPorPlan[userPlan];
    return {
      ...c,
      stats: {
        ...c.stats,
        clics: c.stats.clics + 1,
      },
      statsPorPlan: {
        ...c.statsPorPlan,
        [userPlan]: {
          ...planStats,
          clics: planStats.clics + 1,
        },
      },
    };
  });
  saveAdCampaigns(updated);
}

export function recordAdDismiss(
  campaignId: string,
  options: {
    scopeKey: string;
    currentSection: string;
    reloadSeq: number;
    userPlan: AdUserPlan;
    nowMs?: number;
  }
): void {
  const nowMs = options.nowMs ?? Date.now();
  // IMPORTANT: Closing a banner NEVER increments clicks; only dismissals.
  updateAdExposureRecord(options.scopeKey, campaignId, (prev) => ({
    ...prev,
    cerradoAt: nowMs,
    cerradoEnReloadSeq: options.reloadSeq,
    cerradoEnSeccion: options.currentSection,
    tuvoCierrePrevio: true,
    visibleEnContextoKey: null,
  }));

  const campaigns = loadAdCampaigns();
  const updated = campaigns.map((c) => {
    if (c.id !== campaignId) return c;
    const planStats = c.statsPorPlan[options.userPlan];
    return {
      ...c,
      stats: {
        ...c.stats,
        cierres: c.stats.cierres + 1,
      },
      statsPorPlan: {
        ...c.statsPorPlan,
        [options.userPlan]: {
          ...planStats,
          cierres: planStats.cierres + 1,
        },
      },
    };
  });
  saveAdCampaigns(updated);
}

export function computeCtrPct(impresiones: number, clics: number): number {
  if (impresiones <= 0) return 0;
  return Number(((clics / impresiones) * 100).toFixed(2));
}

export function computeDismissRatePct(impresiones: number, cierres: number): number {
  if (impresiones <= 0) return 0;
  return Number(((cierres / impresiones) * 100).toFixed(2));
}
