export type AdCampaignType = 'banner_comercial' | 'patrocinador_permanente';
export type AdCampaignStatus = 'Activa' | 'Borrador' | 'Pausada' | 'Programada' | 'Archivada';
export type AdUserPlan = 'gratuito' | 'premium';

export type AdEtiqueta =
  | 'Patrocinador oficial'
  | 'Aliado deportivo'
  | 'Marca destacada'
  | 'Promoción especial'
  | 'Publicidad'
  | 'Comercio afiliado';

export const AD_ETIQUETAS: AdEtiqueta[] = [
  'Patrocinador oficial',
  'Aliado deportivo',
  'Marca destacada',
  'Promoción especial',
  'Publicidad',
  'Comercio afiliado',
];

export const AD_CATEGORIAS_COMERCIALES: string[] = [
  'Equipamiento y Raquetas',
  'Indumentaria Deportiva',
  'Academia y Coaching',
  'Salud, Nutrición e Hidratación',
  'Banca y Seguros',
  'Torneos y Eventos',
  'Hospitalidad y Clubes',
];

export type AdTargetAudience =
  | 'Todos los usuarios'
  | 'Jugadores'
  | 'Jugadores gratuitos'
  | 'Jugadores Premium'
  | 'Instructores'
  | 'Administradores de sede';

export const AD_TARGET_AUDIENCES: AdTargetAudience[] = [
  'Todos los usuarios',
  'Jugadores',
  'Jugadores gratuitos',
  'Jugadores Premium',
  'Instructores',
  'Administradores de sede',
];

export type AdPlacementId =
  | 'app_inicio'
  | 'app_canchas'
  | 'app_clases'
  | 'app_miclub'
  | 'app_academia'
  | 'app_ranking'
  | 'app_marketplace'
  | 'app_torneos'
  | 'app_reservas'
  | 'manager_dashboard'
  | 'manager_calendario'
  | 'manager_comunidad'
  | 'manager_instructor';

export interface AdPlacementDef {
  id: AdPlacementId;
  label: string;
  shortLabel: string;
  entorno: 'App Full' | 'Manager';
  descripcion: string;
}

export const AD_PLACEMENTS: AdPlacementDef[] = [
  {
    id: 'app_inicio',
    label: 'App Full · Inicio',
    shortLabel: 'Inicio',
    entorno: 'App Full',
    descripcion: 'Pantalla principal del jugador con resumen de partidos y clima',
  },
  {
    id: 'app_canchas',
    label: 'App Full · Canchas',
    shortLabel: 'Canchas',
    entorno: 'App Full',
    descripcion: 'Explorador de sedes, superficies y disponibilidad horaria',
  },
  {
    id: 'app_clases',
    label: 'App Full · Clases',
    shortLabel: 'Clases',
    entorno: 'App Full',
    descripcion: 'Directorio de entrenadores y sesiones individuales/grupales',
  },
  {
    id: 'app_miclub',
    label: 'App Full · Mi Club',
    shortLabel: 'Mi Club',
    entorno: 'App Full',
    descripcion: 'Expediente deportivo, rivales, dobles e historial de partidos',
  },
  {
    id: 'app_academia',
    label: 'App Full · Academia',
    shortLabel: 'Academia',
    entorno: 'App Full',
    descripcion: 'Programas de formación, clínicas y análisis técnico',
  },
  {
    id: 'app_ranking',
    label: 'App Full · Ranking',
    shortLabel: 'Ranking',
    entorno: 'App Full',
    descripcion: 'Tabla oficial Elo Junior, Amateur y Profesional',
  },
  {
    id: 'app_marketplace',
    label: 'App Full · Marketplace',
    shortLabel: 'Marketplace',
    entorno: 'App Full',
    descripcion: 'Pro Shop, raquetas, cuerdas y accesorios afiliados',
  },
  {
    id: 'app_torneos',
    label: 'App Full · Torneos',
    shortLabel: 'Torneos',
    entorno: 'App Full',
    descripcion: 'Cuadros competitivos, inscripciones y torneos juveniles',
  },
  {
    id: 'app_reservas',
    label: 'App Full · Reservas',
    shortLabel: 'Reservas',
    entorno: 'App Full',
    descripcion: 'Confirmación y gestión de reservas activas del jugador',
  },
  {
    id: 'manager_dashboard',
    label: 'Manager · Dashboard de Sede',
    shortLabel: 'Dashboard Sede',
    entorno: 'Manager',
    descripcion: 'Panel operativo de administración de instalaciones',
  },
  {
    id: 'manager_calendario',
    label: 'Manager · Calendario',
    shortLabel: 'Calendario',
    entorno: 'Manager',
    descripcion: 'Agenda de reservas y bloques de canchas en sede',
  },
  {
    id: 'manager_comunidad',
    label: 'Manager · Comunidad y Rankings',
    shortLabel: 'Comunidad',
    entorno: 'Manager',
    descripcion: 'Módulo de partidos abiertos, resultados y ranking en Manager',
  },
  {
    id: 'manager_instructor',
    label: 'Manager · Portal del Instructor',
    shortLabel: 'Portal Coach',
    entorno: 'Manager',
    descripcion: 'Espacio de beneficios y alianzas dentro del portal del entrenador',
  },
];

