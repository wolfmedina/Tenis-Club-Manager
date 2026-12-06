// Centralized Communications Store (Manager + PWA compatible data model, local DEMO persistence)
import { useState, useEffect, useCallback, useMemo } from 'react';
import type { AppState, Role } from '../types/tennis';

export type CanalComunicado = 'interna' | 'web_push' | 'ambos';
export type PrioridadComunicado = 'Normal' | 'Importante' | 'Urgente';
export type EstadoComunicado = 'Publicado' | 'Programado' | 'Borrador' | 'Archivado';
export type ClasificacionComunicado = 'Administrativo / Operativo' | 'Comercial / Promocional';

export const TIPOS_COMUNICADO = [
  'Avisos institucionales',
  'Nuevas funcionalidades',
  'Actualizaciones de la plataforma',
  'Mantenimiento programado',
  'Información deportiva',
  'Invitaciones a torneos',
  'Promociones Premium',
  'Beneficios para instructores',
  'Información para instalaciones',
  'Comunicaciones de patrocinadores autorizadas',
  'Avisos administrativos individuales',
] as const;

export type TipoComunicado = typeof TIPOS_COMUNICADO[number];

export const CLASIFICACION_POR_TIPO: Record<TipoComunicado, ClasificacionComunicado> = {
  'Avisos institucionales': 'Administrativo / Operativo',
  'Nuevas funcionalidades': 'Administrativo / Operativo',
  'Actualizaciones de la plataforma': 'Administrativo / Operativo',
  'Mantenimiento programado': 'Administrativo / Operativo',
  'Información deportiva': 'Administrativo / Operativo',
  'Invitaciones a torneos': 'Comercial / Promocional',
  'Promociones Premium': 'Comercial / Promocional',
  'Beneficios para instructores': 'Comercial / Promocional',
  'Información para instalaciones': 'Administrativo / Operativo',
  'Comunicaciones de patrocinadores autorizadas': 'Comercial / Promocional',
  'Avisos administrativos individuales': 'Administrativo / Operativo',
};

export interface SegmentacionConfig {
  todaComunidad: boolean;
  todosJugadores: boolean;
  jugadoresGratuitos: boolean;
  jugadoresPremium: boolean;
  jugadoresVencidos: boolean;
  todosInstructores: boolean;
  instructoresActivos: boolean;
  instructoresPendientes: boolean;
  todasInstalaciones: boolean;
  instalacionesActivas: boolean;
  instalacionesPendientes: boolean;
  instalacionesVencidas: boolean;
  provincias: string[];
  sedeIds: string[];
  usuariosEspecificosIds: string[];
}

export const EMPTY_SEGMENTACION: SegmentacionConfig = {
  todaComunidad: false,
  todosJugadores: false,
  jugadoresGratuitos: false,
  jugadoresPremium: false,
  jugadoresVencidos: false,
  todosInstructores: false,
  instructoresActivos: false,
  instructoresPendientes: false,
  todasInstalaciones: false,
  instalacionesActivas: false,
  instalacionesPendientes: false,
  instalacionesVencidas: false,
  provincias: [],
  sedeIds: [],
  usuariosEspecificosIds: [],
};

export interface DestinatarioComunidad {
  destinatarioId: string;
  usuarioId: string;
  nombre: string;
  email: string;
  tipoUsuario: 'jugador' | 'instructor' | 'instalacion';
  rolSistema: Role;
  provincia: string;
  sedeIds: string[];
  planJugador?: 'Gratuito' | 'Premium' | 'Vencido';
  estadoInstructor?: 'Activo' | 'Pendiente de aprobación';
  estadoInstalacion?: 'Activa' | 'Pendiente de afiliación' | 'Suscripción vencida';
  aceptaPromociones: boolean;
  origenPlataforma: 'PWA (App Full)' | 'Manager Full';
}

export interface EntregaInterna {
  destinatarioId: string;
  usuarioId: string;
  nombre: string;
  tipoUsuario: 'jugador' | 'instructor' | 'instalacion';
  leido: boolean;
  fechaLectura?: string;
  archivadoPorUsuario: boolean;
}

export interface Comunicado {
  comunicadoId: string;
  titulo: string;
  mensaje: string;
  tipoComunicado: TipoComunicado;
  clasificacion: ClasificacionComunicado;
  prioridad: PrioridadComunicado;
  canal: CanalComunicado;
  imagenUrl?: string;
  archivoAdjunto?: {
    nombre: string;
    tipo: string;
    tamano: string;
  };
  enlace?: {
    url: string;
    tipo: 'Interno' | 'Externo';
  };
  ctaTexto?: string;
  segmentacion: SegmentacionConfig;
  segmentoResumen: string;
  destinatariosIds: string[];
  destinatariosSnapshot: {
    usuarioId: string;
    nombre: string;
    tipoUsuario: 'jugador' | 'instructor' | 'instalacion';
    provincia: string;
  }[];
  omitidosPorPreferencias: number;
  duplicadosEvitados: number;
  entregasInternas: Record<string, EntregaInterna>;
  estado: EstadoComunicado;
  fechaCreacion: string;
  fechaPublicacion: string;
  horaPublicacion: string;
  fechaVencimiento?: string;
  creadoPorId: string;
  creadoPorNombre: string;
  plantillaOrigenId?: string;
}

export interface PlantillaComunicado {
  plantillaId: string;
  nombre: string;
  tipoComunicado: TipoComunicado;
  clasificacion: ClasificacionComunicado;
  prioridadSugerida: PrioridadComunicado;
  tituloBase: string;
  mensajeBase: string;
  ctaBase?: string;
}

export type EstadoAutorizacionPush = 'No solicitado' | 'Autorizado (DEMO)' | 'Rechazado (DEMO)';

export interface DispositivoPushSuscripcion {
  dispositivoId: string;
  usuarioId: string;
  usuarioNombre: string;
  rolLabel: string;
  plataformaApp: 'Tennis Club App Full (PWA)' | 'Tennis Club Manager Full';
  navegador: string;
  endpointSimulado: string;
  estadoAutorizacion: EstadoAutorizacionPush;
  fechaActualizacion: string;
}

export interface PreferenciaNotificacionUsuario {
  usuarioId: string;
  recibeInternas: boolean;
  autorizaWebPushDemo: EstadoAutorizacionPush;
  recibeAdministrativos: boolean;
  recibeDeportivos: boolean;
  recibePromociones: boolean;
}

