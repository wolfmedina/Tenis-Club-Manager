export type FeatureState = 'GRATUITO' | 'PREMIUM' | 'PROMOCIONAL' | 'MANTENIMIENTO' | 'OCULTO';

export type FeatureCategory = 'Reservas y Clases' | 'Deportivo y Ranking' | 'Academia y Coach' | 'Comunidad y Torneos' | 'Comercio y Perfil';

export interface FeatureDefinition {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string; // Lucide icon name representation
  categoria: FeatureCategory;
  ruta: string;
  estado: FeatureState;
  nivelAcceso: 'Libre' | 'Suscripción Requerida' | 'Promocional' | 'Restringido';
  perfilesAutorizados: ('jugador' | 'instructor' | 'admin' | 'superadmin')[];
  configPredeterminada: Record<string, any>;
  mensajeMantenimiento?: string;
  actualizadoEn: string;
}

export type PromoType =
  | 'Acceso gratuito temporal'
  | 'Multi-módulo'
  | 'Prueba Premium completa'
  | 'Bienvenida'
  | 'Usuarios gratuitos'
  | 'Suscriptores vencidos'
  | 'Individual'
  | 'Patrocinada'
  | 'Por evento'
  | 'Lanzamiento';

export type PromoStatus = 'Activa' | 'Borrador' | 'Pausada' | 'Programada' | 'Archivada';

export interface PromotionCampaign {
  id: string;
  nombre: string;
  descripcion: string;
  funcionalidadesIds: string[];
  perfilesBeneficiarios: ('jugador' | 'instructor' | 'admin')[];
  segmento: 'Todos los gratuitos' | 'Nuevos usuarios' | 'Jugadores Premium' | 'Suscriptores vencidos' | 'Individual' | 'Provincia' | 'Instalación';
  valorSegmento?: string; // e.g. "Panamá", "Club Balboa"
  fechaInicio: string; // ISO or YYYY-MM-DD HH:mm
  fechaFin: string;
  zonaHoraria: string; // "Panamá (UTC-5)"
  mensajeComercial: string;
  imagenUrl?: string;
  patrocinador?: string;
  estado: PromoStatus;
  prioridad: 'Alta' | 'Media' | 'Baja';
  notificacionInterna: boolean;
  campañaPublicitariaId?: string;
  comunicadoId?: string;
  estadisticas: {
    beneficiariosAutorizados: number;
    usuariosUtilizaron: number;
    frecuenciaUso: number;
    promocionesActivasCount: number;
    conversionesPremium: number;
  };
}

export interface AccessAuditLog {
  id: string;
  adminId: string;
  adminNombre: string;
  fecha: string;
  funcionalidadId: string;
  configuracionAnterior: string;
  configuracionNueva: string;
  promocionAsociada?: string;
  motivo: string;
  fechaVigencia: string;
}

const STORAGE_KEYS = {
  FEATURES: 'tcp_funcionalidades_cat_v1',
  PROMOS: 'tcp_funcionalidades_promos_v1',
  AUDIT: 'tcp_funcionalidades_audit_v1',
};