export interface AdPhotoCrop {
  aspecto: '16:9' | '4:3' | '1:1';
  posX: number; // 0-100
  posY: number; // 0-100
  zoom: number; // 1.0 - 2.2
  ubicacionFoto: 'derecha' | 'izquierda' | 'fondo_completo';
}

export interface AdVisualStyle {
  paletaId: string;
  colorPrincipal: string;
  colorSecundario: string;
  colorBoton: string;
  colorBorde: string;
  intensidadDegradado: number; // 45 - 95
}

export interface AdColorPalettePreset {
  id: string;
  nombre: string;
  colorPrincipal: string;
  colorSecundario: string;
  colorBoton: string;
  colorBorde: string;
  intensidadDegradado: number;
}

export const AD_COLOR_PALETTES: AdColorPalettePreset[] = [
  {
    id: 'navy_lime',
    nombre: 'Azul oscuro y verde lima',
    colorPrincipal: '#16223B',
    colorSecundario: '#273758',
    colorBoton: '#ACD638',
    colorBorde: '#354A73',
    intensidadDegradado: 84,
  },
  {
    id: 'black_gold',
    nombre: 'Negro y dorado',
    colorPrincipal: '#111827',
    colorSecundario: '#1F2937',
    colorBoton: '#D4AF37',
    colorBorde: '#4B5563',
    intensidadDegradado: 86,
  },
  {
    id: 'navy_turquoise',
    nombre: 'Azul oscuro y turquesa',
    colorPrincipal: '#0F2942',
    colorSecundario: '#164E63',
    colorBoton: '#2DD4BF',
    colorBorde: '#1E607A',
    intensidadDegradado: 82,
  },
  {
    id: 'deep_electric',
    nombre: 'Azul profundo y azul eléctrico',
    colorPrincipal: '#0B1D3A',
    colorSecundario: '#172554',
    colorBoton: '#38BDF8',
    colorBorde: '#1E40AF',
    intensidadDegradado: 84,
  },
  {
    id: 'midnight_violet',
    nombre: 'Azul medianoche y violeta',
    colorPrincipal: '#16162E',
    colorSecundario: '#2E1065',
    colorBoton: '#A78BFA',
    colorBorde: '#4C1D95',
    intensidadDegradado: 85,
  },
  {
    id: 'natural_sand',
    nombre: 'Tonos naturales y arena',
    colorPrincipal: '#2C241E',
    colorSecundario: '#44372D',
    colorBoton: '#D6B48C',
    colorBorde: '#786352',
    intensidadDegradado: 84,
  },
];

export const DEFAULT_AD_STYLE: AdVisualStyle = {
  paletaId: 'navy_lime',
  colorPrincipal: '#16223B',
  colorSecundario: '#273758',
  colorBoton: '#ACD638',
  colorBorde: '#354A73',
  intensidadDegradado: 84,
};

export const DEFAULT_PHOTO_CROP: AdPhotoCrop = {
  aspecto: '16:9',
  posX: 50,
  posY: 45,
  zoom: 1,
  ubicacionFoto: 'derecha',
};

export interface AdCampaignStats {
  impresiones: number;
  clics: number;
  cierres: number;
  reaparicionesVisibles: number;
}

export interface AdCampaign {
  id: string;
  nombre: string;
  anunciante: string;
  logoUrl?: string;
  categoriaComercial: string;
  etiquetaPublicitaria: AdEtiqueta;
  tipo: AdCampaignType;
  estado: AdCampaignStatus;
  titulo: string;
  descripcion: string;
  ctaTexto: string;
  enlaceUrl: string;
  imagenUrl?: string;
  fondoImagenUrl?: string;
  encuadreFoto: AdPhotoCrop;
  estiloVisual: AdVisualStyle;
  ubicaciones: AdPlacementId[];
  perfilesDestinatarios: AdTargetAudience[];
  fechaInicio: string;
  fechaFin?: string;
  prioridad: 'Alta' | 'Media' | 'Baja';
  rotacion: 'Secuencial' | 'Equitativa' | 'Por prioridad';
  permitirCerrar: boolean; // Always true for banner_comercial; false for permanent small sponsor logos
  stats: AdCampaignStats;
  actualizadaEn: string;
}

export interface AdMediaLibraryItem {
  id: string;
  nombre: string;
  url: string;
  origen: 'biblioteca' | 'subida';
  dimensiones?: string;
  tamanoKb?: number;
}