const STORAGE_COMUNICADOS = 'tcp_comunicaciones_v1_items';
const STORAGE_PLANTILLAS = 'tcp_comunicaciones_v1_plantillas';
const STORAGE_DISPOSITIVOS = 'tcp_comunicaciones_v1_dispositivos';
const STORAGE_PREFS = 'tcp_comunicaciones_v1_preferencias';
export const COMUNICACIONES_EVENT = 'tcp_comunicaciones_updated';

const emitComunicacionesChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COMUNICACIONES_EVENT));
  }
};

const getRelDate = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

// Build unified directory combining AppState real records + representative status profiles
export const buildCommunityDirectory = (appState?: AppState): DestinatarioComunidad[] => {
  const list: DestinatarioComunidad[] = [];
  const seenIds = new Set<string>();

  const pushUnique = (item: DestinatarioComunidad) => {
    if (seenIds.has(item.usuarioId)) return;
    seenIds.add(item.usuarioId);
    list.push(item);
  };

  if (appState) {
    appState.usuarios.forEach((u) => {
      if (u.rol === 'jugador') {
        const isPremium =
          u.id === 'u_carlos' ||
          u.id === 'u_andres' ||
          u.id === 'u_ricardo_pro' ||
          u.id === 'u_valentina' ||
          Boolean(u.verificadoPro);
        const isExpired = u.id === 'u_javier';
        pushUnique({
          destinatarioId: `dest_${u.id}`,
          usuarioId: u.id,
          nombre: u.nombre,
          email: u.email,
          tipoUsuario: 'jugador',
          rolSistema: 'jugador',
          provincia: u.provincia,
          sedeIds: u.favoritosSedes || [],
          planJugador: isExpired ? 'Vencido' : isPremium ? 'Premium' : 'Gratuito',
          aceptaPromociones: u.id !== 'u_mateo_jr' && u.id !== 'u_lucia_jr',
          origenPlataforma: 'PWA (App Full)',
        });
      } else if (u.rol === 'instructor') {
        const instObj = appState.instructores.find((i) => i.usuarioId === u.id);
        pushUnique({
          destinatarioId: `dest_${u.id}`,
          usuarioId: u.id,
          nombre: u.nombre,
          email: u.email,
          tipoUsuario: 'instructor',
          rolSistema: 'instructor',
          provincia: u.provincia,
          sedeIds: instObj?.sedesAutorizadas || u.favoritosSedes || ['sede_tcp'],
          estadoInstructor: 'Activo',
          aceptaPromociones: true,
          origenPlataforma: 'Manager Full',
        });
      } else if (u.rol === 'admin') {
        pushUnique({
          destinatarioId: `dest_${u.id}`,
          usuarioId: u.id,
          nombre: `${u.nombre} (Tenis Club Panamá)`,
          email: u.email,
          tipoUsuario: 'instalacion',
          rolSistema: 'admin',
          provincia: u.provincia,
          sedeIds: u.autorizadoSedes || ['sede_tcp'],
          estadoInstalacion: 'Activa',
          aceptaPromociones: true,
          origenPlataforma: 'Manager Full',
        });
      }
    });

    // Ensure every active facility in AppState has a facility manager recipient entry
    appState.sedes.forEach((s) => {
      const uid = `u_sede_${s.id}`;
      pushUnique({
        destinatarioId: `dest_${uid}`,
        usuarioId: uid,
        nombre: `Administración — ${s.nombre}`,
        email: `admin.${s.id}@tenisclub.pa`,
        tipoUsuario: 'instalacion',
        rolSistema: 'admin',
        provincia: s.provincia,
        sedeIds: [s.id],
        estadoInstalacion: s.activa ? 'Activa' : 'Suscripción vencida',
        aceptaPromociones: true,
        origenPlataforma: 'Manager Full',
      });
    });
  }

  // Representative Demo Records for pending / expired segmentation cases
  const supplemental: DestinatarioComunidad[] = [
    {
      destinatarioId: 'dest_u_inst_pend_1',
      usuarioId: 'u_inst_pend_1',
      nombre: 'Roberto Paredes (Solicitud Coach)',
      email: 'roberto.paredes@tenisclub.pa',
      tipoUsuario: 'instructor',
      rolSistema: 'instructor',
      provincia: 'Panamá',
      sedeIds: ['sede_pacifico'],
      estadoInstructor: 'Pendiente de aprobación',
      aceptaPromociones: true,
      origenPlataforma: 'Manager Full',
    },
    {
      destinatarioId: 'dest_u_inst_pend_2',
      usuarioId: 'u_inst_pend_2',
      nombre: 'Camila Núñez (Solicitud Coach)',
      email: 'camila.nunez@tenisclub.pa',
      tipoUsuario: 'instructor',
      rolSistema: 'instructor',
      provincia: 'Chiriquí',
      sedeIds: ['sede_david'],
      estadoInstructor: 'Pendiente de aprobación',
      aceptaPromociones: false,
      origenPlataforma: 'Manager Full',
    },
    {
      destinatarioId: 'dest_u_sede_pend_1',
      usuarioId: 'u_sede_pend_1',
      nombre: 'Club Tenis Coronado (Afiliación pendiente)',
      email: 'gerencia@coronadotenis.pa',
      tipoUsuario: 'instalacion',
      rolSistema: 'admin',
      provincia: 'Panamá Oeste',
      sedeIds: ['sede_costaverde'],
      estadoInstalacion: 'Pendiente de afiliación',
      aceptaPromociones: true,
      origenPlataforma: 'Manager Full',
    },
    {
      destinatarioId: 'dest_u_sede_venc_1',
      usuarioId: 'u_sede_venc_1',
      nombre: 'Complejo Deportivo Brisas (Suscripción vencida)',
      email: 'admin@brisastenis.pa',
      tipoUsuario: 'instalacion',
      rolSistema: 'admin',
      provincia: 'Panamá',
      sedeIds: ['sede_omar'],
      estadoInstalacion: 'Suscripción vencida',
      aceptaPromociones: true,
      origenPlataforma: 'Manager Full',
    },
    {
      destinatarioId: 'dest_u_jug_venc_2',
      usuarioId: 'u_jug_venc_2',
      nombre: 'Fernando López (Suscripción vencida)',
      email: 'fernando.lopez@tenisclub.pa',
      tipoUsuario: 'jugador',
      rolSistema: 'jugador',
      provincia: 'Colón',
      sedeIds: ['sede_tcp'],
      planJugador: 'Vencido',
      aceptaPromociones: true,
      origenPlataforma: 'PWA (App Full)',
    },
  ];

  supplemental.forEach(pushUnique);
  return list;
};

