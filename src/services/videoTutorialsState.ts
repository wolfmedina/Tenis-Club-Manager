export interface VideoTutorialItem {
  id: string;
  nombreInterno: string;
  tituloVisible: string;
  descripcion?: string;
  youtubeUrl: string;
  youtubeId: string;
  textoBoton: string; // "Ver video", "Cómo funciona", "Video de ayuda", etc.
  aplicacionDestino: 'App Full' | 'Super Admin' | 'Manager de instalaciones' | 'Manager de instructores' | 'Todos';
  perfilDestinatario: 'jugador' | 'instructor' | 'admin' | 'superadmin' | 'Todos';
  modulo: string;
  pantalla: string;
  ubicacionEspecifica: string;
  orden: number;
  activo: boolean;
  actualizadoEn: string;
}

export interface VideoSettingsConfig {
  masterHabilitado: boolean;
  appFullHabilitado: boolean;
  managerFullHabilitado: boolean;
}

const STORAGE_KEYS = {
  VIDEOS: 'tcp_videos_tutoriales_v1',
  SETTINGS: 'tcp_videos_settings_v1',
};

export const INITIAL_VIDEO_SETTINGS: VideoSettingsConfig = {
  masterHabilitado: true,
  appFullHabilitado: true,
  managerFullHabilitado: true,
};

export const INITIAL_VIDEOS: VideoTutorialItem[] = [
  {
    id: 'vid_01',
    nombreInterno: 'Tutorial Inicio App Full',
    tituloVisible: 'Cómo reservar tu primera cancha en Tennis Club',
    descripcion: 'Guía paso a paso para seleccionar sede, cancha, horario y completar tu pago en segundos.',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeId: 'dQw4w9WgXcQ',
    textoBoton: 'Ver tutorial',
    aplicacionDestino: 'App Full',
    perfilDestinatario: 'jugador',
    modulo: 'Reservas',
    pantalla: 'Inicio',
    ubicacionEspecifica: 'app_inicio_header',
    orden: 1,
    activo: true,
    actualizadoEn: '2026-12-01',
  },
  {
    id: 'vid_02',
    nombreInterno: 'Super Admin - Centro de Informes',
    tituloVisible: 'Generación de Informes Publicitarios y Analítica',
    descripcion: 'Explicación técnica de la extracción de métricas CTR, CPC, CPM y exportación Excel/PDF.',
    youtubeUrl: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
    youtubeId: 'kJQP7kiw5Fk',
    textoBoton: 'Cómo funciona',
    aplicacionDestino: 'Super Admin',
    perfilDestinatario: 'superadmin',
    modulo: 'Publicidad',
    pantalla: 'Informes publicitarios',
    ubicacionEspecifica: 'admin_publicidad_informes',
    orden: 2,
    activo: true,
    actualizadoEn: '2026-12-01',
  },
  {
    id: 'vid_03',
    nombreInterno: 'Portal Instructor - Disponibilidad',
    tituloVisible: 'Configuración Avanzada de Mi Disponibilidad',
    descripcion: 'Establece tus intervalos horarios, bloqueos de fechas y descansos entre clases.',
    youtubeUrl: 'https://www.youtube.com/watch?v=3JZ_D3ELwOQ',
    youtubeId: '3JZ_D3ELwOQ',
    textoBoton: 'Video de ayuda',
    aplicacionDestino: 'Manager de instructores',
    perfilDestinatario: 'instructor',
    modulo: 'Disponibilidad',
    pantalla: 'Mi disponibilidad',
    ubicacionEspecifica: 'instructor_disponibilidad_header',
    orden: 3,
    activo: true,
    actualizadoEn: '2026-12-01',
  },
  {
    id: 'vid_04',
    nombreInterno: 'Manager Sede - Control de Canchas',
    tituloVisible: 'Gestión de Mantenimiento y Lluvia',
    descripcion: 'Cómo bloquear canchas temporalmente y notificar a los jugadores afectados.',
    youtubeUrl: 'https://www.youtube.com/watch?v=9bZkp7q19f0',
    youtubeId: '9bZkp7q19f0',
    textoBoton: 'Ver video',
    aplicacionDestino: 'Manager de instalaciones',
    perfilDestinatario: 'admin',
    modulo: 'Mantenimiento',
    pantalla: 'Mantenimiento y Lluvia',
    ubicacionEspecifica: 'admin_mantenimiento_header',
    orden: 4,
    activo: true,
    actualizadoEn: '2026-12-01',
  },
];

export const extractYouTubeId = (url: string): string => {
  if (!url) return '';
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : 'dQw4w9WgXcQ';
};

export const loadVideoTutorials = (): VideoTutorialItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.VIDEOS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_VIDEOS;
};

export const saveVideoTutorials = (videos: VideoTutorialItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(videos));
  } catch (e) {
    console.error(e);
  }
};

export const loadVideoSettings = (): VideoSettingsConfig => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_VIDEO_SETTINGS;
};

export const saveVideoSettings = (settings: VideoSettingsConfig) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error(e);
  }
};