export const BUILTIN_AD_MEDIA_LIBRARY: AdMediaLibraryItem[] = [
  {
    id: 'lib_priv_01',
    nombre: 'Cancha nocturna iluminada',
    url: '/assets/photos/privadas/privada_01.webp',
    origen: 'biblioteca',
    dimensiones: 'Optimizada WebP',
  },
  {
    id: 'lib_priv_02',
    nombre: 'Pista azul entrenamiento Pro',
    url: '/assets/photos/privadas/privada_02.webp',
    origen: 'biblioteca',
    dimensiones: 'Optimizada WebP',
  },
  {
    id: 'lib_priv_03',
    nombre: 'Cancha dura torneo nocturno',
    url: '/assets/photos/privadas/privada_03.webp',
    origen: 'biblioteca',
    dimensiones: 'Optimizada WebP',
  },
  {
    id: 'lib_priv_04',
    nombre: 'Complejo deportivo palmeras',
    url: '/assets/photos/privadas/privada_04.webp',
    origen: 'biblioteca',
    dimensiones: 'Optimizada WebP',
  },
  {
    id: 'lib_pub_01',
    nombre: 'Canchas abiertas al aire libre',
    url: '/assets/photos/publicas/publica_01.webp',
    origen: 'biblioteca',
    dimensiones: 'Optimizada WebP',
  },
  {
    id: 'lib_fondo_01',
    nombre: 'Líneas de pista deportiva (fondo)',
    url: '/assets/photos/fondos/fondo_03.webp',
    origen: 'biblioteca',
    dimensiones: 'Optimizada WebP',
  },
  {
    id: 'lib_bienvenida',
    nombre: 'Horizonte club de tenis (fondo)',
    url: '/assets/photos/fondos/bienvenida.webp',
    origen: 'biblioteca',
    dimensiones: 'Optimizada WebP',
  },
];

export const AD_LIMITS = {
  anunciante: 35,
  titulo: 40,
  descripcion: 100,
  ctaTexto: 20,
} as const;

const STORAGE_CAMPAIGNS_KEY = 'tcp_publicidad_v2_campaigns';
const LEGACY_CAMPAIGNS_KEY = 'tcp_publicidad_v1_campaigns';
const LEGACY_EXPOSURES_KEY = 'tcp_publicidad_v1_exposures';
const STORAGE_MEDIA_KEY = 'tcp_publicidad_v2_media_library';
export const PUBLICIDAD_EVENT = 'tcp_publicidad_updated';

function emitPublicidadChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PUBLICIDAD_EVENT));
  }
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '#';
}

// ==================== WCAG CONTRAST & LEGIBILITY HELPERS ====================

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = (hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.1;
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function darkenHex(hex: string, factor: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return '#16223B';
  return rgbToHex(rgb.r * factor, rgb.g * factor, rgb.b * factor);
}

export interface ResolvedContrastStyle {
  safePrincipal: string;
  safeSecundario: string;
  safeBoton: string;
  safeBorde: string;
  textPrimary: string;
  textSecondary: string;
  kickerText: string;
  buttonText: string;
  surfaceAdjusted: boolean;
  contrastSurfaceRatio: number;
  contrastButtonRatio: number;
}

/**
 * Guarantees WCAG AA readability on the official dark artistic banner template.
 * If an admin selects an excessively bright background color, automatically darkens
 * the rendered surface so white typography and dark gradient blending stay crisp.
 */
export function resolveAccessibleBannerColors(style: AdVisualStyle): ResolvedContrastStyle {
  let safePrincipal = hexToRgb(style.colorPrincipal) ? style.colorPrincipal : DEFAULT_AD_STYLE.colorPrincipal;
  let safeSecundario = hexToRgb(style.colorSecundario) ? style.colorSecundario : DEFAULT_AD_STYLE.colorSecundario;
  const safeBoton = hexToRgb(style.colorBoton) ? style.colorBoton : DEFAULT_AD_STYLE.colorBoton;
  const safeBorde = hexToRgb(style.colorBorde) ? style.colorBorde : DEFAULT_AD_STYLE.colorBorde;

  let surfaceAdjusted = false;
  if (getContrastRatio(safePrincipal, '#FFFFFF') < 5.5) {
    safePrincipal = darkenHex(safePrincipal, 0.32);
    surfaceAdjusted = true;
  }
  if (getContrastRatio(safeSecundario, '#FFFFFF') < 4.5) {
    safeSecundario = darkenHex(safeSecundario, 0.38);
    surfaceAdjusted = true;
  }

  const contrastDarkInk = getContrastRatio(safeBoton, '#121C30');
  const contrastWhiteInk = getContrastRatio(safeBoton, '#FFFFFF');
  const buttonText = contrastDarkInk >= contrastWhiteInk ? '#121C30' : '#FFFFFF';
  const contrastButtonRatio = Math.max(contrastDarkInk, contrastWhiteInk);

  const kickerCandidate = safeBoton;
  const kickerRatio = getContrastRatio(safePrincipal, kickerCandidate);
  const kickerText = kickerRatio >= 3.2 ? kickerCandidate : '#ACD638';

  return {
    safePrincipal,
    safeSecundario,
    safeBoton,
    safeBorde,
    textPrimary: '#FFFFFF',
    textSecondary: '#CBD5E1',
    kickerText,
    buttonText,
    surfaceAdjusted,
    contrastSurfaceRatio: getContrastRatio(safePrincipal, '#FFFFFF'),
    contrastButtonRatio,
  };
}

// ==================== CLIENT-SIDE IMAGE OPTIMIZATION & CROPPING ====================

export async function optimizeAdImageFile(
  file: File,
  options: {
    maxWidth: number;
    maxHeight: number;
    aspecto?: '16:9' | '4:3' | '1:1';
    posX?: number;
    posY?: number;
    zoom?: number;
    quality?: number;
  }
): Promise<{ dataUrl: string; width: number; height: number; sizeKb: number }> {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    throw new Error('Formato no compatible. Utiliza únicamente JPG, PNG o WEBP.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      el.src = objectUrl;
    });

    const dataUrl = renderCroppedCanvasDataUrl(img, options);
    const approxBytes = Math.round((dataUrl.length * 3) / 4);
    return {
      dataUrl,
      width: options.maxWidth,
      height: options.maxHeight,
      sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function cropExistingImageUrl(
  imageUrl: string,
  options: {
    maxWidth: number;
    maxHeight: number;
    aspecto: '16:9' | '4:3' | '1:1';
    posX: number;
    posY: number;
    zoom: number;
  }
): Promise<{ dataUrl: string; sizeKb: number }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('No se pudo procesar el recorte de la imagen.'));
    el.src = imageUrl;
  });

  const dataUrl = renderCroppedCanvasDataUrl(img, options);
  const approxBytes = Math.round((dataUrl.length * 3) / 4);
  return {
    dataUrl,
    sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
  };
}