// Evaluate combinable segmentation with strict deduplication & commercial preference filtering
export const resolveSegmentacion = (
  seg: SegmentacionConfig,
  directory: DestinatarioComunidad[],
  clasificacion: ClasificacionComunicado,
  prefsMap?: Record<string, PreferenciaNotificacionUsuario>
): {
  destinatarios: DestinatarioComunidad[];
  totalBrutoCoincidencias: number;
  duplicadosEvitados: number;
  omitidosPorPreferencias: number;
  resumenTexto: string;
} => {
  const matchReasonsByUser = new Map<string, number>();
  const matchedUsers = new Map<string, DestinatarioComunidad>();

  const registerMatch = (u: DestinatarioComunidad) => {
    matchedUsers.set(u.usuarioId, u);
    matchReasonsByUser.set(u.usuarioId, (matchReasonsByUser.get(u.usuarioId) || 0) + 1);
  };

  const activeLabels: string[] = [];

  if (seg.todaComunidad) {
    activeLabels.push('Toda la comunidad');
    directory.forEach(registerMatch);
  }
  if (seg.todosJugadores) {
    activeLabels.push('Todos los jugadores');
    directory.filter((u) => u.tipoUsuario === 'jugador').forEach(registerMatch);
  }
  if (seg.jugadoresGratuitos) {
    activeLabels.push('Jugadores gratuitos');
    directory.filter((u) => u.tipoUsuario === 'jugador' && u.planJugador === 'Gratuito').forEach(registerMatch);
  }
  if (seg.jugadoresPremium) {
    activeLabels.push('Jugadores Premium');
    directory.filter((u) => u.tipoUsuario === 'jugador' && u.planJugador === 'Premium').forEach(registerMatch);
  }
  if (seg.jugadoresVencidos) {
    activeLabels.push('Jugadores con suscripción vencida');
    directory.filter((u) => u.tipoUsuario === 'jugador' && u.planJugador === 'Vencido').forEach(registerMatch);
  }
  if (seg.todosInstructores) {
    activeLabels.push('Todos los instructores');
    directory.filter((u) => u.tipoUsuario === 'instructor').forEach(registerMatch);
  }
  if (seg.instructoresActivos) {
    activeLabels.push('Instructores activos');
    directory.filter((u) => u.tipoUsuario === 'instructor' && u.estadoInstructor === 'Activo').forEach(registerMatch);
  }
  if (seg.instructoresPendientes) {
    activeLabels.push('Instructores pendientes de aprobación');
    directory
      .filter((u) => u.tipoUsuario === 'instructor' && u.estadoInstructor === 'Pendiente de aprobación')
      .forEach(registerMatch);
  }
  if (seg.todasInstalaciones) {
    activeLabels.push('Todas las instalaciones');
    directory.filter((u) => u.tipoUsuario === 'instalacion').forEach(registerMatch);
  }
  if (seg.instalacionesActivas) {
    activeLabels.push('Instalaciones activas');
    directory.filter((u) => u.tipoUsuario === 'instalacion' && u.estadoInstalacion === 'Activa').forEach(registerMatch);
  }
  if (seg.instalacionesPendientes) {
    activeLabels.push('Instalaciones pendientes de afiliación');
    directory
      .filter((u) => u.tipoUsuario === 'instalacion' && u.estadoInstalacion === 'Pendiente de afiliación')
      .forEach(registerMatch);
  }
  if (seg.instalacionesVencidas) {
    activeLabels.push('Instalaciones con suscripción vencida');
    directory
      .filter((u) => u.tipoUsuario === 'instalacion' && u.estadoInstalacion === 'Suscripción vencida')
      .forEach(registerMatch);
  }
  if (seg.provincias.length > 0) {
    activeLabels.push(`Provincias: ${seg.provincias.join(', ')}`);
    directory.filter((u) => seg.provincias.includes(u.provincia)).forEach(registerMatch);
  }
  if (seg.sedeIds.length > 0) {
    activeLabels.push(`Por instalación (${seg.sedeIds.length})`);
    directory.filter((u) => u.sedeIds.some((sid) => seg.sedeIds.includes(sid))).forEach(registerMatch);
  }
  if (seg.usuariosEspecificosIds.length > 0) {
    activeLabels.push(`Usuarios específicos (${seg.usuariosEspecificosIds.length})`);
    directory.filter((u) => seg.usuariosEspecificosIds.includes(u.usuarioId)).forEach(registerMatch);
  }

  let totalBruto = 0;
  matchReasonsByUser.forEach((count) => {
    totalBruto += count;
  });

  const uniqueList = Array.from(matchedUsers.values());
  const duplicadosEvitados = Math.max(0, totalBruto - uniqueList.length);

  // Respect user commercial communication preferences
  let omitidosPorPreferencias = 0;
  const finalDestinatarios = uniqueList.filter((u) => {
    if (clasificacion === 'Comercial / Promocional') {
      const pref = prefsMap?.[u.usuarioId];
      const allowed = pref ? pref.recibePromociones : u.aceptaPromociones;
      if (!allowed) {
        omitidosPorPreferencias += 1;
        return false;
      }
    }
    return true;
  });

  return {
    destinatarios: finalDestinatarios,
    totalBrutoCoincidencias: totalBruto,
    duplicadosEvitados,
    omitidosPorPreferencias,
    resumenTexto: activeLabels.length > 0 ? activeLabels.join(' + ') : 'Sin segmentos seleccionados',
  };
};