export const INITIAL_FEATURES: FeatureDefinition[] = [
  {
    id: 'reserva_canchas',
    nombre: 'Reserva de canchas',
    descripcion: 'Sistema inteligente de reserva horaria, superficies y pago en sedes oficiales de Panamá.',
    icono: 'Calendar',
    categoria: 'Reservas y Clases',
    ruta: '/reservas',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { anticipacionMaximaDias: 14, duracionMinimaMin: 60 },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'clases_instructores',
    nombre: 'Clases e instructores',
    descripcion: 'Contratación de clases particulares y grupales con instructores certificados ITF Pro.',
    icono: 'GraduationCap',
    categoria: 'Reservas y Clases',
    ruta: '/clases',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { comisionPlataformaPct: 10 },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'mi_club',
    nombre: 'Mi Club (Deportivo)',
    descripcion: 'Directorio de sedes, amenidades, reglamentos oficiales y torneos de la comunidad.',
    icono: 'Trophy',
    categoria: 'Comunidad y Torneos',
    ruta: '/miclub',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { mostrarClima: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'academia_digital',
    nombre: 'Academia Digital',
    descripcion: 'Clases magistrales en video, táctica avanzada, biomecánica y preparación física.',
    icono: 'BookOpen',
    categoria: 'Academia y Coach',
    ruta: '/academia',
    estado: 'PREMIUM',
    nivelAcceso: 'Suscripción Requerida',
    perfilesAutorizados: ['jugador', 'instructor', 'superadmin'],
    configPredeterminada: { videosHD: true, resolucionMax: '1080p' },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'ranking',
    nombre: 'Ranking oficial',
    descripcion: 'Clasificación ELO en categorías Junior, Amateur y Profesional en tiempo real.',
    icono: 'Award',
    categoria: 'Deportivo y Ranking',
    ruta: '/ranking',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { formulaEloK: 32 },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'tennis_coach',
    nombre: 'Tennis Coach AI',
    descripcion: 'Asistente experto de análisis de partidos y recomendaciones de juego personalizadas.',
    icono: 'Sparkles',
    categoria: 'Academia y Coach',
    ruta: '/coach',
    estado: 'PREMIUM',
    nivelAcceso: 'Suscripción Requerida',
    perfilesAutorizados: ['jugador', 'superadmin'],
    configPredeterminada: { consultasIlimitadas: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'actualidad_pro',
    nombre: 'Actualidad Pro',
    descripcion: 'Noticias, crónicas de torneos internacionales y boletines oficiales del tenis panameño.',
    icono: 'Globe',
    categoria: 'Comunidad y Torneos',
    ruta: '/actualidad',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { fuenteRss: 'fpt_oficial' },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'marketplace',
    nombre: 'Marketplace',
    descripcion: 'Compra y venta segura de raquetas, pelotas, cordajes y accesorios entre miembros.',
    icono: 'Wallet',
    categoria: 'Comercio y Perfil',
    ruta: '/marketplace',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { comisionVentaPct: 5 },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'marcador',
    nombre: 'Marcador en vivo',
    descripcion: 'Herramienta de arbitraje digital en cancha con conteo de sets, games y tie-breaks.',
    icono: 'Clock',
    categoria: 'Deportivo y Ranking',
    ruta: '/marcador',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { sonidoTieBreak: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'estadisticas_deportivas',
    nombre: 'Estadísticas deportivas',
    descripcion: 'Métricas avanzadas de efectividad de primer servicio, winners, errores no forzados y heatmaps.',
    icono: 'TrendingUp',
    categoria: 'Deportivo y Ranking',
    ruta: '/estadisticas',
    estado: 'PREMIUM',
    nivelAcceso: 'Suscripción Requerida',
    perfilesAutorizados: ['jugador', 'instructor', 'superadmin'],
    configPredeterminada: { graficosAvanzados: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'historial_deportivo',
    nombre: 'Historial deportivo',
    descripcion: 'Registro cronológico de todos los partidos disputados, resultados y evolución de nivel.',
    icono: 'FileText',
    categoria: 'Deportivo y Ranking',
    ruta: '/historial',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { exportarPdf: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'objetivos_logros',
    nombre: 'Objetivos y logros',
    descripcion: 'Sistema de insignias, medallas y retos de entrenamiento personal con recompensas.',
    icono: 'Award',
    categoria: 'Deportivo y Ranking',
    ruta: '/objetivos',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'superadmin'],
    configPredeterminada: { notificarLogros: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'equipamiento_personal',
    nombre: 'Equipamiento personal',
    descripcion: 'Inventario de raquetas, tensión de cordaje, zapatillas y accesorios del jugador.',
    icono: 'Sliders',
    categoria: 'Comercio y Perfil',
    ruta: '/equipamiento',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'superadmin'],
    configPredeterminada: { alertaCambioCordajeHoras: 30 },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'comunidad',
    nombre: 'Comunidad',
    descripcion: 'Muro social de entrenamientos, avisos de partidos amistosos y grupos de juego.',
    icono: 'Users',
    categoria: 'Comunidad y Torneos',
    ruta: '/comunidad',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { moderacionActiva: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'torneos',
    nombre: 'Torneos oficiales',
    descripcion: 'Inscripción a torneos federados, cuadros de eliminación directa y llaves.',
    icono: 'Trophy',
    categoria: 'Comunidad y Torneos',
    ruta: '/torneos',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { inscripcionOnline: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'ligas',
    nombre: 'Ligas de club',
    descripcion: 'Competencias de liga por temporada con tabla de posiciones y ascensos/descensos.',
    icono: 'Layers',
    categoria: 'Comunidad y Torneos',
    ruta: '/ligas',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { jornadaAutomatica: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'interclubes',
    nombre: 'Interclubes',
    descripcion: 'Enfrentamientos oficiales entre equipos de diferentes clubes de Panamá.',
    icono: 'Shield',
    categoria: 'Comunidad y Torneos',
    ruta: '/interclubes',
    estado: 'PREMIUM',
    nivelAcceso: 'Suscripción Requerida',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { capitanesAutorizados: true },
    actualizadoEn: '2026-12-01 08:00',
  },
  {
    id: 'pro_shop',
    nombre: 'Pro Shop oficial',
    descripcion: 'Tienda oficial de productos Wilson, Babolat y Head con entrega en sedes.',
    icono: 'DollarSign',
    categoria: 'Comercio y Perfil',
    ruta: '/proshop',
    estado: 'GRATUITO',
    nivelAcceso: 'Libre',
    perfilesAutorizados: ['jugador', 'instructor', 'admin', 'superadmin'],
    configPredeterminada: { descuentoPremiumPct: 15 },
    actualizadoEn: '2026-12-01 08:00',
  },
];

export const INITIAL_PROMOS: PromotionCampaign[] = [
  {
    id: 'promo_dic_academia',
    nombre: 'Patrocinio Banco General - Diciembre Pro',
    descripcion: 'Acceso gratuito temporal a Academia Digital y Estadísticas Deportivas patrocinado por Banco General.',
    funcionalidadesIds: ['academia_digital', 'estadisticas_deportivas'],
    perfilesBeneficiarios: ['jugador'],
    segmento: 'Todos los gratuitos',
    fechaInicio: '2026-12-01 00:00',
    fechaFin: '2026-12-31 23:59',
    zonaHoraria: 'Panamá (UTC-5)',
    mensajeComercial: 'Disfruta gratis todo diciembre gracias a Banco General.',
    patrocinador: 'Banco General',
    estado: 'Activa',
    prioridad: 'Alta',
    notificacionInterna: true,
    estadisticas: {
      beneficiariosAutorizados: 1420,
      usuariosUtilizaron: 890,
      frecuenciaUso: 4.2,
      promocionesActivasCount: 2,
      conversionesPremium: 64,
    },
  },
  {
    id: 'promo_welcome_coach',
    nombre: 'Prueba Bienvenida Tennis Coach AI',
    descripcion: '14 días de acceso gratuito al asistente inteligente para nuevos registros.',
    funcionalidadesIds: ['tennis_coach'],
    perfilesBeneficiarios: ['jugador'],
    segmento: 'Nuevos usuarios',
    fechaInicio: '2026-12-01 00:00',
    fechaFin: '2027-01-01 00:00',
    zonaHoraria: 'Panamá (UTC-5)',
    mensajeComercial: 'Prueba Tennis Coach AI sin costo en tus primeros 14 días.',
    estado: 'Activa',
    prioridad: 'Media',
    notificacionInterna: false,
    estadisticas: {
      beneficiariosAutorizados: 310,
      usuariosUtilizaron: 245,
      frecuenciaUso: 6.8,
      promocionesActivasCount: 1,
      conversionesPremium: 28,
    },
  },
];

export const INITIAL_AUDIT_LOGS: AccessAuditLog[] = [
  {
    id: 'audit_01',
    adminId: 'super_admin_1',
    adminNombre: 'Carlos Super Manager',
    fecha: '2026-12-01 10:15',
    funcionalidadId: 'academia_digital',
    configuracionAnterior: 'Estado: PREMIUM, Acceso: Suscripción Requerida',
    configuracionNueva: 'Estado: PROMOCIONAL, Acceso: Promocional (Banco General)',
    promocionAsociada: 'Patrocinio Banco General - Diciembre Pro',
    motivo: 'Lanzamiento de campaña navideña patrocinada',
    fechaVigencia: '2026-12-31 23:59',
  },
  {
    id: 'audit_02',
    adminId: 'super_admin_1',
    adminNombre: 'Carlos Super Manager',
    fecha: '2026-12-01 11:30',
    funcionalidadId: 'interclubes',
    configuracionAnterior: 'Estado: PREMIUM',
    configuracionNueva: 'Estado: PREMIUM (Sin cambios de estado, verificación de roles)',
    motivo: 'Auditoría de seguridad y separación de perfiles administrativos',
    fechaVigencia: 'Indefinida',
  },
];

export const loadFeaturesCatalog = (): FeatureDefinition[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FEATURES);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_FEATURES;
};

export const saveFeaturesCatalog = (features: FeatureDefinition[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.FEATURES, JSON.stringify(features));
  } catch (e) {
    console.error(e);
  }
};

export const loadPromotionCampaigns = (): PromotionCampaign[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROMOS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_PROMOS;
};

export const savePromotionCampaigns = (promos: PromotionCampaign[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PROMOS, JSON.stringify(promos));
  } catch (e) {
    console.error(e);
  }
};

export const loadAuditLogs = (): AccessAuditLog[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUDIT);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_AUDIT_LOGS;
};

export const saveAuditLogs = (logs: AccessAuditLog[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(logs));
  } catch (e) {
    console.error(e);
  }
};

export interface AccessSimulationResult {
  authorized: boolean;
  reason: string;
  planOriginal: string;
  promocionAplicable?: string;
  fechaVigencia?: string;
  requiresPremiumPopup: boolean;
  isMaintenance: boolean;
  maintenanceMessage?: string;
}

export const simulateUserAccess = (
  userRole: 'jugador' | 'instructor' | 'admin' | 'superadmin',
  userPlan: 'Gratuito' | 'Premium' | 'Instructor Pro' | 'Admin Sede',
  featureId: string,
  simulatedDateStr?: string
): AccessSimulationResult => {
  const features = loadFeaturesCatalog();
  const promos = loadPromotionCampaigns();
  const feature = features.find((f) => f.id === featureId);

  if (!feature) {
    return {
      authorized: false,
      reason: 'Funcionalidad no encontrada en el catálogo.',
      planOriginal: userPlan,
      requiresPremiumPopup: false,
      isMaintenance: false,
    };
  }

  // 1. Check if hidden
  if (feature.estado === 'OCULTO') {
    return {
      authorized: false,
      reason: 'La funcionalidad se encuentra oculta y no está disponible en la navegación.',
      planOriginal: userPlan,
      requiresPremiumPopup: false,
      isMaintenance: false,
    };
  }

  // 2. Check if maintenance
  if (feature.estado === 'MANTENIMIENTO') {
    return {
      authorized: false,
      reason: feature.mensajeMantenimiento || 'Módulo temporalmente en mantenimiento técnico.',
      planOriginal: userPlan,
      requiresPremiumPopup: false,
      isMaintenance: true,
      maintenanceMessage: feature.mensajeMantenimiento || 'Módulo temporalmente en mantenimiento técnico.',
    };
  }

  // 3. Admin / Superadmin roles have authority unless restricted
  if (userRole === 'admin' || userRole === 'superadmin') {
    return {
      authorized: true,
      reason: 'Acceso administrativo autorizado por rol de sistema.',
      planOriginal: userPlan,
      requiresPremiumPopup: false,
      isMaintenance: false,
    };
  }

  // 4. Check if feature is GRATUITO
  if (feature.estado === 'GRATUITO') {
    return {
      authorized: true,
      reason: 'Funcionalidad gratuita disponible para todos los usuarios autorizados.',
      planOriginal: userPlan,
      requiresPremiumPopup: false,
      isMaintenance: false,
    };
  }

  // 5. Check if user already has Premium subscription
  if (userPlan === 'Premium' || userPlan === 'Instructor Pro' || userPlan === 'Admin Sede') {
    return {
      authorized: true,
      reason: 'Acceso autorizado por suscripción Premium activa.',
      planOriginal: userPlan,
      requiresPremiumPopup: false,
      isMaintenance: false,
    };
  }

  // 6. Check if there is an active promotional campaign unlocking this feature
  const activePromo = promos.find(
    (p) => p.estado === 'Activa' && p.funcionalidadesIds.includes(featureId)
  );

  if (activePromo) {
    return {
      authorized: true,
      reason: `Acceso promocional temporal autorizado gracias a: ${activePromo.nombre}.`,
      planOriginal: userPlan,
      promocionAplicable: activePromo.nombre,
      fechaVigencia: activePromo.fechaFin,
      requiresPremiumPopup: false,
      isMaintenance: false,
    };
  }

  // 7. If feature is PREMIUM and user is free without promo
  if (feature.estado === 'PREMIUM' || feature.estado === 'PROMOCIONAL') {
    return {
      authorized: false,
      reason: 'Esta funcionalidad requiere una suscripción Premium activa. El módulo permanece visible para consulta.',
      planOriginal: userPlan,
      requiresPremiumPopup: true,
      isMaintenance: false,
    };
  }

  return {
    authorized: false,
    reason: 'Acceso restringido según la matriz de permisos.',
    planOriginal: userPlan,
    requiresPremiumPopup: true,
    isMaintenance: false,
  };
};