function renderCroppedCanvasDataUrl(
  img: HTMLImageElement,
  options: {
    maxWidth: number;
    maxHeight: number;
    aspecto?: '16:9' | '4:3' | '1:1';
    posX?: number;
    posY?: number;
    zoom?: number;
    quality?: number;
  }
): string {
  const targetRatio =
    options.aspecto === '1:1'
      ? 1
      : options.aspecto === '4:3'
        ? 4 / 3
        : options.aspecto === '16:9'
          ? 16 / 9
          : img.naturalWidth / Math.max(1, img.naturalHeight);

  let outW = Math.min(options.maxWidth, img.naturalWidth || options.maxWidth);
  let outH = Math.round(outW / targetRatio);
  if (outH > options.maxHeight) {
    outH = options.maxHeight;
    outW = Math.round(outH * targetRatio);
  }
  outW = Math.max(64, outW);
  outH = Math.max(64, outH);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Contexto gráfico no disponible en este navegador.');
  }

  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  const srcRatio = srcW / Math.max(1, srcH);

  let baseCropW = srcW;
  let baseCropH = srcH;
  if (srcRatio > targetRatio) {
    baseCropW = srcH * targetRatio;
  } else {
    baseCropH = srcW / targetRatio;
  }

  const zoom = Math.max(1, Math.min(2.2, options.zoom ?? 1));
  const cropW = baseCropW / zoom;
  const cropH = baseCropH / zoom;
  const posX = Math.max(0, Math.min(100, options.posX ?? 50)) / 100;
  const posY = Math.max(0, Math.min(100, options.posY ?? 50)) / 100;

  const sx = Math.max(0, Math.min(srcW - cropW, (srcW - cropW) * posX));
  const sy = Math.max(0, Math.min(srcH - cropH, (srcH - cropH) * posY));

  ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, outW, outH);

  const quality = options.quality ?? 0.82;
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) {
    return webp;
  }
  return canvas.toDataURL('image/jpeg', quality);
}

// ==================== INITIAL SEED CAMPAIGNS ====================

function paletteToStyle(pal: AdColorPalettePreset): AdVisualStyle {
  return {
    paletaId: pal.id,
    colorPrincipal: pal.colorPrincipal,
    colorSecundario: pal.colorSecundario,
    colorBoton: pal.colorBoton,
    colorBorde: pal.colorBorde,
    intensidadDegradado: pal.intensidadDegradado,
  };
}