// 10 Editable Templates (§9)
const INITIAL_PLANTILLAS: PlantillaComunicado[] = [
  {
    plantillaId: 'tpl_bienvenida',
    nombre: 'Bienvenida',
    tipoComunicado: 'Avisos institucionales',
    clasificacion: 'Administrativo / Operativo',
    prioridadSugerida: 'Normal',
    tituloBase: 'Bienvenido a la comunidad oficial de Tenis Club Panamá',
    mensajeBase:
      '## Tu cuenta ya está activa\nTe damos la bienvenida a nuestra red de clubes, canchas e instructores certificados.\n- Reserva canchas en segundos desde la PWA.\n- Conecta con jugadores de tu mismo nivel ELO.\n- Consulta tus próximas clases y evaluaciones.',
    ctaBase: 'Explorar instalaciones',
  },
  {
    plantillaId: 'tpl_nuevas_func',
    nombre: 'Nuevas funcionalidades',
    tipoComunicado: 'Nuevas funcionalidades',
    clasificacion: 'Administrativo / Operativo',
    prioridadSugerida: 'Importante',
    tituloBase: 'Nueva versión disponible: gestión avanzada de disponibilidad y convocatorias',
    mensajeBase:
      '## Mejoras en tu experiencia deportiva\nHemos incorporado nuevas herramientas para agilizar la coordinación en pista:\n- **Planificación grupal**: votación de horarios con quórum automático.\n- **Expedientes de clase**: seguimiento técnico detallado por sesión.',
    ctaBase: 'Conocer novedades',
  },
  {
    plantillaId: 'tpl_inv_premium',
    nombre: 'Invitación a Premium',
    tipoComunicado: 'Promociones Premium',
    clasificacion: 'Comercial / Promocional',
    prioridadSugerida: 'Normal',
    tituloBase: 'Desbloquea estadísticas ELO completas y prioridad en torneos con Premium',
    mensajeBase:
      'Lleva tu juego al siguiente nivel con **Tenis Club Premium**.\n- Acceso prioritario a convocatorias competitivas y torneos.\n- Historial técnico completo y gráficas de evolución.\n- Sin cargos adicionales en renovaciones anuales.',
    ctaBase: 'Ver plan Premium',
  },
  {
    plantillaId: 'tpl_renovacion',
    nombre: 'Renovación de suscripción',
    tipoComunicado: 'Avisos administrativos individuales',
    clasificacion: 'Administrativo / Operativo',
    prioridadSugerida: 'Importante',
    tituloBase: 'Confirmación y recordatorio de renovación de suscripción activa',
    mensajeBase:
      'Te recordamos que tu suscripción comercial en Tenis Club Panamá se encuentra próxima a su ciclo de renovación.\n- Verifica tus datos de facturación y estado de vigencia desde tu perfil.',
    ctaBase: 'Revisar mi suscripción',
  },
  {
    plantillaId: 'tpl_vencimiento',
    nombre: 'Aviso de vencimiento',
    tipoComunicado: 'Avisos administrativos individuales',
    clasificacion: 'Administrativo / Operativo',
    prioridadSugerida: 'Urgente',
    tituloBase: 'Aviso de vencimiento de suscripción — Regulariza tu acceso',
    mensajeBase:
      '## Acción requerida\nTu suscripción presenta fecha de vencimiento alcanzada. Para mantener activos los beneficios y visibilidad prioritaria en la plataforma, actualiza tu renovación.',
    ctaBase: 'Actualizar suscripción',
  },
  {
    plantillaId: 'tpl_aprob_inst',
    nombre: 'Aprobación de instructor',
    tipoComunicado: 'Beneficios para instructores',
    clasificacion: 'Administrativo / Operativo',
    prioridadSugerida: 'Importante',
    tituloBase: '¡Tu perfil profesional de Instructor ha sido verificado!',
    mensajeBase:
      '## Bienvenido al staff certificado de Tenis Club\nTu solicitud de instructor ha sido aprobada por la administración general. Ya puedes configurar **Mi disponibilidad**, **Mis tarifas** y recibir reservas en tus sedes autorizadas.',
    ctaBase: 'Abrir Portal del Instructor',
  },
  {
    plantillaId: 'tpl_aprob_sede',
    nombre: 'Aprobación de instalación',
    tipoComunicado: 'Información para instalaciones',
    clasificacion: 'Administrativo / Operativo',
    prioridadSugerida: 'Importante',
    tituloBase: 'Instalación afiliada y habilitada en la red Tenis Club Panamá',
    mensajeBase:
      'Confirmamos la activación administrativa de tu sede en la plataforma.\n- Configura tus horarios, superficies y tarifas diferenciadas por bloque horario.\n- El calendario central ya está listo para recibir reservas.',
    ctaBase: 'Configurar mis canchas',
  },
  {
    plantillaId: 'tpl_torneo',
    nombre: 'Invitación a torneo',
    tipoComunicado: 'Invitaciones a torneos',
    clasificacion: 'Comercial / Promocional',
    prioridadSugerida: 'Importante',
    tituloBase: 'Abiertas las inscripciones: Copa Verano Tenis Club Panamá 2026',
    mensajeBase:
      '## Categorías Junior, Amateur y Pro\nAsegura tu cupo en el circuito oficial de diciembre en Costa del Este y Ave. Balboa.\n- Modalidades **Individual** y **Dobles**.\n- Puntuación válida para el ranking ELO oficial.',
    ctaBase: 'Inscribirme al torneo',
  },
  {
    plantillaId: 'tpl_mantenimiento',
    nombre: 'Mantenimiento',
    tipoComunicado: 'Mantenimiento programado',
    clasificacion: 'Administrativo / Operativo',
    prioridadSugerida: 'Urgente',
    tituloBase: 'Ventana de mantenimiento programado de plataforma y canchas',
    mensajeBase:
      'Informamos que realizaremos labores de mantenimiento preventivo:\n- Actualización de iluminación LED en Cancha 2 y resanado de arcilla.\n- Ventana operativa de sistema entre 01:00 AM y 03:00 AM sin afectar reservas confirmadas.',
    ctaBase: 'Ver estado de sedes',
  },
  {
    plantillaId: 'tpl_institucional',
    nombre: 'Comunicados institucionales',
    tipoComunicado: 'Avisos institucionales',
    clasificacion: 'Administrativo / Operativo',
    prioridadSugerida: 'Normal',
    tituloBase: 'Comunicado Oficial de Tenis Club Panamá',
    mensajeBase:
      'Compartimos con toda la comunidad deportiva los lineamientos actualizados para la temporada 2026-2027, políticas de puntualidad en pista y código de juego limpio.',
    ctaBase: 'Leer reglamento completo',
  },
];