const INITIAL_CAMPAIGNS: AdCampaign[] = [
  {
    id: 'ad_camp_proshop_raquetas',
    nombre: 'Pro Shop · Encordado & Raquetas Tour',
    anunciante: 'Pro Shop Tenis Club Panamá',
    categoriaComercial: 'Equipamiento y Raquetas',
    etiquetaPublicitaria: 'Comercio afiliado',
    tipo: 'banner_comercial',
    estado: 'Activa',
    titulo: '15% de descuento en encordado Pro',
    descripcion: 'Servicio express en Costa del Este y Punta Pacífica con cuerdas multifilamento y poliéster.',
    ctaTexto: 'Ver beneficio',
    enlaceUrl: 'https://manager.tenisclub.net/pro-shop/encordado',
    imagenUrl: '/assets/photos/privadas/privada_02.webp',
    fondoImagenUrl: '/assets/photos/fondos/fondo_03.webp',
    encuadreFoto: { aspecto: '16:9', posX: 50, posY: 45, zoom: 1.05, ubicacionFoto: 'derecha' },
    estiloVisual: paletteToStyle(AD_COLOR_PALETTES[0]),
    ubicaciones: ['app_inicio', 'app_canchas', 'app_marketplace', 'manager_dashboard', 'manager_calendario'],
    perfilesDestinatarios: ['Todos los usuarios'],
    fechaInicio: '2026-11-01',
    fechaFin: '2026-12-31',
    prioridad: 'Alta',
    rotacion: 'Por prioridad',
    permitirCerrar: true,
    stats: { impresiones: 1420, clics: 68, cierres: 194, reaparicionesVisibles: 148 },
    actualizadaEn: '2026-12-06',
  },
  {
    id: 'ad_camp_clases_clinica',
    nombre: 'Clínica Biomecánica de Saque',
    anunciante: 'Academia Tenis Club Panamá',
    categoriaComercial: 'Academia y Coaching',
    etiquetaPublicitaria: 'Aliado deportivo',
    tipo: 'banner_comercial',
    estado: 'Activa',
    titulo: 'Evaluación técnica de servicio con radar',
    descripcion: 'Reserva una sesión diagnóstica individual de 60 min con entrenadores certificados ITF.',
    ctaTexto: 'Explorar clínica',
    enlaceUrl: 'https://manager.tenisclub.net/academia/clinica-saque',
    imagenUrl: '/assets/photos/privadas/privada_03.webp',
    encuadreFoto: { aspecto: '16:9', posX: 48, posY: 50, zoom: 1.0, ubicacionFoto: 'derecha' },
    estiloVisual: paletteToStyle(AD_COLOR_PALETTES[3]),
    ubicaciones: ['app_clases', 'app_academia', 'app_miclub', 'manager_comunidad', 'manager_instructor'],
    perfilesDestinatarios: ['Jugadores', 'Instructores'],
    fechaInicio: '2026-11-15',
    fechaFin: '2026-12-31',
    prioridad: 'Alta',
    rotacion: 'Equitativa',
    permitirCerrar: true,
    stats: { impresiones: 890, clics: 44, cierres: 112, reaparicionesVisibles: 76 },
    actualizadaEn: '2026-12-06',
  },
  {
    id: 'ad_camp_alta_friccion',
    nombre: 'Seguro Deportivo Anual Istmo',
    anunciante: 'Aseguradora Istmo Demo',
    categoriaComercial: 'Banca y Seguros',
    etiquetaPublicitaria: 'Promoción especial',
    tipo: 'banner_comercial',
    estado: 'Activa',
    titulo: 'Protege tus partidos contra lesiones',
    descripcion: 'Cobertura mensual inmediata en todas las sedes afiliadas y torneos oficiales de Panamá.',
    ctaTexto: 'Cotizar plan',
    enlaceUrl: 'https://manager.tenisclub.net/alianzas/seguro-deportivo',
    imagenUrl: '/assets/photos/publicas/publica_01.webp',
    encuadreFoto: { aspecto: '16:9', posX: 55, posY: 45, zoom: 1.1, ubicacionFoto: 'derecha' },
    estiloVisual: paletteToStyle(AD_COLOR_PALETTES[1]),
    ubicaciones: ['app_reservas', 'app_torneos'],
    perfilesDestinatarios: ['Jugadores'],
    fechaInicio: '2026-11-20',
    fechaFin: '2026-12-31',
    prioridad: 'Media',
    rotacion: 'Secuencial',
    permitirCerrar: true,
    stats: { impresiones: 640, clics: 11, cierres: 218, reaparicionesVisibles: 96 },
    actualizadaEn: '2026-12-06',
  },
  {
    id: 'ad_camp_tour_2027',
    nombre: 'Copa Apertura Panamá 2027 (Programada)',
    anunciante: 'Circuito Nacional de Tenis',
    categoriaComercial: 'Torneos y Eventos',
    etiquetaPublicitaria: 'Marca destacada',
    tipo: 'banner_comercial',
    estado: 'Programada',
    titulo: 'Inscripciones tempranas Copa Apertura',
    descripcion: 'Categorías Amateur, Dobles y Junior con puntos oficiales para el ranking nacional.',
    ctaTexto: 'Ver calendario',
    enlaceUrl: 'https://manager.tenisclub.net/torneos/apertura-2027',
    imagenUrl: '/assets/photos/privadas/privada_04.webp',
    encuadreFoto: { aspecto: '16:9', posX: 50, posY: 50, zoom: 1.0, ubicacionFoto: 'derecha' },
    estiloVisual: paletteToStyle(AD_COLOR_PALETTES[2]),
    ubicaciones: ['app_torneos', 'app_ranking'],
    perfilesDestinatarios: ['Todos los usuarios'],
    fechaInicio: '2027-01-05',
    fechaFin: '2027-02-15',
    prioridad: 'Alta',
    rotacion: 'Por prioridad',
    permitirCerrar: true,
    stats: { impresiones: 0, clics: 0, cierres: 0, reaparicionesVisibles: 0 },
    actualizadaEn: '2026-12-06',
  },
  {
    id: 'pat_1',
    nombre: 'Patrocinio Ranking Amateur · Banco Istmo',
    anunciante: 'Banco Istmo Demo',
    categoriaComercial: 'Banca y Seguros',
    etiquetaPublicitaria: 'Patrocinador oficial',
    tipo: 'patrocinador_permanente',
    estado: 'Activa',
    titulo: 'Patrocinador Oficial Ranking Amateur',
    descripcion: 'Respaldo oficial a la temporada competitiva Amateur 2026 en Panamá.',
    ctaTexto: 'Banco Istmo',
    enlaceUrl: 'https://manager.tenisclub.net/patrocinadores/banco-istmo',
    encuadreFoto: { ...DEFAULT_PHOTO_CROP },
    estiloVisual: paletteToStyle(AD_COLOR_PALETTES[3]),
    ubicaciones: ['app_ranking', 'manager_comunidad'],
    perfilesDestinatarios: ['Todos los usuarios'],
    fechaInicio: '2026-01-01',
    prioridad: 'Alta',
    rotacion: 'Por prioridad',
    permitirCerrar: false,
    stats: { impresiones: 3180, clics: 89, cierres: 0, reaparicionesVisibles: 0 },
    actualizadaEn: '2026-12-06',
  },
  {
    id: 'pat_2',
    nombre: 'Patrocinio Torneos Juveniles · TropiSport',
    anunciante: 'Hidratación TropiSport Demo',
    categoriaComercial: 'Salud, Nutrición e Hidratación',
    etiquetaPublicitaria: 'Patrocinador oficial',
    tipo: 'patrocinador_permanente',
    estado: 'Activa',
    titulo: 'Hidratación Oficial Torneos Juveniles',
    descripcion: 'Estaciones de hidratación en sedes durante toda la temporada Junior.',
    ctaTexto: 'TropiSport',
    enlaceUrl: 'https://manager.tenisclub.net/patrocinadores/tropisport',
    encuadreFoto: { ...DEFAULT_PHOTO_CROP },
    estiloVisual: paletteToStyle(AD_COLOR_PALETTES[2]),
    ubicaciones: ['app_torneos'],
    perfilesDestinatarios: ['Todos los usuarios'],
    fechaInicio: '2026-03-01',
    prioridad: 'Alta',
    rotacion: 'Por prioridad',
    permitirCerrar: false,
    stats: { impresiones: 1960, clics: 64, cierres: 0, reaparicionesVisibles: 0 },
    actualizadaEn: '2026-12-06',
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
    // ignore storage errors
  }
}

function clearLegacyDismissalStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LEGACY_EXPOSURES_KEY);
    window.sessionStorage.removeItem('tcp_publicidad_v1_reload_seq');
  } catch {
    // ignore
  }
}

function migrateLegacyCampaign(raw: Record<string, unknown>): AdCampaign {
  const tipo: AdCampaignType =
    raw.tipo === 'patrocinador_permanente' ? 'patrocinador_permanente' : 'banner_comercial';
  const color = typeof raw.marcaColor === 'string' ? raw.marcaColor : '#16223B';
  return {
    id: String(raw.id || `ad_camp_${Date.now()}`),
    nombre: String(raw.nombre || 'Campaña'),
    anunciante: String(raw.anunciante || 'Anunciante'),
    logoUrl: typeof raw.logoUrl === 'string' ? raw.logoUrl : undefined,
    categoriaComercial: String(raw.categoriaComercial || AD_CATEGORIAS_COMERCIALES[0]),
    etiquetaPublicitaria:
      (raw.etiquetaPublicitaria as AdEtiqueta) ||
      (tipo === 'patrocinador_permanente' ? 'Patrocinador oficial' : 'Publicidad'),
    tipo,
    estado: (raw.estado as AdCampaignStatus) || 'Activa',
    titulo: String(raw.titulo || ''),
    descripcion: String(raw.descripcion || ''),
    ctaTexto: String(raw.ctaTexto || 'Ver más'),
    enlaceUrl: String(raw.enlaceUrl || '#'),
    imagenUrl: typeof raw.imagenUrl === 'string' ? raw.imagenUrl : undefined,
    fondoImagenUrl: typeof raw.fondoImagenUrl === 'string' ? raw.fondoImagenUrl : undefined,
    encuadreFoto: (raw.encuadreFoto as AdPhotoCrop) || { ...DEFAULT_PHOTO_CROP },
    estiloVisual: (raw.estiloVisual as AdVisualStyle) || {
      ...DEFAULT_AD_STYLE,
      colorPrincipal: color,
    },
    ubicaciones: Array.isArray(raw.ubicaciones)
      ? (raw.ubicaciones as AdPlacementId[])
      : ['app_inicio'],
    perfilesDestinatarios: Array.isArray(raw.perfilesDestinatarios)
      ? (raw.perfilesDestinatarios as AdTargetAudience[])
      : ['Todos los usuarios'],
    fechaInicio: String(raw.fechaInicio || '2026-12-06'),
    fechaFin: typeof raw.fechaFin === 'string' ? raw.fechaFin : undefined,
    prioridad: (raw.prioridad as 'Alta' | 'Media' | 'Baja') || 'Media',
    rotacion: (raw.rotacion as 'Secuencial' | 'Equitativa' | 'Por prioridad') || 'Por prioridad',
    // §9 Definitive rule: all conventional commercial banners allow closing; never disable X
    permitirCerrar: tipo === 'banner_comercial',
    stats: (raw.stats as AdCampaignStats) || {
      impresiones: 0,
      clics: 0,
      cierres: 0,
      reaparicionesVisibles: 0,
    },
    actualizadaEn: String(raw.actualizadaEn || '2026-12-06'),
  };
}