const getInitialComunicados = (directory: DestinatarioComunidad[]): Comunicado[] => {
  const buildEntregas = (
    targets: DestinatarioComunidad[],
    readIds: string[]
  ): Record<string, EntregaInterna> => {
    const map: Record<string, EntregaInterna> = {};
    targets.forEach((t) => {
      const isRead = readIds.includes(t.usuarioId);
      map[t.usuarioId] = {
        destinatarioId: t.destinatarioId,
        usuarioId: t.usuarioId,
        nombre: t.nombre,
        tipoUsuario: t.tipoUsuario,
        leido: isRead,
        fechaLectura: isRead ? `${getRelDate(-1)} 10:15` : undefined,
        archivadoPorUsuario: false,
      };
    });
    return map;
  };

  const allTargets = directory;
  const instructores = directory.filter((d) => d.tipoUsuario === 'instructor');
  const sedes = directory.filter((d) => d.tipoUsuario === 'instalacion');
  const jugadores = directory.filter((d) => d.tipoUsuario === 'jugador');
  const premiumPlayers = jugadores.filter((d) => d.planJugador === 'Premium');

  return [
    {
      comunicadoId: 'com_001',
      titulo: 'Actualización de reglamento de reservas y tolerancia por lluvia',
      mensaje:
        '## Protocolo actualizado en todas las sedes\nA partir de esta semana, cualquier suspensión climática validada por el administrador de sede genera crédito automático o reprogramación sin costo.\n- Aplica en todas las canchas descubiertas.\n- La notificación se registra en el historial del jugador y del instructor.',
      tipoComunicado: 'Avisos institucionales',
      clasificacion: 'Administrativo / Operativo',
      prioridad: 'Importante',
      canal: 'ambos',
      enlace: { url: '/reglamento-clima', tipo: 'Interno' },
      ctaTexto: 'Consultar protocolo',
      segmentacion: { ...EMPTY_SEGMENTACION, todaComunidad: true },
      segmentoResumen: 'Toda la comunidad',
      destinatariosIds: allTargets.map((d) => d.usuarioId),
      destinatariosSnapshot: allTargets.map((d) => ({
        usuarioId: d.usuarioId,
        nombre: d.nombre,
        tipoUsuario: d.tipoUsuario,
        provincia: d.provincia,
      })),
      omitidosPorPreferencias: 0,
      duplicadosEvitados: 0,
      entregasInternas: buildEntregas(allTargets, ['u_carlos', 'u_andres', 'u_admin', 'u_instructor']),
      estado: 'Publicado',
      fechaCreacion: getRelDate(-3),
      fechaPublicacion: getRelDate(-2),
      horaPublicacion: '09:00',
      fechaVencimiento: getRelDate(28),
      creadoPorId: 'u_superadmin',
      creadoPorNombre: 'Operador Nacional',
    },
    {
      comunicadoId: 'com_002',
      titulo: 'Nuevas herramientas para instructores: expedientes post-clase y asistencia bilateral',
      mensaje:
        'Ya se encuentran habilitados los módulos diferenciados de **Clases programadas**, **Clases realizadas** y **Asistencia y confirmaciones**.\n- Documenta técnicas y objetivos por sesión.\n- Verifica la confirmación bilateral post-clase.',
      tipoComunicado: 'Nuevas funcionalidades',
      clasificacion: 'Administrativo / Operativo',
      prioridad: 'Importante',
      canal: 'interna',
      archivoAdjunto: {
        nombre: 'Guia_Rapida_Gestion_Clases_2026.pdf',
        tipo: 'application/pdf',
        tamano: '1.4 MB',
      },
      ctaTexto: 'Ir a Gestión de Clases',
      enlace: { url: '#inst_programadas', tipo: 'Interno' },
      segmentacion: { ...EMPTY_SEGMENTACION, todosInstructores: true },
      segmentoResumen: 'Todos los instructores',
      destinatariosIds: instructores.map((d) => d.usuarioId),
      destinatariosSnapshot: instructores.map((d) => ({
        usuarioId: d.usuarioId,
        nombre: d.nombre,
        tipoUsuario: d.tipoUsuario,
        provincia: d.provincia,
      })),
      omitidosPorPreferencias: 0,
      duplicadosEvitados: 0,
      entregasInternas: buildEntregas(instructores, ['u_instructor']),
      estado: 'Publicado',
      fechaCreacion: getRelDate(-1),
      fechaPublicacion: getRelDate(-1),
      horaPublicacion: '14:30',
      creadoPorId: 'u_superadmin',
      creadoPorNombre: 'Operador Nacional',
    },
    {
      comunicadoId: 'com_003',
      titulo: 'Cierre de liquidación mensual de reservas para sedes afiliadas',
      mensaje:
        'Recordamos a los administradores de instalaciones revisar el tablero de **Comprobantes e Ingresos** antes del día 10 de cada mes para mantener conciliados los reportes de pista.',
      tipoComunicado: 'Información para instalaciones',
      clasificacion: 'Administrativo / Operativo',
      prioridad: 'Urgente',
      canal: 'ambos',
      ctaTexto: 'Revisar comprobantes',
      enlace: { url: '#transacciones', tipo: 'Interno' },
      segmentacion: { ...EMPTY_SEGMENTACION, instalacionesActivas: true },
      segmentoResumen: 'Instalaciones activas',
      destinatariosIds: sedes.filter((s) => s.estadoInstalacion === 'Activa').map((d) => d.usuarioId),
      destinatariosSnapshot: sedes
        .filter((s) => s.estadoInstalacion === 'Activa')
        .map((d) => ({
          usuarioId: d.usuarioId,
          nombre: d.nombre,
          tipoUsuario: d.tipoUsuario,
          provincia: d.provincia,
        })),
      omitidosPorPreferencias: 0,
      duplicadosEvitados: 0,
      entregasInternas: buildEntregas(
        sedes.filter((s) => s.estadoInstalacion === 'Activa'),
        ['u_admin']
      ),
      estado: 'Publicado',
      fechaCreacion: getRelDate(-1),
      fechaPublicacion: getRelDate(0),
      horaPublicacion: '08:00',
      creadoPorId: 'u_superadmin',
      creadoPorNombre: 'Operador Nacional',
    },
    {
      comunicadoId: 'com_004',
      titulo: 'Copa Fin de Año Costa del Este — Inscripción prioritaria',
      mensaje:
        'Inscripciones abiertas con prioridad para miembros **Premium** hasta el próximo viernes. Categorías **Amateur**, **Junior** y **Pro**.',
      tipoComunicado: 'Invitaciones a torneos',
      clasificacion: 'Comercial / Promocional',
      prioridad: 'Normal',
      canal: 'ambos',
      imagenUrl: '/assets/photos/privadas/privada_01.webp',
      ctaTexto: 'Ver cuadro del torneo',
      enlace: { url: '#torneos', tipo: 'Interno' },
      segmentacion: { ...EMPTY_SEGMENTACION, jugadoresPremium: true },
      segmentoResumen: 'Jugadores Premium',
      destinatariosIds: premiumPlayers.map((d) => d.usuarioId),
      destinatariosSnapshot: premiumPlayers.map((d) => ({
        usuarioId: d.usuarioId,
        nombre: d.nombre,
        tipoUsuario: d.tipoUsuario,
        provincia: d.provincia,
      })),
      omitidosPorPreferencias: 0,
      duplicadosEvitados: 0,
      entregasInternas: buildEntregas(premiumPlayers, ['u_carlos', 'u_ricardo_pro']),
      estado: 'Programado',
      fechaCreacion: getRelDate(0),
      fechaPublicacion: getRelDate(2),
      horaPublicacion: '10:00',
      fechaVencimiento: getRelDate(15),
      creadoPorId: 'u_superadmin',
      creadoPorNombre: 'Operador Nacional',
    },
    {
      comunicadoId: 'com_005',
      titulo: 'Borrador: Beneficio de encordado oficial con patrocinador autorizado',
      mensaje:
        'Borrador en revisión comercial para ofrecer 15% de descuento en encordado profesional en Pro Shop autorizadas.',
      tipoComunicado: 'Comunicaciones de patrocinadores autorizadas',
      clasificacion: 'Comercial / Promocional',
      prioridad: 'Normal',
      canal: 'interna',
      ctaTexto: 'Canjear beneficio',
      segmentacion: { ...EMPTY_SEGMENTACION, todosJugadores: true, todosInstructores: true },
      segmentoResumen: 'Todos los jugadores + Todos los instructores',
      destinatariosIds: [...jugadores, ...instructores].map((d) => d.usuarioId),
      destinatariosSnapshot: [...jugadores, ...instructores].map((d) => ({
        usuarioId: d.usuarioId,
        nombre: d.nombre,
        tipoUsuario: d.tipoUsuario,
        provincia: d.provincia,
      })),
      omitidosPorPreferencias: 2,
      duplicadosEvitados: 0,
      entregasInternas: {},
      estado: 'Borrador',
      fechaCreacion: getRelDate(0),
      fechaPublicacion: getRelDate(5),
      horaPublicacion: '11:00',
      creadoPorId: 'u_superadmin',
      creadoPorNombre: 'Operador Nacional',
    },
    {
      comunicadoId: 'com_006',
      titulo: 'Mantenimiento preventivo completado — Noviembre 2026',
      mensaje: 'Se completó exitosamente la actualización de tablas ELO y calendario de noviembre.',
      tipoComunicado: 'Actualizaciones de la plataforma',
      clasificacion: 'Administrativo / Operativo',
      prioridad: 'Normal',
      canal: 'interna',
      segmentacion: { ...EMPTY_SEGMENTACION, todaComunidad: true },
      segmentoResumen: 'Toda la comunidad',
      destinatariosIds: allTargets.map((d) => d.usuarioId),
      destinatariosSnapshot: allTargets.map((d) => ({
        usuarioId: d.usuarioId,
        nombre: d.nombre,
        tipoUsuario: d.tipoUsuario,
        provincia: d.provincia,
      })),
      omitidosPorPreferencias: 0,
      duplicadosEvitados: 0,
      entregasInternas: buildEntregas(allTargets, allTargets.map((d) => d.usuarioId)),
      estado: 'Archivado',
      fechaCreacion: getRelDate(-14),
      fechaPublicacion: getRelDate(-12),
      horaPublicacion: '07:00',
      creadoPorId: 'u_superadmin',
      creadoPorNombre: 'Operador Nacional',
    },
  ];
};