export function loadAdCampaigns(): AdCampaign[] {
  clearLegacyDismissalStorage();
  const stored = safeReadJson<AdCampaign[] | null>(STORAGE_CAMPAIGNS_KEY, null);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored.map((item) => ({
      ...item,
      // Enforce definitive rule §9: commercial banners ALWAYS allow closing
      permitirCerrar: item.tipo === 'banner_comercial',
    }));
  }

  const legacy = safeReadJson<Record<string, unknown>[] | null>(LEGACY_CAMPAIGNS_KEY, null);
  if (legacy && Array.isArray(legacy) && legacy.length > 0) {
    const migrated = legacy.map(migrateLegacyCampaign);
    safeWriteJson(STORAGE_CAMPAIGNS_KEY, migrated);
    return migrated;
  }

  safeWriteJson(STORAGE_CAMPAIGNS_KEY, INITIAL_CAMPAIGNS);
  return INITIAL_CAMPAIGNS;
}

export function saveAdCampaigns(campaigns: AdCampaign[]): void {
  const normalized = campaigns.map((c) => ({
    ...c,
    permitirCerrar: c.tipo === 'banner_comercial',
  }));
  safeWriteJson(STORAGE_CAMPAIGNS_KEY, normalized);
  emitPublicidadChange();
}

export function resetAdPublicidadDemo(): AdCampaign[] {
  clearLegacyDismissalStorage();
  safeWriteJson(STORAGE_CAMPAIGNS_KEY, INITIAL_CAMPAIGNS);
  emitPublicidadChange();
  return INITIAL_CAMPAIGNS;
}

export function loadAdMediaLibrary(): AdMediaLibraryItem[] {
  const custom = safeReadJson<AdMediaLibraryItem[]>(STORAGE_MEDIA_KEY, []);
  return [...custom, ...BUILTIN_AD_MEDIA_LIBRARY];
}

export function addToAdMediaLibrary(item: AdMediaLibraryItem): AdMediaLibraryItem[] {
  const custom = safeReadJson<AdMediaLibraryItem[]>(STORAGE_MEDIA_KEY, []);
  const nextCustom = [item, ...custom.filter((c) => c.url !== item.url)].slice(0, 18);
  safeWriteJson(STORAGE_MEDIA_KEY, nextCustom);
  return [...nextCustom, ...BUILTIN_AD_MEDIA_LIBRARY];
}

export function removeFromAdMediaLibrary(id: string): AdMediaLibraryItem[] {
  const custom = safeReadJson<AdMediaLibraryItem[]>(STORAGE_MEDIA_KEY, []);
  const nextCustom = custom.filter((c) => c.id !== id);
  safeWriteJson(STORAGE_MEDIA_KEY, nextCustom);
  return [...nextCustom, ...BUILTIN_AD_MEDIA_LIBRARY];
}

// ==================== VISIBILITY & EPHEMERAL VISIT EVALUATION (§9) ====================

export function matchesAudience(
  perfiles: AdTargetAudience[],
  audience?: AdTargetAudience | 'all'
): boolean {
  if (!audience || audience === 'all') return true;
  if (perfiles.includes('Todos los usuarios')) return true;
  if (perfiles.includes(audience)) return true;
  if (
    (audience === 'Jugadores gratuitos' || audience === 'Jugadores Premium') &&
    perfiles.includes('Jugadores')
  ) {
    return true;
  }
  return false;
}

export function sortCampaignsByPriorityAndRotation(list: AdCampaign[]): AdCampaign[] {
  const weight = { Alta: 3, Media: 2, Baja: 1 };
  return [...list].sort((a, b) => weight[b.prioridad] - weight[a.prioridad]);
}