const INITIAL_DISPOSITIVOS: DispositivoPushSuscripcion[] = [
  {
    dispositivoId: 'dev_pwa_carlos',
    usuarioId: 'u_carlos',
    usuarioNombre: 'Julio Solórzano',
    rolLabel: 'Jugador Premium (PWA)',
    plataformaApp: 'Tennis Club App Full (PWA)',
    navegador: 'Chrome Android 132 (Service Worker listo)',
    endpointSimulado: 'demo://push.tenisclub.pa/sub/u_carlos_pwa_01',
    estadoAutorizacion: 'Autorizado (DEMO)',
    fechaActualizacion: getRelDate(-2),
  },
  {
    dispositivoId: 'dev_pwa_maria',
    usuarioId: 'u_maria',
    usuarioNombre: 'María García',
    rolLabel: 'Jugadora Gratuita (PWA)',
    plataformaApp: 'Tennis Club App Full (PWA)',
    navegador: 'Safari iOS 18 PWA',
    endpointSimulado: 'demo://push.tenisclub.pa/sub/u_maria_pwa_01',
    estadoAutorizacion: 'No solicitado',
    fechaActualizacion: getRelDate(-4),
  },
  {
    dispositivoId: 'dev_mgr_coach',
    usuarioId: 'u_instructor',
    usuarioNombre: 'Carlos Méndez (Coach)',
    rolLabel: 'Instructor (Manager)',
    plataformaApp: 'Tennis Club Manager Full',
    navegador: 'Edge Desktop 131',
    endpointSimulado: 'demo://push.tenisclub.pa/sub/u_instructor_web_01',
    estadoAutorizacion: 'Autorizado (DEMO)',
    fechaActualizacion: getRelDate(-1),
  },
  {
    dispositivoId: 'dev_mgr_sede',
    usuarioId: 'u_admin',
    usuarioNombre: 'Carlos Administrador',
    rolLabel: 'Admin Instalación (Manager)',
    plataformaApp: 'Tennis Club Manager Full',
    navegador: 'Chrome Desktop 132',
    endpointSimulado: 'demo://push.tenisclub.pa/sub/u_admin_web_01',
    estadoAutorizacion: 'Rechazado (DEMO)',
    fechaActualizacion: getRelDate(-3),
  },
];