export function evaluateCampaignsForPlacement(
  campaigns: AdCampaign[],
  options: {
    placementId: AdPlacementId;
    audience?: AdTargetAudience | 'all';
    dismissedIdsInVisit: string[];
  }
): {
  commercial: AdCampaign | null;
  sponsor: AdCampaign | null;
} {
  const eligible = sortCampaignsByPriorityAndRotation(
    campaigns.filter(
      (c) =>
        c.estado === 'Activa' &&
        c.ubicaciones.includes(options.placementId) &&
        matchesAudience(c.perfilesDestinatarios, options.audience)
    )
  );

  // §9: Commercial banner hidden ONLY during current visit to this screen when X is clicked.
  const commercial =
    eligible.find(
      (c) =>
        c.tipo === 'banner_comercial' && !options.dismissedIdsInVisit.includes(c.id)
    ) ?? null;

  // Small official sponsor emblems remain visible without an X close button.
  const sponsor =
    eligible.find((c) => c.tipo === 'patrocinador_permanente') ?? null;

  return { commercial, sponsor };
}

// Deduplicate real impressions strictly per visit/mount so component re-renders never inflate stats
const recordedVisitDedupe = new Set<string>();

export function recordAdImpression(
  campaignId: string,
  visitToken: string,
  isReappearance: boolean
): boolean {
  const key = `${visitToken}::${campaignId}`;
  if (recordedVisitDedupe.has(key)) return false;
  recordedVisitDedupe.add(key);
  if (recordedVisitDedupe.size > 400) {
    const first = recordedVisitDedupe.values().next().value;
    if (first) recordedVisitDedupe.delete(first);
  }

  const campaigns = loadAdCampaigns();
  const updated = campaigns.map((c) => {
    if (c.id !== campaignId) return c;
    return {
      ...c,
      stats: {
        ...c.stats,
        impresiones: c.stats.impresiones + 1,
        reaparicionesVisibles: c.stats.reaparicionesVisibles + (isReappearance ? 1 : 0),
      },
    };
  });
  saveAdCampaigns(updated);
  return true;
}

export function recordAdClick(campaignId: string): void {
  const campaigns = loadAdCampaigns();
  const updated = campaigns.map((c) => {
    if (c.id !== campaignId) return c;
    return {
      ...c,
      stats: {
        ...c.stats,
        clics: c.stats.clics + 1,
      },
    };
  });
  saveAdCampaigns(updated);
}

export function recordAdDismiss(campaignId: string): void {
  // Closing with X NEVER counts as click; only increments cierres
  const campaigns = loadAdCampaigns();
  const updated = campaigns.map((c) => {
    if (c.id !== campaignId) return c;
    return {
      ...c,
      stats: {
        ...c.stats,
        cierres: c.stats.cierres + 1,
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

/**
 * Structured payload ready for direct consumption by Tennis Club App Full PWA.
 */
export function buildAppFullBannerPayload(campaign: AdCampaign) {
  const contrast = resolveAccessibleBannerColors(campaign.estiloVisual);
  return {
    schemaVersion: 'tcp-ad-v2',
    id: campaign.id,
    tipo: campaign.tipo,
    estado: campaign.estado,
    identificacion: {
      anunciante: campaign.anunciante,
      logoUrl: campaign.logoUrl || null,
      categoriaComercial: campaign.categoriaComercial,
      etiquetaPublicitaria: campaign.etiquetaPublicitaria,
    },
    contenido: {
      titulo: campaign.titulo,
      descripcion: campaign.descripcion,
      ctaTexto: campaign.ctaTexto,
      enlaceUrl: sanitizeExternalUrl(campaign.enlaceUrl),
    },
    medios: {
      imagenUrl: campaign.imagenUrl || null,
      fondoImagenUrl: campaign.fondoImagenUrl || null,
      encuadreFoto: campaign.encuadreFoto,
    },
    estiloVisual: {
      ...campaign.estiloVisual,
      coloresResueltosWCAG: {
        fondoPrincipal: contrast.safePrincipal,
        fondoSecundario: contrast.safeSecundario,
        boton: contrast.safeBoton,
        textoBoton: contrast.buttonText,
        borde: contrast.safeBorde,
      },
    },
    distribucion: {
      ubicaciones: campaign.ubicaciones,
      perfilesDestinatarios: campaign.perfilesDestinatarios,
      fechaInicio: campaign.fechaInicio,
      fechaFin: campaign.fechaFin || null,
      prioridad: campaign.prioridad,
      rotacion: campaign.rotacion,
    },
    comportamientoCierre: {
      permitirCerrar: campaign.tipo === 'banner_comercial',
      alcanceCierre: 'solo_visita_pantalla_actual',
      reapareceAlNavegar: true,
      reapareceAlRecargar: true,
      persistirEnStorage: false,
      diferenciarFreePremium: false,
    },
  };
}