export const loadStoredComunicados = (appState?: AppState): Comunicado[] => {
  const dir = buildCommunityDirectory(appState);
  try {
    const raw = localStorage.getItem(STORAGE_COMUNICADOS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  const seeded = getInitialComunicados(dir);
  try {
    localStorage.setItem(STORAGE_COMUNICADOS, JSON.stringify(seeded));
  } catch {
    // ignore
  }
  return seeded;
};

export interface InboxComunicadoItem {
  comunicado: Comunicado;
  entrega: EntregaInterna;
}

export const getUserInboxComunicados = (usuarioId: string, appState?: AppState): InboxComunicadoItem[] => {
  const all = loadStoredComunicados(appState);
  return all
    .filter((c) => c.estado === 'Publicado' && (c.canal === 'interna' || c.canal === 'ambos'))
    .map((c) => {
      const entrega = c.entregasInternas[usuarioId];
      if (!entrega || entrega.archivadoPorUsuario) return null;
      return { comunicado: c, entrega };
    })
    .filter((x): x is InboxComunicadoItem => Boolean(x))
    .sort((a, b) =>
      `${b.comunicado.fechaPublicacion} ${b.comunicado.horaPublicacion}`.localeCompare(
        `${a.comunicado.fechaPublicacion} ${a.comunicado.horaPublicacion}`
      )
    );
};

export const markComunicadoReadForUser = (comunicadoId: string, usuarioId: string, appState?: AppState) => {
  const all = loadStoredComunicados(appState);
  const nowStr = new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' });
  const updated = all.map((c) => {
    if (c.comunicadoId !== comunicadoId || !c.entregasInternas[usuarioId]) return c;
    return {
      ...c,
      entregasInternas: {
        ...c.entregasInternas,
        [usuarioId]: {
          ...c.entregasInternas[usuarioId],
          leido: true,
          fechaLectura: c.entregasInternas[usuarioId].fechaLectura || nowStr,
        },
      },
    };
  });
  localStorage.setItem(STORAGE_COMUNICADOS, JSON.stringify(updated));
  emitComunicacionesChange();
};

export const markAllComunicadosReadForUser = (usuarioId: string, appState?: AppState) => {
  const all = loadStoredComunicados(appState);
  const nowStr = new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' });
  const updated = all.map((c) => {
    const entrega = c.entregasInternas[usuarioId];
    if (!entrega || entrega.leido) return c;
    return {
      ...c,
      entregasInternas: {
        ...c.entregasInternas,
        [usuarioId]: {
          ...entrega,
          leido: true,
          fechaLectura: nowStr,
        },
      },
    };
  });
  localStorage.setItem(STORAGE_COMUNICADOS, JSON.stringify(updated));
  emitComunicacionesChange();
};

export const archiveComunicadoForUser = (comunicadoId: string, usuarioId: string, appState?: AppState) => {
  const all = loadStoredComunicados(appState);
  const updated = all.map((c) => {
    const entrega = c.entregasInternas[usuarioId];
    if (!entrega) return c;
    return {
      ...c,
      entregasInternas: {
        ...c.entregasInternas,
        [usuarioId]: {
          ...entrega,
          leido: true,
          archivadoPorUsuario: true,
        },
      },
    };
  });
  localStorage.setItem(STORAGE_COMUNICADOS, JSON.stringify(updated));
  emitComunicacionesChange();
};

export const useComunicacionesState = (appState: AppState) => {
  const directory = useMemo(() => buildCommunityDirectory(appState), [appState]);

  const [comunicados, setComunicados] = useState<Comunicado[]>(() => loadStoredComunicados(appState));

  const [plantillas, setPlantillas] = useState<PlantillaComunicado[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PLANTILLAS);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return INITIAL_PLANTILLAS;
  });

  const [dispositivos, setDispositivos] = useState<DispositivoPushSuscripcion[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DISPOSITIVOS);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return INITIAL_DISPOSITIVOS;
  });

  const [preferencias, setPreferencias] = useState<Record<string, PreferenciaNotificacionUsuario>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    const init: Record<string, PreferenciaNotificacionUsuario> = {};
    buildCommunityDirectory(appState).forEach((d) => {
      init[d.usuarioId] = {
        usuarioId: d.usuarioId,
        recibeInternas: true,
        autorizaWebPushDemo:
          d.usuarioId === 'u_carlos' || d.usuarioId === 'u_instructor'
            ? 'Autorizado (DEMO)'
            : d.usuarioId === 'u_admin'
              ? 'Rechazado (DEMO)'
              : 'No solicitado',
        recibeAdministrativos: true,
        recibeDeportivos: true,
        recibePromociones: d.aceptaPromociones,
      };
    });
    return init;
  });

  useEffect(() => {
    const syncHandler = () => {
      setComunicados(loadStoredComunicados(appState));
    };
    window.addEventListener(COMUNICACIONES_EVENT, syncHandler);
    return () => window.removeEventListener(COMUNICACIONES_EVENT, syncHandler);
  }, [appState]);

  const persistComunicados = useCallback((next: Comunicado[]) => {
    setComunicados(next);
    try {
      localStorage.setItem(STORAGE_COMUNICADOS, JSON.stringify(next));
    } catch {
      // ignore
    }
    emitComunicacionesChange();
  }, []);

  const persistPlantillas = useCallback((next: PlantillaComunicado[]) => {
    setPlantillas(next);
    try {
      localStorage.setItem(STORAGE_PLANTILLAS, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const persistDispositivos = useCallback((next: DispositivoPushSuscripcion[]) => {
    setDispositivos(next);
    try {
      localStorage.setItem(STORAGE_DISPOSITIVOS, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const persistPreferencias = useCallback((next: Record<string, PreferenciaNotificacionUsuario>) => {
    setPreferencias(next);
    try {
      localStorage.setItem(STORAGE_PREFS, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const createOrUpdateComunicado = useCallback(
    (
      draft: Omit<
        Comunicado,
        | 'comunicadoId'
        | 'fechaCreacion'
        | 'destinatariosIds'
        | 'destinatariosSnapshot'
        | 'segmentoResumen'
        | 'omitidosPorPreferencias'
        | 'duplicadosEvitados'
        | 'entregasInternas'
      >,
      existingId?: string
    ): Comunicado => {
      const resolved = resolveSegmentacion(
        draft.segmentacion,
        directory,
        draft.clasificacion,
        preferencias
      );

      const entregas: Record<string, EntregaInterna> = {};
      if (draft.estado === 'Publicado' && (draft.canal === 'interna' || draft.canal === 'ambos')) {
        resolved.destinatarios.forEach((d) => {
          entregas[d.usuarioId] = {
            destinatarioId: d.destinatarioId,
            usuarioId: d.usuarioId,
            nombre: d.nombre,
            tipoUsuario: d.tipoUsuario,
            leido: false,
            archivadoPorUsuario: false,
          };
        });
      }

      const item: Comunicado = {
        ...draft,
        comunicadoId: existingId || `com_${Date.now().toString().slice(-6)}`,
        fechaCreacion: existingId
          ? comunicados.find((c) => c.comunicadoId === existingId)?.fechaCreacion || getRelDate(0)
          : getRelDate(0),
        segmentoResumen: resolved.resumenTexto,
        destinatariosIds: resolved.destinatarios.map((d) => d.usuarioId),
        destinatariosSnapshot: resolved.destinatarios.map((d) => ({
          usuarioId: d.usuarioId,
          nombre: d.nombre,
          tipoUsuario: d.tipoUsuario,
          provincia: d.provincia,
        })),
        omitidosPorPreferencias: resolved.omitidosPorPreferencias,
        duplicadosEvitados: resolved.duplicadosEvitados,
        entregasInternas: entregas,
      };

      if (existingId) {
        persistComunicados(comunicados.map((c) => (c.comunicadoId === existingId ? item : c)));
      } else {
        persistComunicados([item, ...comunicados]);
      }
      return item;
    },
    [directory, preferencias, comunicados, persistComunicados]
  );

  const duplicateComunicado = useCallback(
    (comunicadoId: string) => {
      const target = comunicados.find((c) => c.comunicadoId === comunicadoId);
      if (!target) return;
      const copy: Comunicado = {
        ...target,
        comunicadoId: `com_${Date.now().toString().slice(-6)}`,
        titulo: `${target.titulo} (Copia)`,
        estado: 'Borrador',
        fechaCreacion: getRelDate(0),
        entregasInternas: {},
      };
      persistComunicados([copy, ...comunicados]);
    },
    [comunicados, persistComunicados]
  );

  const archiveComunicado = useCallback(
    (comunicadoId: string) => {
      persistComunicados(
        comunicados.map((c) => (c.comunicadoId === comunicadoId ? { ...c, estado: 'Archivado' } : c))
      );
    },
    [comunicados, persistComunicados]
  );

  const cancelScheduledComunicado = useCallback(
    (comunicadoId: string) => {
      persistComunicados(
        comunicados.map((c) =>
          c.comunicadoId === comunicadoId && c.estado === 'Programado'
            ? { ...c, estado: 'Borrador' }
            : c
        )
      );
    },
    [comunicados, persistComunicados]
  );

  // DEMO Time Simulation: Simulate arrival of scheduled publish date
  const simulatePublishArrival = useCallback(
    (comunicadoId: string) => {
      const target = comunicados.find((c) => c.comunicadoId === comunicadoId);
      if (!target) return;

      const resolved = resolveSegmentacion(
        target.segmentacion,
        directory,
        target.clasificacion,
        preferencias
      );

      const entregas: Record<string, EntregaInterna> = {};
      if (target.canal === 'interna' || target.canal === 'ambos') {
        resolved.destinatarios.forEach((d) => {
          entregas[d.usuarioId] = {
            destinatarioId: d.destinatarioId,
            usuarioId: d.usuarioId,
            nombre: d.nombre,
            tipoUsuario: d.tipoUsuario,
            leido: false,
            archivadoPorUsuario: false,
          };
        });
      }

      persistComunicados(
        comunicados.map((c) =>
          c.comunicadoId === comunicadoId
            ? {
                ...c,
                estado: 'Publicado',
                fechaPublicacion: getRelDate(0),
                horaPublicacion: new Date().toTimeString().slice(0, 5),
                destinatariosIds: resolved.destinatarios.map((d) => d.usuarioId),
                destinatariosSnapshot: resolved.destinatarios.map((d) => ({
                  usuarioId: d.usuarioId,
                  nombre: d.nombre,
                  tipoUsuario: d.tipoUsuario,
                  provincia: d.provincia,
                })),
                omitidosPorPreferencias: resolved.omitidosPorPreferencias,
                duplicadosEvitados: resolved.duplicadosEvitados,
                entregasInternas: entregas,
              }
            : c
        )
      );
    },
    [comunicados, directory, preferencias, persistComunicados]
  );

  const updatePlantilla = useCallback(
    (plantillaId: string, patch: Partial<PlantillaComunicado>) => {
      persistPlantillas(plantillas.map((p) => (p.plantillaId === plantillaId ? { ...p, ...patch } : p)));
    },
    [plantillas, persistPlantillas]
  );

  const setDispositivoAutorizacionDemo = useCallback(
    (dispositivoId: string, estadoAutorizacion: EstadoAutorizacionPush) => {
      const target = dispositivos.find((d) => d.dispositivoId === dispositivoId);
      persistDispositivos(
        dispositivos.map((d) =>
          d.dispositivoId === dispositivoId
            ? { ...d, estadoAutorizacion, fechaActualizacion: getRelDate(0) }
            : d
        )
      );
      if (target && preferencias[target.usuarioId]) {
        persistPreferencias({
          ...preferencias,
          [target.usuarioId]: {
            ...preferencias[target.usuarioId],
            autorizaWebPushDemo: estadoAutorizacion,
          },
        });
      }
    },
    [dispositivos, persistDispositivos, preferencias, persistPreferencias]
  );

  const updateUserPreferencia = useCallback(
    (usuarioId: string, patch: Partial<PreferenciaNotificacionUsuario>) => {
      const current = preferencias[usuarioId] || {
        usuarioId,
        recibeInternas: true,
        autorizaWebPushDemo: 'No solicitado',
        recibeAdministrativos: true,
        recibeDeportivos: true,
        recibePromociones: true,
      };
      persistPreferencias({
        ...preferencias,
        [usuarioId]: { ...current, ...patch },
      });
    },
    [preferencias, persistPreferencias]
  );

  return {
    directory,
    comunicados,
    plantillas,
    dispositivos,
    preferencias,
    createOrUpdateComunicado,
    duplicateComunicado,
    archiveComunicado,
    cancelScheduledComunicado,
    simulatePublishArrival,
    updatePlantilla,
    setDispositivoAutorizacionDemo,
    updateUserPreferencia,
  };
};
