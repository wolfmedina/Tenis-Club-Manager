// Service and persistent store for Instructor Alumnos CRM & Sports Tracking
import { useState, useEffect, useCallback, useMemo } from 'react';

export interface AlumnoCRM {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  fotoSeed: string;
  nivelInicial: 'Iniciación' | 'Principiante' | 'Intermedio' | 'Avanzado' | 'Competición';
  nivelActual: 'Iniciación' | 'Principiante' | 'Intermedio' | 'Avanzado' | 'Competición';
  categoria: string;
  fechaIncorporacion: string;
  clasesRealizadas: number;
  fechaUltimaClase: string;
  proximaClase: string;
  frecuenciaEntrenamiento: '1x por semana' | '2x por semana' | '3x por semana' | 'Intensivo (4x+)' | 'Ocasional';
  instalacionHabitual: string;
  estado: 'Activo' | 'Inactivo' | 'Pausado';
  tipo: 'Nuevo' | 'Recurrente';
  asistenciaPct: number;
  objetivosPrincipales: string[];
  observacionesGenerales: string;
}

export type EstadoVerificacion =
  | 'Pendiente de ambas partes'
  | 'Confirmado únicamente por el instructor'
  | 'Confirmado únicamente por el alumno'
  | 'Confirmado por ambas partes'
  | 'No realizado'
  | 'Inasistencia'
  | 'Reprogramado'
  | 'Discrepancia'
  | 'En revisión administrativa';

export type RespuestaInstructor =
  | 'Pendiente'
  | 'Sí, se realizó'
  | 'El alumno no asistió'
  | 'El instructor no pudo impartirla'
  | 'Fue reprogramada'
  | 'No se realizó por otro motivo'
  | 'Reportar incidencia';

export type RespuestaAlumno =
  | 'Pendiente'
  | 'Sí, recibí la clase'
  | 'No recibí la clase'
  | 'Fue reprogramada'
  | 'Reportar incidencia';

export interface ParticipanteAsistencia {
  participanteId: string;
  nombre: string;
  estado: 'Presente' | 'Ausente' | 'Llegada tardía' | 'Retiro anticipado';
  observaciones: string;
}

export interface RegistroConfirmacion {
  id: string;
  fechaHora: string;
  usuario: string;
  rol: 'Instructor' | 'Alumno (Simulado DEMO)' | 'Administración';
  respuesta: string;
  observaciones: string;
  estadoRevisionAdmin?: 'Sin incidencia' | 'Pendiente de revisión' | 'En revisión administrativa' | 'Resuelto';
}

export interface IncidenciaClase {
  id: string;
  fecha: string;
  motivo: string;
  detalles: string;
  estadoRevision: 'Pendiente de revisión' | 'En revisión administrativa' | 'Resuelto';
}

export interface NotificacionClase {
  id: string;
  sesionId: string;
  tipo:
    | 'Clase próxima'
    | 'Clase reprogramada'
    | 'Clase cancelada'
    | 'Confirmación pendiente'
    | 'Inasistencia registrada'
    | 'Discrepancia reportada';
  titulo: string;
  mensaje: string;
  fechaHora: string;
  leida: boolean;
  alumnoNombre: string;
}

export const TECNICAS_ENTRENAMIENTO = [
  'Saque',
  'Segundo saque',
  'Derecha',
  'Revés',
  'Volea',
  'Remate',
  'Devolución',
  'Precisión',
  'Consistencia',
  'Desplazamiento',
  'Juego de pies',
  'Posicionamiento',
  'Estrategia',
  'Coordinación',
  'Preparación competitiva',
] as const;

export interface SesionEntrenamiento {
  id: string;
  instructorId?: string;
  alumnoId: string;
  alumnoNombre: string;
  fecha: string;
  hora: string;
  tipoClase: 'Individual' | 'Pareja' | 'Grupal' | 'Competición' | 'Clínica' | 'Junior';
  instalacion: string;
  cancha: string;
  canchaReservadaValida?: boolean;
  duracionMin: number;
  servicioId?: string;
  servicioNombre?: string;
  reservaId?: string;
  codigoReserva?: string;
  comprobanteId?: string;
  nivelDeportivo?: string;
  participantesCantidad?: number;
  participantesNombres?: string[];
  objetivoSesion: string;
  ejerciciosRealizados: string;
  tecnicasPracticadas: string[];
  materialesUtilizados?: string;
  dificultadesIdentificadas: string;
  resultadosObservados: string;
  recomendacionesProxima: string;
  objetivosProximaSesion?: string;
  estadoReserva?: 'Confirmada' | 'Pendiente de confirmación' | 'Cancelada' | 'Reprogramada';
  estadoAsistencia: 'Asistió' | 'Ausente justificado' | 'Ausente sin aviso' | 'Pendiente';
  estadoRealizacion: 'Realizada' | 'Programada' | 'En curso' | 'Reprogramada' | 'Cancelada';
  estadoPago: 'Verificado' | 'Pendiente' | 'En recepción' | 'Exonerado';
  tarifa: number;
  confirmacionInstructor: boolean;
  confirmacionAlumno: boolean;
  respuestaInstructor?: RespuestaInstructor;
  respuestaAlumno?: RespuestaAlumno;
  estadoVerificacion?: EstadoVerificacion;
  asistenciaGrupal?: ParticipanteAsistencia[];
  historialConfirmaciones?: RegistroConfirmacion[];
  incidenciaReportada?: IncidenciaClase;
  motivoCancelacion?: string;
  resumenCompartido?: boolean;
  observaciones: string;
}

export const HABILIDADES_TECNICAS = [
  'Saque',
  'Segundo saque',
  'Derecha',
  'Revés',
  'Volea',
  'Remate',
  'Devolución',
  'Control de pelota',
  'Precisión',
  'Consistencia',
  'Desplazamiento',
  'Juego de pies',
  'Posicionamiento',
  'Estrategia',
  'Toma de decisiones',
] as const;

export type HabilidadTecnica = typeof HABILIDADES_TECNICAS[number];

export interface EvaluacionFisica {
  agilidad: number;
  coordinacion: number;
  equilibrio: number;
  resistenciaPractica: number;
  velocidadDesplazamiento: number;
  recuperacionEjercicios: number;
  observacionesFisicas: string;
}

export interface EvaluacionTecnica {
  id: string;
  alumnoId: string;
  fecha: string;
  evaluador: string;
  titulo: string;
  calificaciones: Record<string, number>;
  observacionesPorHabilidad: Record<string, string>;
  evaluacionFisica: EvaluacionFisica;
  fortalezas: string[];
  areasMejora: string[];
  recomendacionesGenerales: string;
}

export interface ObjetivoDeportivo {
  id: string;
  alumnoId: string;
  nombre: string;
  descripcion: string;
  habilidadRelacionada: string;
  nivelInicial: string;
  metaEsperada: string;
  fechaInicio: string;
  fechaEstimada: string;
  progresoPorcentaje: number;
  observaciones: string;
  estado: 'Pendiente' | 'En desarrollo' | 'Alcanzado' | 'Reprogramado';
}

export type CategoriaNota =
  | 'Observación técnica'
  | 'Progreso deportivo'
  | 'Dificultad identificada'
  | 'Objetivo de entrenamiento'
  | 'Recomendación'
  | 'Seguimiento de asistencia'
  | 'Preparación competitiva';

export interface NotaProgreso {
  id: string;
  alumnoId: string;
  alumnoNombre: string;
  fecha: string;
  hora: string;
  instructorNombre: string;
  claseId?: string;
  titulo: string;
  categoria: CategoriaNota;
  observacion: string;
  recomendacion: string;
  proximaAccion: string;
  visibilidad: 'Privada' | 'Compartida';
  archivada: boolean;
}

// Seed data generators
const getInitialAlumnos = (instructorId: string): AlumnoCRM[] => {
  const isCarlos = instructorId === 'inst_1';

  return isCarlos
    ? [
        {
          id: 'u_carlos',
          nombre: 'Carlos Mendoza',
          email: 'carlos.mendoza@email.com',
          telefono: '+507 6891-2244',
          fotoSeed: 'carlos',
          nivelInicial: 'Intermedio',
          nivelActual: 'Avanzado',
          categoria: 'Adultos Masc. Cat B',
          fechaIncorporacion: '2026-02-10',
          clasesRealizadas: 18,
          fechaUltimaClase: '2026-12-05',
          proximaClase: '2026-12-08 09:00',
          frecuenciaEntrenamiento: '2x por semana',
          instalacionHabitual: 'Sede Principal Tenis Club Panamá',
          estado: 'Activo',
          tipo: 'Recurrente',
          asistenciaPct: 96,
          objetivosPrincipales: [
            'Dominio del saque plano por encima de 140 km/h',
            'Subida a red y volea de transición',
          ],
          observacionesGenerales:
            'Jugador disciplinado, muy receptivo a correcciones biomecánicas. Mejoró significativamente el lanzamiento de bola.',
        },
        {
          id: 'u_diego',
          nombre: 'Diego Ramos',
          email: 'diego.ramos@email.com',
          telefono: '+507 6122-8819',
          fotoSeed: 'diego',
          nivelInicial: 'Principiante',
          nivelActual: 'Intermedio',
          categoria: 'Adultos Masc. Cat C',
          fechaIncorporacion: '2026-05-18',
          clasesRealizadas: 12,
          fechaUltimaClase: '2026-12-04',
          proximaClase: '2026-12-07 16:30',
          frecuenciaEntrenamiento: '1x por semana',
          instalacionHabitual: 'Sede Principal Tenis Club Panamá',
          estado: 'Activo',
          tipo: 'Recurrente',
          asistenciaPct: 92,
          objetivosPrincipales: [
            'Consistencia en peloteo de fondo (>15 bolas)',
            'Slice defensivo de revés',
          ],
          observacionesGenerales:
            'Gran fuerza de golpeo. Trabajando en la flexión de rodillas y desaceleración en desplazamientos laterales.',
        },
        {
          id: 'u_sofia',
          nombre: 'Sofía Morales',
          email: 'sofia.morales@email.com',
          telefono: '+507 6389-1100',
          fotoSeed: 'sofia',
          nivelInicial: 'Intermedio',
          nivelActual: 'Avanzado',
          categoria: 'Adultos Fem. Cat A',
          fechaIncorporacion: '2026-03-01',
          clasesRealizadas: 14,
          fechaUltimaClase: '2026-12-03',
          proximaClase: '2026-12-06 10:00',
          frecuenciaEntrenamiento: '2x por semana',
          instalacionHabitual: 'Sede Principal Tenis Club Panamá',
          estado: 'Activo',
          tipo: 'Recurrente',
          asistenciaPct: 100,
          objetivosPrincipales: [
            'Táctica de dobles: cobertura de pasillos',
            'Smash defensivo con retroceso cruzado',
          ],
          observacionesGenerales:
            'Excelente visión periférica y anticipación en red. Candidata fuerte para torneo interclubes.',
        },
        {
          id: 'u_valentina',
          nombre: 'Valentina Restrepo',
          email: 'valentina.restrepo@email.com',
          telefono: '+507 6711-4400',
          fotoSeed: 'valentina',
          nivelInicial: 'Avanzado',
          nivelActual: 'Competición',
          categoria: 'Juvenil Sub-18',
          fechaIncorporacion: '2026-08-14',
          clasesRealizadas: 8,
          fechaUltimaClase: '2026-12-02',
          proximaClase: '2026-12-09 15:00',
          frecuenciaEntrenamiento: 'Intensivo (4x+)',
          instalacionHabitual: 'Sede Principal Tenis Club Panamá',
          estado: 'Activo',
          tipo: 'Nuevo',
          asistenciaPct: 100,
          objetivosPrincipales: [
            'Segundo servicio con kick alto al revés rival',
            'Definición con derecha invertida',
          ],
          observacionesGenerales:
            'Talento de alto rendimiento. Enfoque prioritario en manejo de presión y puntos de quiebre.',
        },
        {
          id: 'u_mateo_jr',
          nombre: 'Mateo Fernández Jr.',
          email: 'padres.mateo@email.com',
          telefono: '+507 6299-1029',
          fotoSeed: 'mateo',
          nivelInicial: 'Iniciación',
          nivelActual: 'Principiante',
          categoria: 'Infantil Sub-12',
          fechaIncorporacion: '2026-10-05',
          clasesRealizadas: 6,
          fechaUltimaClase: '2026-11-30',
          proximaClase: '2026-12-06 08:00',
          frecuenciaEntrenamiento: '1x por semana',
          instalacionHabitual: 'Sede Club Balboa',
          estado: 'Activo',
          tipo: 'Nuevo',
          asistenciaPct: 83,
          objetivosPrincipales: [
            'Desarrollo de empuñadura continental',
            'Coordinación de pasos de ajuste',
          ],
          observacionesGenerales:
            'Entrenamiento formativo lúdico. Muestra excelente entusiasmo y coordinación motriz.',
        },
        {
          id: 'u_andres',
          nombre: 'Andrés Castillo',
          email: 'andres.castillo@email.com',
          telefono: '+507 6500-1123',
          fotoSeed: 'andres',
          nivelInicial: 'Intermedio',
          nivelActual: 'Intermedio',
          categoria: 'Adultos Masc. Cat C',
          fechaIncorporacion: '2026-04-12',
          clasesRealizadas: 10,
          fechaUltimaClase: '2026-10-15',
          proximaClase: 'Sin agendar',
          frecuenciaEntrenamiento: 'Ocasional',
          instalacionHabitual: 'Sede Principal Tenis Club Panamá',
          estado: 'Inactivo',
          tipo: 'Recurrente',
          asistenciaPct: 75,
          objetivosPrincipales: ['Regularidad de peloteo de fondo'],
          observacionesGenerales:
            'Pausa temporal por compromisos laborales. Contactar a inicios de enero para reactivación.',
        },
      ]
    : [
        {
          id: 'u_maria',
          nombre: 'María García',
          email: 'm.garcia@email.com',
          telefono: '+507 6455-3321',
          fotoSeed: 'maria',
          nivelInicial: 'Iniciación',
          nivelActual: 'Principiante',
          categoria: 'Adultos Fem.',
          fechaIncorporacion: '2026-06-01',
          clasesRealizadas: 14,
          fechaUltimaClase: '2026-12-04',
          proximaClase: '2026-12-08 10:00',
          frecuenciaEntrenamiento: '2x por semana',
          instalacionHabitual: 'Sede Principal Tenis Club Panamá',
          estado: 'Activo',
          tipo: 'Recurrente',
          asistenciaPct: 95,
          objetivosPrincipales: [
            'Derecha liftada consistente',
            'Saque básico con seguridad',
          ],
          observacionesGenerales:
            'Gran progreso técnico en el drive. Trabajar confianza al acercarse a la red.',
        },
        {
          id: 'u_javier',
          nombre: 'Javier López',
          email: 'javier.lopez@email.com',
          telefono: '+507 6902-1188',
          fotoSeed: 'javier',
          nivelInicial: 'Intermedio',
          nivelActual: 'Intermedio',
          categoria: 'Adultos Masc.',
          fechaIncorporacion: '2026-09-10',
          clasesRealizadas: 8,
          fechaUltimaClase: '2026-12-03',
          proximaClase: '2026-12-07 17:00',
          frecuenciaEntrenamiento: '1x por semana',
          instalacionHabitual: 'Sede Club Balboa',
          estado: 'Activo',
          tipo: 'Nuevo',
          asistenciaPct: 90,
          objetivosPrincipales: [
            'Revés a dos manos con transferencia de peso',
          ],
          observacionesGenerales:
            'Buen ritmo de juego. Ajustar el punto de impacto adelante.',
        },
        {
          id: 'u_laura',
          nombre: 'Laura Méndez',
          email: 'laura.m@email.com',
          telefono: '+507 6800-4499',
          fotoSeed: 'laura',
          nivelInicial: 'Iniciación',
          nivelActual: 'Principiante',
          categoria: 'Juvenil Sub-16',
          fechaIncorporacion: '2026-07-20',
          clasesRealizadas: 11,
          fechaUltimaClase: '2026-12-01',
          proximaClase: '2026-12-06 11:30',
          frecuenciaEntrenamiento: '2x por semana',
          instalacionHabitual: 'Sede Principal Tenis Club Panamá',
          estado: 'Activo',
          tipo: 'Recurrente',
          asistenciaPct: 100,
          objetivosPrincipales: [
            'Peloteo sostenido de 10 intercambios',
            'Juego de piernas dinámico',
          ],
          observacionesGenerales:
            'Excelente constancia. Avanzó al programa de perfeccionamiento.',
        },
      ];
};

// Helper to format YYYY-MM-DD relative to current local date
export const getRelativeDateStr = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper to determine whether a scheduled class timestamp is still upcoming or already elapsed
export const isSessionTimeElapsed = (fecha: string, hora: string): boolean => {
  try {
    const [y, m, d] = fecha.split('-').map(Number);
    const [hh, mm] = hora.split(':').map(Number);
    const sessionEnd = new Date(y, m - 1, d, hh, mm, 0);
    return new Date().getTime() >= sessionEnd.getTime();
  } catch {
    return false;
  }
};

// Deterministic verification classifier (never auto-resolves discrepancies)
export const computeEstadoVerificacion = (
  respInst: RespuestaInstructor = 'Pendiente',
  respAlum: RespuestaAlumno = 'Pendiente',
  estadoRealizacion: SesionEntrenamiento['estadoRealizacion'],
  estadoAsistencia: SesionEntrenamiento['estadoAsistencia'],
  hasIncidencia?: boolean
): EstadoVerificacion => {
  if (hasIncidencia || respInst === 'Reportar incidencia' || respAlum === 'Reportar incidencia') {
    if (
      (respInst === 'Sí, se realizó' && respAlum === 'No recibí la clase') ||
      (respInst === 'El alumno no asistió' && respAlum === 'Sí, recibí la clase')
    ) {
      return 'Discrepancia';
    }
    return 'En revisión administrativa';
  }

  // Contradiction checks
  if (
    (respInst === 'Sí, se realizó' && respAlum === 'No recibí la clase') ||
    (respInst === 'El alumno no asistió' && respAlum === 'Sí, recibí la clase') ||
    (respInst === 'El instructor no pudo impartirla' && respAlum === 'Sí, recibí la clase') ||
    (respInst === 'No se realizó por otro motivo' && respAlum === 'Sí, recibí la clase')
  ) {
    return 'Discrepancia';
  }

  if (respInst === 'El alumno no asistió' || estadoAsistencia === 'Ausente sin aviso') {
    return 'Inasistencia';
  }

  if (respInst === 'Fue reprogramada' || respAlum === 'Fue reprogramada' || estadoRealizacion === 'Reprogramada') {
    return 'Reprogramado';
  }

  if (
    respInst === 'El instructor no pudo impartirla' ||
    respInst === 'No se realizó por otro motivo' ||
    estadoRealizacion === 'Cancelada'
  ) {
    return 'No realizado';
  }

  const instYes = respInst === 'Sí, se realizó';
  const alumYes = respAlum === 'Sí, recibí la clase';

  if (instYes && alumYes) return 'Confirmado por ambas partes';
  if (instYes && !alumYes) return 'Confirmado únicamente por el instructor';
  if (!instYes && alumYes) return 'Confirmado únicamente por el alumno';

  return 'Pendiente de ambas partes';
};

export const normalizeSesion = (s: SesionEntrenamiento, instructorId: string): SesionEntrenamiento => {
  const respInst: RespuestaInstructor =
    s.respuestaInstructor ||
    (s.confirmacionInstructor && s.estadoRealizacion === 'Realizada'
      ? 'Sí, se realizó'
      : s.estadoAsistencia === 'Ausente sin aviso'
      ? 'El alumno no asistió'
      : s.estadoRealizacion === 'Reprogramada'
      ? 'Fue reprogramada'
      : 'Pendiente');

  const respAlum: RespuestaAlumno =
    s.respuestaAlumno ||
    (s.confirmacionAlumno && s.estadoRealizacion === 'Realizada' ? 'Sí, recibí la clase' : 'Pendiente');

  const estadoVerif =
    s.estadoVerificacion ||
    computeEstadoVerificacion(respInst, respAlum, s.estadoRealizacion, s.estadoAsistencia, Boolean(s.incidenciaReportada));

  return {
    ...s,
    instructorId: s.instructorId || instructorId,
    canchaReservadaValida: s.canchaReservadaValida !== undefined ? s.canchaReservadaValida : true,
    servicioId: s.servicioId || (s.tipoClase === 'Competición' ? 'srv_4' : s.tipoClase === 'Grupal' ? 'srv_3' : 'srv_1'),
    servicioNombre:
      s.servicioNombre ||
      (s.tipoClase === 'Competición'
        ? 'Entrenamiento competitivo'
        : s.tipoClase === 'Grupal'
        ? 'Clase grupal'
        : s.tipoClase === 'Junior'
        ? 'Entrenamiento juvenil'
        : 'Clase individual'),
    reservaId: s.reservaId || `res_${s.id}`,
    codigoReserva: s.codigoReserva || `TCP-${s.id.replace('ses_', '').toUpperCase()}`,
    nivelDeportivo: s.nivelDeportivo || 'Intermedio / Avanzado',
    participantesCantidad: s.participantesCantidad || (s.tipoClase === 'Grupal' ? 4 : s.tipoClase === 'Pareja' ? 2 : 1),
    participantesNombres: s.participantesNombres || [s.alumnoNombre],
    materialesUtilizados: s.materialesUtilizados || 'Canasta de pelotas presurizadas, conos delimitadores',
    objetivosProximaSesion: s.objetivosProximaSesion || s.recomendacionesProxima || 'Continuar progresión técnica',
    estadoReserva:
      s.estadoReserva ||
      (s.estadoRealizacion === 'Cancelada'
        ? 'Cancelada'
        : s.estadoRealizacion === 'Reprogramada'
        ? 'Reprogramada'
        : 'Confirmada'),
    respuestaInstructor: respInst,
    respuestaAlumno: respAlum,
    estadoVerificacion: estadoVerif,
    historialConfirmaciones: s.historialConfirmaciones || [
      ...(s.confirmacionInstructor
        ? [
            {
              id: `hc_${s.id}_i`,
              fechaHora: `${s.fecha} ${s.hora}`,
              usuario: instructorId === 'inst_1' ? 'Carlos Méndez (Coach)' : 'María Fernández (Senior)',
              rol: 'Instructor' as const,
              respuesta: respInst,
              observaciones: 'Registro inicial de confirmación del instructor.',
              estadoRevisionAdmin: 'Sin incidencia' as const,
            },
          ]
        : []),
      ...(s.confirmacionAlumno
        ? [
            {
              id: `hc_${s.id}_a`,
              fechaHora: `${s.fecha} ${s.hora}`,
              usuario: s.alumnoNombre,
              rol: 'Alumno (Simulado DEMO)' as const,
              respuesta: respAlum,
              observaciones: 'Conformidad registrada por el participante.',
              estadoRevisionAdmin: 'Sin incidencia' as const,
            },
          ]
        : []),
    ],
  };
};

const getInitialSesiones = (instructorId: string): SesionEntrenamiento[] => {
  const isCarlos = instructorId === 'inst_1';
  const today = getRelativeDateStr(0);
  const tomorrow = getRelativeDateStr(1);
  const plus2 = getRelativeDateStr(2);
  const plus4 = getRelativeDateStr(4);
  const plus8 = getRelativeDateStr(8);
  const yesterday = getRelativeDateStr(-1);
  const minus2 = getRelativeDateStr(-2);
  const minus3 = getRelativeDateStr(-3);
  const minus4 = getRelativeDateStr(-4);

  const raw: SesionEntrenamiento[] = isCarlos
    ? [
        // Future scheduled classes
        {
          id: 'ses_107',
          instructorId: 'inst_1',
          alumnoId: 'u_carlos',
          alumnoNombre: 'Carlos Mendoza',
          fecha: today,
          hora: '20:30',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 1 (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_cm_201',
          codigoReserva: 'TCP-RES-9901',
          comprobanteId: 'CMP-2026-001',
          nivelDeportivo: 'Avanzado',
          participantesCantidad: 1,
          participantesNombres: ['Carlos Mendoza'],
          objetivoSesion: 'Saque con slice abierto y primera volea de ataque en cancha iluminada',
          ejerciciosRealizados: '',
          tecnicasPracticadas: ['Saque', 'Volea', 'Posicionamiento'],
          materialesUtilizados: 'Canasta de pelotas, dianas de saque',
          dificultadesIdentificadas: '',
          resultadosObservados: '',
          recomendacionesProxima: 'Enfoque en apertura de ángulo al lado del iguales.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Pendiente',
          estadoRealizacion: 'Programada',
          estadoPago: 'Verificado',
          tarifa: 35.0,
          confirmacionInstructor: false,
          confirmacionAlumno: false,
          respuestaInstructor: 'Pendiente',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Pendiente de ambas partes',
          observaciones: 'Cancha reservada y pagada por alumno.',
        },
        {
          id: 'ses_108',
          instructorId: 'inst_1',
          alumnoId: 'u_diego',
          alumnoNombre: 'Diego Ramos',
          fecha: tomorrow,
          hora: '08:00',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 2 (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_8',
          servicioNombre: 'Perfeccionamiento de saque',
          reservaId: 'res_cm_102',
          codigoReserva: 'TCP-RES-9844',
          comprobanteId: 'CMP-2026-002',
          nivelDeportivo: 'Intermedio',
          participantesCantidad: 1,
          participantesNombres: ['Diego Ramos'],
          objetivoSesion: 'Biomecánica de lanzamiento de bola y segundo saque con efecto',
          ejerciciosRealizados: '',
          tecnicasPracticadas: ['Saque', 'Segundo saque', 'Coordinación'],
          dificultadesIdentificadas: '',
          resultadosObservados: '',
          recomendacionesProxima: '',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Pendiente',
          estadoRealizacion: 'Programada',
          estadoPago: 'Pendiente',
          tarifa: 40.0,
          confirmacionInstructor: false,
          confirmacionAlumno: false,
          respuestaInstructor: 'Pendiente',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Pendiente de ambas partes',
          observaciones: 'Comprobante BG pendiente de revisión en Mis comprobantes.',
        },
        {
          id: 'ses_109',
          instructorId: 'inst_1',
          alumnoId: 'u_sofia',
          alumnoNombre: 'Clínica Grupal Dobles (Sofía Morales y grupo)',
          fecha: plus2,
          hora: '09:00',
          tipoClase: 'Grupal',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Por asignar (Sin reserva válida)',
          canchaReservadaValida: false,
          duracionMin: 90,
          servicioId: 'srv_3',
          servicioNombre: 'Clase grupal',
          reservaId: 'res_cm_103',
          codigoReserva: 'TCP-RES-9850',
          comprobanteId: 'CMP-2026-003',
          nivelDeportivo: 'Intermedio / Avanzado',
          participantesCantidad: 4,
          participantesNombres: ['Sofía Morales', 'Carlos Mendoza', 'Diego Ramos', 'Lucía Castillo'],
          objetivoSesion: 'Cobertura de red en formación australiana y devolución cruzada',
          ejerciciosRealizados: '',
          tecnicasPracticadas: ['Devolución', 'Volea', 'Estrategia'],
          dificultadesIdentificadas: '',
          resultadosObservados: '',
          recomendacionesProxima: '',
          estadoReserva: 'Pendiente de confirmación',
          estadoAsistencia: 'Pendiente',
          estadoRealizacion: 'Programada',
          estadoPago: 'Pendiente',
          tarifa: 100.0,
          confirmacionInstructor: false,
          confirmacionAlumno: false,
          respuestaInstructor: 'Pendiente',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Pendiente de ambas partes',
          observaciones: 'Pendiente confirmar disponibilidad de pista por administración de sede.',
        },
        {
          id: 'ses_105',
          instructorId: 'inst_1',
          alumnoId: 'u_valentina',
          alumnoNombre: 'Valentina Restrepo',
          fecha: plus4,
          hora: '16:00',
          tipoClase: 'Competición',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha Central (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 90,
          servicioId: 'srv_4',
          servicioNombre: 'Entrenamiento competitivo',
          reservaId: 'res_cm_205',
          codigoReserva: 'TCP-RES-9915',
          nivelDeportivo: 'Competición',
          participantesCantidad: 1,
          participantesNombres: ['Valentina Restrepo'],
          objetivoSesion: 'Simulación de puntos de quiebre y ataque con derecha invertida',
          ejerciciosRealizados: '',
          tecnicasPracticadas: ['Derecha', 'Estrategia', 'Preparación competitiva'],
          dificultadesIdentificadas: '',
          resultadosObservados: '',
          recomendacionesProxima: '',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Pendiente',
          estadoRealizacion: 'Programada',
          estadoPago: 'Verificado',
          tarifa: 55.0,
          confirmacionInstructor: false,
          confirmacionAlumno: false,
          respuestaInstructor: 'Pendiente',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Pendiente de ambas partes',
          observaciones: 'Pista confirmada en sistema central.',
        },
        {
          id: 'ses_110',
          instructorId: 'inst_1',
          alumnoId: 'u_mateo_jr',
          alumnoNombre: 'Mateo Fernández Jr.',
          fecha: plus8,
          hora: '16:30',
          tipoClase: 'Junior',
          instalacion: 'Sede Club Balboa',
          cancha: 'Cancha 1 (Dura)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_6',
          servicioNombre: 'Entrenamiento juvenil',
          reservaId: 'res_cm_208',
          codigoReserva: 'TCP-RES-9922',
          nivelDeportivo: 'Principiante',
          participantesCantidad: 1,
          participantesNombres: ['Mateo Fernández Jr.'],
          objetivoSesion: 'Coordinación ojo-mano y empuñadura continental en volea',
          ejerciciosRealizados: '',
          tecnicasPracticadas: ['Coordinación', 'Volea', 'Juego de pies'],
          dificultadesIdentificadas: '',
          resultadosObservados: '',
          recomendacionesProxima: '',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Pendiente',
          estadoRealizacion: 'Programada',
          estadoPago: 'Pendiente',
          tarifa: 35.0,
          confirmacionInstructor: false,
          confirmacionAlumno: false,
          respuestaInstructor: 'Pendiente',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Pendiente de ambas partes',
          observaciones: 'Traer pelotas punto verde ITF.',
        },

        // Past-due / Pending Verification & Discrepancy & Group Attendance records
        {
          id: 'ses_111',
          instructorId: 'inst_1',
          alumnoId: 'u_carlos',
          alumnoNombre: 'Carlos Mendoza',
          fecha: yesterday,
          hora: '07:30',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 1 (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_cm_190',
          codigoReserva: 'TCP-RES-9870',
          nivelDeportivo: 'Avanzado',
          participantesCantidad: 1,
          participantesNombres: ['Carlos Mendoza'],
          objetivoSesion: 'Control de profundidad en derecha cruzada bajo presión',
          ejerciciosRealizados: 'Drills cruzados de 20 pelotas y definición paralela.',
          tecnicasPracticadas: ['Derecha', 'Consistencia', 'Precisión'],
          materialesUtilizados: 'Canasta de pelotas, conos en zonas profundas',
          dificultadesIdentificadas: 'Ligera pérdida de altura en bolas rápidas al revés.',
          resultadosObservados: '82% de pelotas superando línea de servicio.',
          recomendacionesProxima: 'Incorporar subida a la red tras bola corta.',
          objetivosProximaSesion: 'Transición y volea de bloqueo.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Asistió',
          estadoRealizacion: 'Realizada',
          estadoPago: 'Verificado',
          tarifa: 35.0,
          confirmacionInstructor: true,
          confirmacionAlumno: false,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Confirmado únicamente por el instructor',
          observaciones: 'Clase impartida normalmente; falta confirmación del alumno.',
        },
        {
          id: 'ses_112',
          instructorId: 'inst_1',
          alumnoId: 'u_sofia',
          alumnoNombre: 'Grupo Interclubes (4 jugadores)',
          fecha: minus2,
          hora: '18:00',
          tipoClase: 'Grupal',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 2 (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 90,
          servicioId: 'srv_3',
          servicioNombre: 'Clase grupal',
          reservaId: 'res_cm_182',
          codigoReserva: 'TCP-RES-9861',
          nivelDeportivo: 'Intermedio / Avanzado',
          participantesCantidad: 4,
          participantesNombres: ['Sofía Morales', 'Carlos Mendoza', 'Diego Ramos', 'Valentina Restrepo'],
          objetivoSesion: 'Táctica de dobles: señales, formación I y cobertura de pasillo',
          ejerciciosRealizados: 'Rotaciones en malla, devolución al cuerpo del servidor y tie-breaks.',
          tecnicasPracticadas: ['Estrategia', 'Volea', 'Devolución', 'Posicionamiento'],
          materialesUtilizados: '40 pelotas de torneo, bandas de delimitación',
          dificultadesIdentificadas: 'Dudas en cruce tras segundo servicio.',
          resultadosObservados: 'Buena coordinación en la red durante el último set.',
          recomendacionesProxima: 'Practicar globos defensivos por encima del jugador de red.',
          objetivosProximaSesion: 'Globo defensivo y cambio de posiciones.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Asistió',
          estadoRealizacion: 'Realizada',
          estadoPago: 'Verificado',
          tarifa: 100.0,
          confirmacionInstructor: true,
          confirmacionAlumno: true,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'Sí, recibí la clase',
          estadoVerificacion: 'Confirmado por ambas partes',
          asistenciaGrupal: [
            { participanteId: 'u_sofia', nombre: 'Sofía Morales', estado: 'Presente', observaciones: 'Puntual y activa' },
            { participanteId: 'u_carlos', nombre: 'Carlos Mendoza', estado: 'Presente', observaciones: 'Excelente intensidad' },
            { participanteId: 'u_diego', nombre: 'Diego Ramos', estado: 'Llegada tardía', observaciones: 'Llegó 10 min tarde por tráfico' },
            { participanteId: 'u_valentina', nombre: 'Valentina Restrepo', estado: 'Ausente', observaciones: 'Avisó por compromiso universitario' },
          ],
          observaciones: 'Asistencia grupal del 75% (3 presentes/tardíos de 4 inscritos).',
        },
        {
          id: 'ses_113',
          instructorId: 'inst_1',
          alumnoId: 'u_andres',
          alumnoNombre: 'Andrés Castillo',
          fecha: minus3,
          hora: '17:00',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 3 (Dura)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_cm_175',
          codigoReserva: 'TCP-RES-9833',
          nivelDeportivo: 'Intermedio',
          participantesCantidad: 1,
          participantesNombres: ['Andrés Castillo'],
          objetivoSesion: 'Repaso técnico de revés y saque de consistencia',
          ejerciciosRealizados: 'Calentamiento en cancha y peloteo cruzado.',
          tecnicasPracticadas: ['Revés', 'Saque'],
          dificultadesIdentificadas: 'Horario acortado por confusión de confirmación.',
          resultadosObservados: 'Discrepancia abierta para revisión.',
          recomendacionesProxima: 'Aclarar horario por chat oficial.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Pendiente',
          estadoRealizacion: 'Programada',
          estadoPago: 'Pendiente',
          tarifa: 35.0,
          confirmacionInstructor: true,
          confirmacionAlumno: false,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'No recibí la clase',
          estadoVerificacion: 'Discrepancia',
          incidenciaReportada: {
            id: 'INC-2026-014',
            fecha: minus3,
            motivo: 'Respuestas contradictorias sobre la realización del servicio',
            detalles:
              'El instructor indicó "Sí, se realizó", mientras que el alumno reportó "No recibí la clase" alegando llegada tardía por lluvia en el sector.',
            estadoRevision: 'En revisión administrativa',
          },
          historialConfirmaciones: [
            {
              id: 'hc_113_1',
              fechaHora: `${minus3} 18:10`,
              usuario: 'Carlos Méndez (Coach)',
              rol: 'Instructor',
              respuesta: 'Sí, se realizó',
              observaciones: 'El instructor estuvo en cancha; se impartió práctica parcial antes de llovizna.',
              estadoRevisionAdmin: 'En revisión administrativa',
            },
            {
              id: 'hc_113_2',
              fechaHora: `${minus3} 19:25`,
              usuario: 'Andrés Castillo',
              rol: 'Alumno (Simulado DEMO)',
              respuesta: 'No recibí la clase',
              observaciones: 'Considera que no se completó la sesión por llovizna al minuto 15.',
              estadoRevisionAdmin: 'En revisión administrativa',
            },
          ],
          observaciones: 'Caso en revisión administrativa. No resuelto automáticamente.',
        },
        {
          id: 'ses_114',
          instructorId: 'inst_1',
          alumnoId: 'u_diego',
          alumnoNombre: 'Diego Ramos',
          fecha: minus4,
          hora: '07:00',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 1 (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_cm_170',
          codigoReserva: 'TCP-RES-9820',
          nivelDeportivo: 'Intermedio',
          participantesCantidad: 1,
          participantesNombres: ['Diego Ramos'],
          objetivoSesion: 'Trabajo de devolución de saque rápido',
          ejerciciosRealizados: '',
          tecnicasPracticadas: ['Devolución'],
          dificultadesIdentificadas: 'Alumno no se presentó a la sesión programada.',
          resultadosObservados: 'Inasistencia sin aviso previo.',
          recomendacionesProxima: 'Recordar política de cancelación de 12 horas.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Ausente sin aviso',
          estadoRealizacion: 'Cancelada',
          estadoPago: 'Verificado',
          tarifa: 35.0,
          confirmacionInstructor: true,
          confirmacionAlumno: false,
          respuestaInstructor: 'El alumno no asistió',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Inasistencia',
          observaciones: 'Inasistencia registrada tras 20 min de espera en pista.',
        },

        // Existing completed sessions from prior seeds
        {
          id: 'ses_101',
          instructorId: 'inst_1',
          alumnoId: 'u_carlos',
          alumnoNombre: 'Carlos Mendoza',
          fecha: '2026-12-05',
          hora: '16:00',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 1 (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_cm_101',
          codigoReserva: 'TCP-RES-9812',
          comprobanteId: 'CMP-2026-001',
          nivelDeportivo: 'Avanzado',
          participantesCantidad: 1,
          participantesNombres: ['Carlos Mendoza'],
          objetivoSesion: 'Perfeccionamiento de saque plano y colocación a la T',
          ejerciciosRealizados: 'Series de 25 saques con diana en esquinas, drills de saque y primera bola de ataque.',
          tecnicasPracticadas: ['Saque', 'Derecha', 'Posicionamiento'],
          materialesUtilizados: 'Canasta Wilson, conos de zona T, radar de velocidad',
          dificultadesIdentificadas: 'Lanzamiento de bola ligeramente retrasado en el primer set de saques.',
          resultadosObservados: 'Efectividad del 68% en primeros servicios, velocidad sostenida y mejor soltura de hombro.',
          recomendacionesProxima: 'Iniciar la siguiente sesión con saque con slice hacia el lado del iguales.',
          objetivosProximaSesion: 'Aumentar porcentaje de primer saque al 72%.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Asistió',
          estadoRealizacion: 'Realizada',
          estadoPago: 'Verificado',
          tarifa: 35.0,
          confirmacionInstructor: true,
          confirmacionAlumno: true,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'Sí, recibí la clase',
          estadoVerificacion: 'Confirmado por ambas partes',
          resumenCompartido: true,
          observaciones: 'Sesión muy productiva. Alumno mostró gran concentración.',
        },
        {
          id: 'ses_102',
          instructorId: 'inst_1',
          alumnoId: 'u_diego',
          alumnoNombre: 'Diego Ramos',
          fecha: '2026-12-04',
          hora: '17:30',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 3 (Dura)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_cm_165',
          codigoReserva: 'TCP-RES-9808',
          nivelDeportivo: 'Intermedio',
          participantesCantidad: 1,
          participantesNombres: ['Diego Ramos'],
          objetivoSesion: 'Slice defensivo y recuperación tras bola angulada',
          ejerciciosRealizados: 'Drills de carrera lateral, corte de revés hacia el fondo y retorno al centro.',
          tecnicasPracticadas: ['Revés', 'Desplazamiento', 'Juego de pies'],
          materialesUtilizados: 'Escalera de agilidad, 30 pelotas presurizadas',
          dificultadesIdentificadas: 'Tendencia a elevarse antes de terminar el golpe cortado.',
          resultadosObservados: 'Mayor control de trayectoria baja, bolas rozando la faja de la red.',
          recomendacionesProxima: 'Repetir trabajo de apoyo de talón a punta en el freno lateral.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Asistió',
          estadoRealizacion: 'Realizada',
          estadoPago: 'Verificado',
          tarifa: 35.0,
          confirmacionInstructor: true,
          confirmacionAlumno: true,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'Sí, recibí la clase',
          estadoVerificacion: 'Confirmado por ambas partes',
          observaciones: 'Se le facilitó video resumen vía mensaje.',
        },
        {
          id: 'ses_103',
          instructorId: 'inst_1',
          alumnoId: 'u_sofia',
          alumnoNombre: 'Sofía Morales',
          fecha: '2026-12-03',
          hora: '09:00',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha Central (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_cm_160',
          codigoReserva: 'TCP-RES-9802',
          nivelDeportivo: 'Avanzado',
          participantesCantidad: 1,
          participantesNombres: ['Sofía Morales'],
          objetivoSesion: 'Transición a la red y volea amortiguada',
          ejerciciosRealizados: 'Aproximación con revés cortado + volea de bloqueo + definición con smash.',
          tecnicasPracticadas: ['Volea', 'Remate', 'Estrategia'],
          dificultadesIdentificadas: 'Cierre de muñeca prematuro en voleas bajas.',
          resultadosObservados: 'Sensación de toque excelente, 80% de voleas cortas exitosas.',
          recomendacionesProxima: 'Simulación de dobles con situaciones de 30-30 y punto de oro.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Asistió',
          estadoRealizacion: 'Realizada',
          estadoPago: 'Verificado',
          tarifa: 35.0,
          confirmacionInstructor: true,
          confirmacionAlumno: true,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'Sí, recibí la clase',
          estadoVerificacion: 'Confirmado por ambas partes',
          observaciones: 'Preparación para torneo interclubes en curso.',
        },
        {
          id: 'ses_104',
          instructorId: 'inst_1',
          alumnoId: 'u_valentina',
          alumnoNombre: 'Valentina Restrepo',
          fecha: '2026-12-02',
          hora: '15:30',
          tipoClase: 'Competición',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 2 (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 90,
          servicioId: 'srv_4',
          servicioNombre: 'Entrenamiento competitivo',
          reservaId: 'res_cm_104',
          codigoReserva: 'TCP-RES-9801',
          comprobanteId: 'CMP-2026-004',
          nivelDeportivo: 'Competición',
          participantesCantidad: 1,
          participantesNombres: ['Valentina Restrepo'],
          objetivoSesion: 'Patrones de apertura cruzada y definición con derecha invertida',
          ejerciciosRealizados: 'Match-play simulado con reglas de puntuación bajo presión.',
          tecnicasPracticadas: ['Derecha', 'Estrategia', 'Preparación competitiva'],
          dificultadesIdentificadas: 'Aceleración excesiva en bolas cómodas a media cancha.',
          resultadosObservados: 'Gran consistencia cuando mantiene la paciencia en 4 o más golpes.',
          recomendacionesProxima: 'Trabajar servicio kick con diana en esquina exterior.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Asistió',
          estadoRealizacion: 'Realizada',
          estadoPago: 'Verificado',
          tarifa: 55.0,
          confirmacionInstructor: true,
          confirmacionAlumno: true,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'Sí, recibí la clase',
          estadoVerificacion: 'Confirmado por ambas partes',
          observaciones: 'Ritmo competitivo de primer nivel.',
        },
        {
          id: 'ses_106',
          instructorId: 'inst_1',
          alumnoId: 'u_mateo_jr',
          alumnoNombre: 'Mateo Fernández Jr.',
          fecha: '2026-11-28',
          hora: '08:30',
          tipoClase: 'Junior',
          instalacion: 'Sede Club Balboa',
          cancha: 'Cancha 1 (Dura)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_6',
          servicioNombre: 'Entrenamiento juvenil',
          reservaId: 'res_cm_150',
          codigoReserva: 'TCP-RES-9788',
          nivelDeportivo: 'Principiante',
          participantesCantidad: 1,
          participantesNombres: ['Mateo Fernández Jr.'],
          objetivoSesion: 'Juego de pies y peloteo continuo en mini-tenis',
          ejerciciosRealizados: 'Carreras con escalera de coordinación, peloteo con pelotas naranja ITF.',
          tecnicasPracticadas: ['Consistencia', 'Juego de pies'],
          dificultadesIdentificadas: 'Distracción en ejercicios largos.',
          resultadosObservados: 'Logró récord de 18 intercambios sin fallar.',
          recomendacionesProxima: 'Mantener dinámicas de 10 a 12 minutos para sostener atención.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Asistió',
          estadoRealizacion: 'Realizada',
          estadoPago: 'Verificado',
          tarifa: 25.0,
          confirmacionInstructor: true,
          confirmacionAlumno: true,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'Sí, recibí la clase',
          estadoVerificacion: 'Confirmado por ambas partes',
          observaciones: 'Excelente energía.',
        },
      ]
    : [
        // María Fernández (inst_2) isolated sessions
        {
          id: 'ses_m2',
          instructorId: 'inst_2',
          alumnoId: 'u_maria',
          alumnoNombre: 'María García',
          fecha: today,
          hora: '20:00',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 2 (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_mf_201',
          codigoReserva: 'TCP-RES-7801',
          comprobanteId: 'CMP-MF-01',
          nivelDeportivo: 'Principiante',
          participantesCantidad: 1,
          participantesNombres: ['María García'],
          objetivoSesion: 'Continuidad de derecha liftada y preparación de hombros',
          ejerciciosRealizados: '',
          tecnicasPracticadas: ['Derecha', 'Consistencia'],
          dificultadesIdentificadas: '',
          resultadosObservados: '',
          recomendacionesProxima: '',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Pendiente',
          estadoRealizacion: 'Programada',
          estadoPago: 'Verificado',
          tarifa: 30.0,
          confirmacionInstructor: false,
          confirmacionAlumno: false,
          respuestaInstructor: 'Pendiente',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Pendiente de ambas partes',
          observaciones: 'Reserva confirmada por sede.',
        },
        {
          id: 'ses_m3',
          instructorId: 'inst_2',
          alumnoId: 'u_javier',
          alumnoNombre: 'Javier López',
          fecha: tomorrow,
          hora: '16:30',
          tipoClase: 'Pareja',
          instalacion: 'Sede Club Balboa',
          cancha: 'Cancha 1 (Dura)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_2',
          servicioNombre: 'Clase en pareja',
          reservaId: 'res_mf_102',
          codigoReserva: 'TCP-RES-7722',
          comprobanteId: 'CMP-MF-02',
          nivelDeportivo: 'Intermedio',
          participantesCantidad: 2,
          participantesNombres: ['Javier López', 'Laura Méndez'],
          objetivoSesion: 'Revés a dos manos con transferencia de peso',
          ejerciciosRealizados: '',
          tecnicasPracticadas: ['Revés', 'Posicionamiento'],
          dificultadesIdentificadas: '',
          resultadosObservados: '',
          recomendacionesProxima: '',
          estadoReserva: 'Pendiente de confirmación',
          estadoAsistencia: 'Pendiente',
          estadoRealizacion: 'Programada',
          estadoPago: 'Pendiente',
          tarifa: 44.0,
          confirmacionInstructor: false,
          confirmacionAlumno: false,
          respuestaInstructor: 'Pendiente',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Pendiente de ambas partes',
          observaciones: 'Comprobante de transferencia pendiente.',
        },
        {
          id: 'ses_m4',
          instructorId: 'inst_2',
          alumnoId: 'u_laura',
          alumnoNombre: 'Laura Méndez',
          fecha: yesterday,
          hora: '11:30',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 3 (Dura)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_mf_188',
          codigoReserva: 'TCP-RES-7750',
          nivelDeportivo: 'Principiante',
          participantesCantidad: 1,
          participantesNombres: ['Laura Méndez'],
          objetivoSesion: 'Juego de piernas dinámico y peloteo de 10 intercambios',
          ejerciciosRealizados: 'Canasta de ajuste lateral + peloteo dirigido.',
          tecnicasPracticadas: ['Juego de pies', 'Consistencia'],
          dificultadesIdentificadas: 'Leve rigidez en tobillos al frenar.',
          resultadosObservados: 'Logró 14 intercambios consecutivos.',
          recomendacionesProxima: 'Introducir volea frontal.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Asistió',
          estadoRealizacion: 'Realizada',
          estadoPago: 'Verificado',
          tarifa: 30.0,
          confirmacionInstructor: true,
          confirmacionAlumno: false,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'Pendiente',
          estadoVerificacion: 'Confirmado únicamente por el instructor',
          observaciones: 'Pendiente conformidad de la alumna.',
        },
        {
          id: 'ses_m1',
          instructorId: 'inst_2',
          alumnoId: 'u_maria',
          alumnoNombre: 'María García',
          fecha: '2026-12-04',
          hora: '10:00',
          tipoClase: 'Individual',
          instalacion: 'Sede Principal Tenis Club Panamá',
          cancha: 'Cancha 2 (Arcilla)',
          canchaReservadaValida: true,
          duracionMin: 60,
          servicioId: 'srv_1',
          servicioNombre: 'Clase individual',
          reservaId: 'res_mf_101',
          codigoReserva: 'TCP-RES-7710',
          comprobanteId: 'CMP-MF-01',
          nivelDeportivo: 'Principiante',
          participantesCantidad: 1,
          participantesNombres: ['María García'],
          objetivoSesion: 'Terminación del golpe de derecha sobre el hombro',
          ejerciciosRealizados: 'Canasta estática, luego dinámica desde fondo de pista.',
          tecnicasPracticadas: ['Derecha', 'Posicionamiento'],
          dificultadesIdentificadas: 'Frenado brusco antes de impactar.',
          resultadosObservados: 'Aumento del 25% en profundidad de bola.',
          recomendacionesProxima: 'Iniciar revés cruzado.',
          estadoReserva: 'Confirmada',
          estadoAsistencia: 'Asistió',
          estadoRealizacion: 'Realizada',
          estadoPago: 'Verificado',
          tarifa: 30.0,
          confirmacionInstructor: true,
          confirmacionAlumno: true,
          respuestaInstructor: 'Sí, se realizó',
          respuestaAlumno: 'Sí, recibí la clase',
          estadoVerificacion: 'Confirmado por ambas partes',
          observaciones: 'Sesión excelente.',
        },
      ];

  return raw.map((s) => normalizeSesion(s, instructorId));
};

const getInitialNotificaciones = (instructorId: string): NotificacionClase[] => {
  const isCarlos = instructorId === 'inst_1';
  const today = getRelativeDateStr(0);
  const yesterday = getRelativeDateStr(-1);
  const minus3 = getRelativeDateStr(-3);

  return isCarlos
    ? [
        {
          id: 'notif_1',
          sesionId: 'ses_107',
          tipo: 'Clase próxima',
          titulo: 'Clase próxima hoy a las 20:30',
          mensaje: 'Carlos Mendoza tiene confirmada Cancha 1 (Arcilla) en Sede Principal TCP.',
          fechaHora: `${today} 08:00`,
          leida: false,
          alumnoNombre: 'Carlos Mendoza',
        },
        {
          id: 'notif_2',
          sesionId: 'ses_111',
          tipo: 'Confirmación pendiente',
          titulo: 'Confirmación bilateral pendiente',
          mensaje: 'La sesión con Carlos Mendoza fue confirmada por ti, pero aún falta la conformidad del alumno.',
          fechaHora: `${yesterday} 09:00`,
          leida: false,
          alumnoNombre: 'Carlos Mendoza',
        },
        {
          id: 'notif_3',
          sesionId: 'ses_113',
          tipo: 'Discrepancia reportada',
          titulo: 'Incidencia por discrepancia de clase',
          mensaje: 'Andrés Castillo reportó "No recibí la clase" frente a tu confirmación de realización. Caso en revisión administrativa.',
          fechaHora: `${minus3} 19:30`,
          leida: false,
          alumnoNombre: 'Andrés Castillo',
        },
        {
          id: 'notif_4',
          sesionId: 'ses_114',
          tipo: 'Inasistencia registrada',
          titulo: 'Inasistencia sin aviso de Diego Ramos',
          mensaje: 'Se registró ausencia sin aviso en la sesión matutina del 07:00 en Cancha 1.',
          fechaHora: `${getRelativeDateStr(-4)} 07:30`,
          leida: true,
          alumnoNombre: 'Diego Ramos',
        },
      ]
    : [
        {
          id: 'notif_m1',
          sesionId: 'ses_m2',
          tipo: 'Clase próxima',
          titulo: 'Clase próxima hoy a las 20:00',
          mensaje: 'María García confirmada en Cancha 2 (Arcilla).',
          fechaHora: `${today} 09:00`,
          leida: false,
          alumnoNombre: 'María García',
        },
        {
          id: 'notif_m2',
          sesionId: 'ses_m4',
          tipo: 'Confirmación pendiente',
          titulo: 'Esperando conformidad de Laura Méndez',
          mensaje: 'Confirmaste la sesión de ayer; la alumna aún no ha enviado su respuesta.',
          fechaHora: `${yesterday} 13:00`,
          leida: false,
          alumnoNombre: 'Laura Méndez',
        },
      ];
};

const getInitialEvaluaciones = (instructorId: string): EvaluacionTecnica[] => {
  const isCarlos = instructorId === 'inst_1';

  return isCarlos
    ? [
        {
          id: 'eval_carlos_ini',
          alumnoId: 'u_carlos',
          fecha: '2026-03-15',
          evaluador: 'Carlos Méndez (Coach)',
          titulo: 'Evaluación Técnica Inicial - Diagnóstico de Ingreso',
          calificaciones: {
            'Saque': 5.5,
            'Segundo saque': 4.5,
            'Derecha': 6.5,
            'Revés': 5.0,
            'Volea': 5.0,
            'Remate': 5.5,
            'Devolución': 5.0,
            'Control de pelota': 6.0,
            'Precisión': 5.5,
            'Consistencia': 5.5,
            'Desplazamiento': 6.0,
            'Juego de pies': 5.5,
            'Posicionamiento': 6.0,
            'Estrategia': 5.0,
            'Toma de decisiones': 5.5,
          },
          observacionesPorHabilidad: {
            'Saque': 'Lanzamiento inestable, empuñadura semi-eastern inadecuada.',
            'Derecha': 'Buen punto de impacto natural con topspin moderado.',
            'Revés': 'Poco uso del cuerpo en la terminación a dos manos.',
            'Volea': 'Mano blanda en el impacto, tiende a columpiar.',
          },
          evaluacionFisica: {
            agilidad: 6.5,
            coordinacion: 6.0,
            equilibrio: 6.5,
            resistenciaPractica: 7.0,
            velocidadDesplazamiento: 6.5,
            recuperacionEjercicios: 6.5,
            observacionesFisicas: 'Buena base atlética general. Necesita agilidad en los primeros dos pasos de arranque.',
          },
          fortalezas: ['Fuerza en golpe de derecha', 'Resistencia aeróbica'],
          areasMejora: ['Biomecánica de saque', 'Volea de transición', 'Revés profundo'],
          recomendacionesGenerales: 'Plan enfocado en corregir empuñadura continental y servicio plano.',
        },
        {
          id: 'eval_carlos_act',
          alumnoId: 'u_carlos',
          fecha: '2026-12-01',
          evaluador: 'Carlos Méndez (Coach)',
          titulo: 'Evaluación Técnica Trimestral Q4 - Consolidación Avanzada',
          calificaciones: {
            'Saque': 8.5,
            'Segundo saque': 7.5,
            'Derecha': 8.5,
            'Revés': 7.5,
            'Volea': 7.5,
            'Remate': 8.0,
            'Devolución': 7.5,
            'Control de pelota': 8.5,
            'Precisión': 8.0,
            'Consistencia': 8.5,
            'Desplazamiento': 8.0,
            'Juego de pies': 8.0,
            'Posicionamiento': 8.5,
            'Estrategia': 8.0,
            'Toma de decisiones': 8.0,
          },
          observacionesPorHabilidad: {
            'Saque': 'Saque plano potente y segundo saque con slice seguro.',
            'Derecha': 'Topspin agresivo y gran profundidad a las esquinas.',
            'Revés': 'Aceleración fluida con ambos brazos, excelente control cruzado.',
            'Volea': 'Firmeza de muñeca y bloqueo sólido en la red.',
          },
          evaluacionFisica: {
            agilidad: 8.5,
            coordinacion: 8.5,
            equilibrio: 8.0,
            resistenciaPractica: 8.5,
            velocidadDesplazamiento: 8.0,
            recuperacionEjercicios: 8.5,
            observacionesFisicas: 'Excelente respuesta en sprints cortos y cambios de dirección.',
          },
          fortalezas: ['Primer servicio por encima de 145 km/h', 'Derecha dominante', 'Consistencia de fondo'],
          areasMejora: ['Manejo de presión en puntos decisivos', 'Volea amortiguada'],
          recomendacionesGenerales: 'Listo para competir en categoría B y torneos de fin de año.',
        },
        {
          id: 'eval_diego_act',
          alumnoId: 'u_diego',
          fecha: '2026-11-15',
          evaluador: 'Carlos Méndez (Coach)',
          titulo: 'Evaluación de Progreso Semestral',
          calificaciones: {
            'Saque': 6.5,
            'Segundo saque': 5.5,
            'Derecha': 7.5,
            'Revés': 6.0,
            'Volea': 6.0,
            'Remate': 6.5,
            'Devolución': 6.0,
            'Control de pelota': 7.0,
            'Precisión': 6.5,
            'Consistencia': 7.0,
            'Desplazamiento': 6.5,
            'Juego de pies': 6.0,
            'Posicionamiento': 6.5,
            'Estrategia': 6.5,
            'Toma de decisiones': 6.0,
          },
          observacionesPorHabilidad: {
            'Derecha': 'Golpe muy pesado con gran efecto liftado.',
            'Revés': 'Mejorando el slice para ganar tiempo al defender.',
          },
          evaluacionFisica: {
            agilidad: 7.0,
            coordinacion: 6.5,
            equilibrio: 6.5,
            resistenciaPractica: 7.5,
            velocidadDesplazamiento: 6.5,
            recuperacionEjercicios: 7.0,
            observacionesFisicas: 'Buena potencia muscular en piernas.',
          },
          fortalezas: ['Potencia en derecha', 'Resistencia física'],
          areasMejora: ['Juego de pies en bolas cortas', 'Segundo saque con efecto'],
          recomendacionesGenerales: 'Intensificar ejercicios de coordinación y pasos de aproximación.',
        },
      ]
    : [
        {
          id: 'eval_maria_act',
          alumnoId: 'u_maria',
          fecha: '2026-11-20',
          evaluador: 'María Fernández (Senior)',
          titulo: 'Evaluación Formativa Intermedia',
          calificaciones: {
            'Saque': 6.0,
            'Segundo saque': 5.5,
            'Derecha': 7.0,
            'Revés': 6.0,
            'Volea': 5.5,
            'Remate': 5.5,
            'Devolución': 6.0,
            'Control de pelota': 7.0,
            'Precisión': 6.5,
            'Consistencia': 7.0,
            'Desplazamiento': 6.5,
            'Juego de pies': 6.5,
            'Posicionamiento': 6.5,
            'Estrategia': 6.0,
            'Toma de decisiones': 6.0,
          },
          observacionesPorHabilidad: {
            'Derecha': 'Gran control y buena trayectoria parabólica.',
          },
          evaluacionFisica: {
            agilidad: 6.5,
            coordinacion: 7.0,
            equilibrio: 6.5,
            resistenciaPractica: 7.0,
            velocidadDesplazamiento: 6.5,
            recuperacionEjercicios: 7.0,
            observacionesFisicas: 'Evolución constante.',
          },
          fortalezas: ['Paciencia en peloteo', 'Receptividad'],
          areasMejora: ['Volea de reflejo', 'Segundo servicio'],
          recomendacionesGenerales: 'Continuar con el plan de 2 sesiones semanales.',
        },
      ];
};

const getInitialObjetivos = (instructorId: string): ObjetivoDeportivo[] => {
  const isCarlos = instructorId === 'inst_1';

  return isCarlos
    ? [
        {
          id: 'obj_1',
          alumnoId: 'u_carlos',
          nombre: 'Efectividad de Primer Saque > 65%',
          descripcion: 'Lograr una tasa de acierto superior al 65% en situaciones de puntos reales con velocidad mayor a 140 km/h.',
          habilidadRelacionada: 'Saque',
          nivelInicial: '45% acierto (5.5/10)',
          metaEsperada: '68% acierto comprobado (8.5/10)',
          fechaInicio: '2026-04-01',
          fechaEstimada: '2026-12-15',
          progresoPorcentaje: 92,
          observaciones: 'Evaluación del 1 de Dic registró 68% en match-play de práctica.',
          estado: 'Alcanzado',
        },
        {
          id: 'obj_2',
          alumnoId: 'u_carlos',
          nombre: 'Volea de Transición con Acompañamiento',
          descripcion: 'Definir 7 de cada 10 subidas a la red con volea profunda o cortada sin cometer error no forzado.',
          habilidadRelacionada: 'Volea',
          nivelInicial: '5.0 / 10',
          metaEsperada: '8.0 / 10',
          fechaInicio: '2026-08-15',
          fechaEstimada: '2027-01-30',
          progresoPorcentaje: 75,
          observaciones: 'Mejoró la firmeza de la muñeca. Falta afianzar el paso adelante en impacto.',
          estado: 'En desarrollo',
        },
        {
          id: 'obj_3',
          alumnoId: 'u_diego',
          nombre: 'Regularidad de Peloteo Cruzado (20 bolas)',
          descripcion: 'Sostener 20 bolas cruzadas consecutivas a media y alta intensidad sin errar.',
          habilidadRelacionada: 'Consistencia',
          nivelInicial: '8 bolas (5.0/10)',
          metaEsperada: '20 bolas (7.5/10)',
          fechaInicio: '2026-06-01',
          fechaEstimada: '2026-12-20',
          progresoPorcentaje: 80,
          observaciones: 'Logró 16 intercambios en la sesión del 4 de Diciembre.',
          estado: 'En desarrollo',
        },
        {
          id: 'obj_4',
          alumnoId: 'u_sofia',
          nombre: 'Dominio de Cobertura de Red en Dobles',
          descripcion: 'Interceptar bolas flotantes en el centro de la pista y definir con smash en retroceso.',
          habilidadRelacionada: 'Estrategia',
          nivelInicial: '6.0 / 10',
          metaEsperada: '8.5 / 10',
          fechaInicio: '2026-05-10',
          fechaEstimada: '2026-11-30',
          progresoPorcentaje: 100,
          observaciones: 'Objetivo completado con éxito para el torneo interclubes.',
          estado: 'Alcanzado',
        },
      ]
    : [
        {
          id: 'obj_m1',
          alumnoId: 'u_maria',
          nombre: 'Consistencia en Golpe de Derecha',
          descripcion: 'Lograr 12 peloteos seguidos sobre la línea de fondo.',
          habilidadRelacionada: 'Derecha',
          nivelInicial: '4.0 / 10',
          metaEsperada: '7.0 / 10',
          fechaInicio: '2026-08-01',
          fechaEstimada: '2026-12-15',
          progresoPorcentaje: 85,
          observaciones: 'En buena trayectoria.',
          estado: 'En desarrollo',
        },
      ];
};

const getInitialNotas = (instructorId: string): NotaProgreso[] => {
  const isCarlos = instructorId === 'inst_1';

  return isCarlos
    ? [
        {
          id: 'nota_1',
          alumnoId: 'u_carlos',
          alumnoNombre: 'Carlos Mendoza',
          fecha: '2026-12-05',
          hora: '17:15',
          instructorNombre: 'Carlos Méndez (Coach)',
          claseId: 'ses_101',
          titulo: 'Mejoría notable en la pronación del saque plano',
          categoria: 'Progreso deportivo',
          observacion:
            'Carlos corrigió el lanzamiento de bola hacia la 1 en punto, logrando una transferencia de cadera hacia adentro de la cancha que aumentó la potencia sin generar tensión en el hombro.',
          recomendacion:
            'Mantener la rutina de 3 botes previos y visualización de la diana antes de iniciar el movimiento pendular.',
          proximaAccion: 'Incorporar variantes con efecto slice al cuerpo del rival en la sesión del 8 de diciembre.',
          visibilidad: 'Compartida',
          archivada: false,
        },
        {
          id: 'nota_2',
          alumnoId: 'u_carlos',
          alumnoNombre: 'Carlos Mendoza',
          fecha: '2026-11-28',
          hora: '18:00',
          instructorNombre: 'Carlos Méndez (Coach)',
          titulo: 'Observación confidencial de fatiga en tercer set',
          categoria: 'Observación técnica',
          observacion:
            'Se observa una caída de ritmo y retraso en el juego de pies tras 45 minutos intensos de partido continuo. El codo derecho tiende a caerse unos centímetros por fatiga en tríceps.',
          recomendacion:
            'Planificar bloque de trabajo de resistencia muscular y pausas de hidratación con electrolitos cada 3 juegos.',
          proximaAccion: 'Coordinar con preparador físico del club para sugerir ejercicios de core.',
          visibilidad: 'Privada',
          archivada: false,
        },
        {
          id: 'nota_3',
          alumnoId: 'u_diego',
          alumnoNombre: 'Diego Ramos',
          fecha: '2026-12-04',
          hora: '18:40',
          instructorNombre: 'Carlos Méndez (Coach)',
          claseId: 'ses_102',
          titulo: 'Ajuste en empuñadura continental para slice',
          categoria: 'Observación técnica',
          observacion:
            'Diego logró mantener la cara de la raqueta ligeramente abierta en el impacto, evitando que la bola se fuera al fondo. El efecto cortado frenó la velocidad del oponente en la sesión.',
          recomendacion:
            'Continuar el drill de slice cruzado utilizando pelotas bajas cerca de la línea lateral.',
          proximaAccion: 'Evaluar consistencia bajo presión en próxima clase.',
          visibilidad: 'Compartida',
          archivada: false,
        },
        {
          id: 'nota_4',
          alumnoId: 'u_sofia',
          alumnoNombre: 'Sofía Morales',
          fecha: '2026-12-03',
          hora: '10:30',
          instructorNombre: 'Carlos Méndez (Coach)',
          claseId: 'ses_103',
          titulo: 'Preparación para torneo interclubes de fin de año',
          categoria: 'Preparación competitiva',
          observacion:
            'Excelente timing en la volea cruzada. Sofía está en su mejor estado competitivo del año, con una agilidad de piernas en red superior a la media de la categoría A.',
          recomendacion:
            'Mantener descanso activo los días previos a la fase de grupos y revisar táctica con su compañera de dobles.',
          proximaAccion: 'Simular match-play con parejas invitadas.',
          visibilidad: 'Compartida',
          archivada: false,
        },
        {
          id: 'nota_5',
          alumnoId: 'u_valentina',
          alumnoNombre: 'Valentina Restrepo',
          fecha: '2026-12-02',
          hora: '17:00',
          instructorNombre: 'Carlos Méndez (Coach)',
          claseId: 'ses_104',
          titulo: 'Evaluación de enfoque psicológico en puntos de quiebre',
          categoria: 'Observación técnica',
          observacion:
            'Nota privada del entrenador: Valentina tiene una calidad técnica excepcional, pero en situaciones de 30-40 o ventaja en contra tiende a apresurar la definición en el segundo golpe en vez de construir.',
          recomendacion:
            'Trabajar rutinas de respiración diafragmática y fijar objetivo de 3 pelotas de fondo antes de arriesgar el tiro ganador.',
          proximaAccion: 'Sesión específica de control mental en cancha el martes.',
          visibilidad: 'Privada',
          archivada: false,
        },
      ]
    : [
        {
          id: 'nota_m1',
          alumnoId: 'u_maria',
          alumnoNombre: 'María García',
          fecha: '2026-12-04',
          hora: '11:15',
          instructorNombre: 'María Fernández (Senior)',
          claseId: 'ses_m1',
          titulo: 'Gran avance en soltura de muñeca en derecha',
          categoria: 'Progreso deportivo',
          observacion:
            'María completó 12 peloteos seguidos sobre la línea de fondo con buena altura sobre la red.',
          recomendacion:
            'Mantener el movimiento fluido y no tensar el brazo en el backswing.',
          proximaAccion: 'Practicar saque en la próxima sesión.',
          visibilidad: 'Compartida',
          archivada: false,
        },
      ];
};

export const useInstructorAlumnosState = (instructorId: string) => {
  const isCarlos = instructorId === 'inst_1';
  const prefix = `tcp_inst_alumnos_v1_${instructorId}`;

  // 1. Alumnos CRM
  const [alumnos, setAlumnos] = useState<AlumnoCRM[]>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_alumnos`);
      return saved ? JSON.parse(saved) : getInitialAlumnos(instructorId);
    } catch {
      return getInitialAlumnos(instructorId);
    }
  });

  // 2. Sesiones / Historial de Clases (with backward-compatible v2 migration)
  const [sesiones, setSesiones] = useState<SesionEntrenamiento[]>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_sesiones`);
      const migrated = localStorage.getItem(`${prefix}_sesiones_v2`);
      if (!saved) {
        const init = getInitialSesiones(instructorId);
        localStorage.setItem(`${prefix}_sesiones_v2`, '1');
        return init;
      }
      const parsed: SesionEntrenamiento[] = JSON.parse(saved).map((s: SesionEntrenamiento) =>
        normalizeSesion(s, instructorId)
      );
      if (!migrated) {
        const seeds = getInitialSesiones(instructorId);
        const existingIds = new Set(parsed.map((p) => p.id));
        const merged = [...seeds.filter((sd) => !existingIds.has(sd.id)), ...parsed];
        localStorage.setItem(`${prefix}_sesiones`, JSON.stringify(merged));
        localStorage.setItem(`${prefix}_sesiones_v2`, '1');
        return merged;
      }
      return parsed;
    } catch {
      return getInitialSesiones(instructorId);
    }
  });

  // 3. Evaluaciones Técnicas
  const [evaluaciones, setEvaluaciones] = useState<EvaluacionTecnica[]>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_evaluaciones`);
      return saved ? JSON.parse(saved) : getInitialEvaluaciones(instructorId);
    } catch {
      return getInitialEvaluaciones(instructorId);
    }
  });

  // 4. Objetivos Deportivos
  const [objetivos, setObjetivos] = useState<ObjetivoDeportivo[]>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_objetivos`);
      return saved ? JSON.parse(saved) : getInitialObjetivos(instructorId);
    } catch {
      return getInitialObjetivos(instructorId);
    }
  });

  // 5. Notas de Progreso
  const [notas, setNotas] = useState<NotaProgreso[]>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_notas`);
      return saved ? JSON.parse(saved) : getInitialNotas(instructorId);
    } catch {
      return getInitialNotas(instructorId);
    }
  });

  // 6. Notificaciones internas de clases
  const [notificaciones, setNotificaciones] = useState<NotificacionClase[]>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_notificaciones`);
      return saved ? JSON.parse(saved) : getInitialNotificaciones(instructorId);
    } catch {
      return getInitialNotificaciones(instructorId);
    }
  });

  // Reset or reload when instructorId changes
  useEffect(() => {
    try {
      const sAl = localStorage.getItem(`${prefix}_alumnos`);
      setAlumnos(sAl ? JSON.parse(sAl) : getInitialAlumnos(instructorId));

      const sSes = localStorage.getItem(`${prefix}_sesiones`);
      const migrated = localStorage.getItem(`${prefix}_sesiones_v2`);
      if (!sSes) {
        const init = getInitialSesiones(instructorId);
        localStorage.setItem(`${prefix}_sesiones_v2`, '1');
        setSesiones(init);
      } else {
        const parsed: SesionEntrenamiento[] = JSON.parse(sSes).map((s: SesionEntrenamiento) =>
          normalizeSesion(s, instructorId)
        );
        if (!migrated) {
          const seeds = getInitialSesiones(instructorId);
          const existingIds = new Set(parsed.map((p) => p.id));
          const merged = [...seeds.filter((sd) => !existingIds.has(sd.id)), ...parsed];
          localStorage.setItem(`${prefix}_sesiones`, JSON.stringify(merged));
          localStorage.setItem(`${prefix}_sesiones_v2`, '1');
          setSesiones(merged);
        } else {
          setSesiones(parsed);
        }
      }

      const sEv = localStorage.getItem(`${prefix}_evaluaciones`);
      setEvaluaciones(sEv ? JSON.parse(sEv) : getInitialEvaluaciones(instructorId));

      const sObj = localStorage.getItem(`${prefix}_objetivos`);
      setObjetivos(sObj ? JSON.parse(sObj) : getInitialObjetivos(instructorId));

      const sNot = localStorage.getItem(`${prefix}_notas`);
      setNotas(sNot ? JSON.parse(sNot) : getInitialNotas(instructorId));

      const sNotif = localStorage.getItem(`${prefix}_notificaciones`);
      setNotificaciones(sNotif ? JSON.parse(sNotif) : getInitialNotificaciones(instructorId));
    } catch {
      setAlumnos(getInitialAlumnos(instructorId));
      setSesiones(getInitialSesiones(instructorId));
      setEvaluaciones(getInitialEvaluaciones(instructorId));
      setObjetivos(getInitialObjetivos(instructorId));
      setNotas(getInitialNotas(instructorId));
      setNotificaciones(getInitialNotificaciones(instructorId));
    }
  }, [instructorId, prefix]);

  // Persist handlers
  const saveAlumnos = useCallback(
    (newAlumnos: AlumnoCRM[]) => {
      setAlumnos(newAlumnos);
      try {
        localStorage.setItem(`${prefix}_alumnos`, JSON.stringify(newAlumnos));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  const saveSesiones = useCallback(
    (newSesiones: SesionEntrenamiento[]) => {
      setSesiones(newSesiones);
      try {
        localStorage.setItem(`${prefix}_sesiones`, JSON.stringify(newSesiones));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  const saveNotificaciones = useCallback(
    (newNotifs: NotificacionClase[]) => {
      setNotificaciones(newNotifs);
      try {
        localStorage.setItem(`${prefix}_notificaciones`, JSON.stringify(newNotifs));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  const saveEvaluaciones = useCallback(
    (newEval: EvaluacionTecnica[]) => {
      setEvaluaciones(newEval);
      try {
        localStorage.setItem(`${prefix}_evaluaciones`, JSON.stringify(newEval));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  const saveObjetivos = useCallback(
    (newObj: ObjetivoDeportivo[]) => {
      setObjetivos(newObj);
      try {
        localStorage.setItem(`${prefix}_objetivos`, JSON.stringify(newObj));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  const saveNotas = useCallback(
    (newNotas: NotaProgreso[]) => {
      setNotas(newNotas);
      try {
        localStorage.setItem(`${prefix}_notas`, JSON.stringify(newNotas));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  // Alumnos Actions
  const addAlumno = useCallback(
    (alumno: Omit<AlumnoCRM, 'id'>) => {
      const newAlumno: AlumnoCRM = {
        ...alumno,
        id: `u_${Date.now()}`,
      };
      saveAlumnos([newAlumno, ...alumnos]);
      return newAlumno;
    },
    [alumnos, saveAlumnos]
  );

  const updateAlumno = useCallback(
    (id: string, patch: Partial<AlumnoCRM>) => {
      saveAlumnos(alumnos.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    },
    [alumnos, saveAlumnos]
  );

  // Sesiones Actions
  const addSesion = useCallback(
    (sesion: Omit<SesionEntrenamiento, 'id'>) => {
      const newSesion: SesionEntrenamiento = {
        ...sesion,
        id: `ses_${Date.now()}`,
      };
      saveSesiones([newSesion, ...sesiones]);

      // If the session was performed, update the student's completed classes count
      if (newSesion.estadoRealizacion === 'Realizada') {
        setAlumnos((prev) =>
          prev.map((a) =>
            a.id === newSesion.alumnoId
              ? {
                  ...a,
                  clasesRealizadas: a.clasesRealizadas + 1,
                  fechaUltimaClase: newSesion.fecha,
                }
              : a
          )
        );
      }
      return newSesion;
    },
    [sesiones, saveSesiones]
  );

  const updateSesion = useCallback(
    (id: string, patch: Partial<SesionEntrenamiento>) => {
      const oldSesion = sesiones.find((s) => s.id === id);
      const updated = sesiones.map((s) => (s.id === id ? { ...s, ...patch } : s));
      saveSesiones(updated);

      // If state changed to Realizada, update student stats
      if (oldSesion && oldSesion.estadoRealizacion !== 'Realizada' && patch.estadoRealizacion === 'Realizada') {
        setAlumnos((prev) =>
          prev.map((a) =>
            a.id === oldSesion.alumnoId
              ? {
                  ...a,
                  clasesRealizadas: a.clasesRealizadas + 1,
                  fechaUltimaClase: patch.fecha || oldSesion.fecha,
                }
              : a
          )
        );
      }
    },
    [sesiones, saveSesiones]
  );

  // Evaluaciones Actions
  const addEvaluacion = useCallback(
    (ev: Omit<EvaluacionTecnica, 'id'>) => {
      const newEval: EvaluacionTecnica = {
        ...ev,
        id: `eval_${Date.now()}`,
      };
      saveEvaluaciones([newEval, ...evaluaciones]);
      return newEval;
    },
    [evaluaciones, saveEvaluaciones]
  );

  // Objetivos Actions
  const addObjetivo = useCallback(
    (obj: Omit<ObjetivoDeportivo, 'id'>) => {
      const newObj: ObjetivoDeportivo = {
        ...obj,
        id: `obj_${Date.now()}`,
      };
      saveObjetivos([newObj, ...objetivos]);
      return newObj;
    },
    [objetivos, saveObjetivos]
  );

  const updateObjetivo = useCallback(
    (id: string, patch: Partial<ObjetivoDeportivo>) => {
      saveObjetivos(objetivos.map((o) => (o.id === id ? { ...o, ...patch } : o)));
    },
    [objetivos, saveObjetivos]
  );

  // Notas Actions
  const addNota = useCallback(
    (nota: Omit<NotaProgreso, 'id'>) => {
      const newNota: NotaProgreso = {
        ...nota,
        id: `nota_${Date.now()}`,
      };
      saveNotas([newNota, ...notas]);
      return newNota;
    },
    [notas, saveNotas]
  );

  const updateNota = useCallback(
    (id: string, patch: Partial<NotaProgreso>) => {
      saveNotas(notas.map((n) => (n.id === id ? { ...n, ...patch } : n)));
    },
    [notas, saveNotas]
  );

  const toggleNotaVisibilidad = useCallback(
    (id: string) => {
      saveNotas(
        notas.map((n) =>
          n.id === id
            ? { ...n, visibilidad: n.visibilidad === 'Privada' ? 'Compartida' : 'Privada' }
            : n
        )
      );
    },
    [notas, saveNotas]
  );

  const toggleArchiveNota = useCallback(
    (id: string) => {
      saveNotas(notas.map((n) => (n.id === id ? { ...n, archivada: !n.archivada } : n)));
    },
    [notas, saveNotas]
  );

  const deleteNota = useCallback(
    (id: string) => {
      saveNotas(notas.filter((n) => n.id !== id));
    },
    [notas, saveNotas]
  );

  // Notifications helpers
  const pushNotificacion = useCallback(
    (n: Omit<NotificacionClase, 'id' | 'fechaHora' | 'leida'>) => {
      const item: NotificacionClase = {
        ...n,
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        fechaHora: new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' }),
        leida: false,
      };
      saveNotificaciones([item, ...notificaciones]);
    },
    [notificaciones, saveNotificaciones]
  );

  const markNotificacionLeida = useCallback(
    (id: string) => {
      saveNotificaciones(notificaciones.map((n) => (n.id === id ? { ...n, leida: true } : n)));
    },
    [notificaciones, saveNotificaciones]
  );

  const markAllNotificacionesLeidas = useCallback(() => {
    saveNotificaciones(notificaciones.map((n) => ({ ...n, leida: true })));
  }, [notificaciones, saveNotificaciones]);

  // Unified class lifecycle actions (shared across Programadas, Realizadas, Asistencia, Historial)
  const confirmClaseProgramada = useCallback(
    (id: string, reviewerName: string) => {
      const target = sesiones.find((s) => s.id === id);
      if (!target) return;
      const nowStr = new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' });
      const entry: RegistroConfirmacion = {
        id: `hc_${Date.now()}`,
        fechaHora: nowStr,
        usuario: reviewerName,
        rol: 'Instructor',
        respuesta: 'Reserva programada confirmada por instructor',
        observaciones: target.canchaReservadaValida
          ? `Cancha verificada: ${target.cancha}`
          : 'Confirmación horaria de instructor (cancha pendiente de reserva oficial)',
        estadoRevisionAdmin: 'Sin incidencia',
      };
      saveSesiones(
        sesiones.map((s) =>
          s.id === id
            ? {
                ...s,
                estadoReserva: 'Confirmada',
                historialConfirmaciones: [...(s.historialConfirmaciones || []), entry],
              }
            : s
        )
      );
    },
    [sesiones, saveSesiones]
  );

  const rescheduleClase = useCallback(
    (id: string, newFecha: string, newHora: string, motivo: string, newCancha?: string, newInstalacion?: string) => {
      const target = sesiones.find((s) => s.id === id);
      if (!target) return;
      const nowStr = new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' });
      const entry: RegistroConfirmacion = {
        id: `hc_${Date.now()}`,
        fechaHora: nowStr,
        usuario: isCarlos ? 'Carlos Méndez (Coach)' : 'María Fernández (Senior)',
        rol: 'Instructor',
        respuesta: `Reprogramada de ${target.fecha} ${target.hora} → ${newFecha} ${newHora}`,
        observaciones: motivo || 'Reprogramación solicitada en agenda',
        estadoRevisionAdmin: 'Sin incidencia',
      };
      saveSesiones(
        sesiones.map((s) =>
          s.id === id
            ? {
                ...s,
                fecha: newFecha,
                hora: newHora,
                cancha: newCancha || s.cancha,
                instalacion: newInstalacion || s.instalacion,
                estadoReserva: 'Reprogramada',
                estadoRealizacion: 'Programada',
                respuestaInstructor: 'Pendiente',
                respuestaAlumno: 'Pendiente',
                confirmacionInstructor: false,
                confirmacionAlumno: false,
                estadoVerificacion: 'Pendiente de ambas partes',
                historialConfirmaciones: [...(s.historialConfirmaciones || []), entry],
                observaciones: `${s.observaciones ? s.observaciones + ' | ' : ''}Reprogramada: ${motivo}`,
              }
            : s
        )
      );
      saveAlumnos(
        alumnos.map((a) => (a.id === target.alumnoId ? { ...a, proximaClase: `${newFecha} ${newHora}` } : a))
      );
      pushNotificacion({
        sesionId: id,
        tipo: 'Clase reprogramada',
        titulo: `Clase reprogramada con ${target.alumnoNombre}`,
        mensaje: `Nuevo horario: ${newFecha} a las ${newHora}. Motivo: ${motivo || 'Ajuste de agenda'}.`,
        alumnoNombre: target.alumnoNombre,
      });
    },
    [sesiones, saveSesiones, alumnos, saveAlumnos, isCarlos, pushNotificacion]
  );

  const cancelClase = useCallback(
    (id: string, motivo: string) => {
      const target = sesiones.find((s) => s.id === id);
      if (!target) return;
      const nowStr = new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' });
      const entry: RegistroConfirmacion = {
        id: `hc_${Date.now()}`,
        fechaHora: nowStr,
        usuario: isCarlos ? 'Carlos Méndez (Coach)' : 'María Fernández (Senior)',
        rol: 'Instructor',
        respuesta: 'Clase cancelada',
        observaciones: motivo,
        estadoRevisionAdmin: 'Sin incidencia',
      };
      saveSesiones(
        sesiones.map((s) =>
          s.id === id
            ? {
                ...s,
                estadoReserva: 'Cancelada',
                estadoRealizacion: 'Cancelada',
                motivoCancelacion: motivo,
                estadoVerificacion: 'No realizado',
                historialConfirmaciones: [...(s.historialConfirmaciones || []), entry],
              }
            : s
        )
      );
      pushNotificacion({
        sesionId: id,
        tipo: 'Clase cancelada',
        titulo: `Clase cancelada: ${target.alumnoNombre}`,
        mensaje: `Motivo registrado: ${motivo}. El horario quedó liberado.`,
        alumnoNombre: target.alumnoNombre,
      });
    },
    [sesiones, saveSesiones, isCarlos, pushNotificacion]
  );

  const submitInstructorConfirmation = useCallback(
    (id: string, respuesta: RespuestaInstructor, observaciones: string, reviewerName: string) => {
      const target = sesiones.find((s) => s.id === id);
      if (!target) return;

      const nowStr = new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' });
      let nextRealizacion = target.estadoRealizacion;
      let nextAsistencia = target.estadoAsistencia;
      let nextReserva = target.estadoReserva;
      let newIncidencia = target.incidenciaReportada;

      if (respuesta === 'Sí, se realizó') {
        nextRealizacion = 'Realizada';
        if (nextAsistencia === 'Pendiente') nextAsistencia = 'Asistió';
      } else if (respuesta === 'El alumno no asistió') {
        nextRealizacion = 'Cancelada';
        nextAsistencia = 'Ausente sin aviso';
      } else if (respuesta === 'El instructor no pudo impartirla' || respuesta === 'No se realizó por otro motivo') {
        nextRealizacion = 'Cancelada';
        nextAsistencia = 'Ausente justificado';
      } else if (respuesta === 'Fue reprogramada') {
        nextRealizacion = 'Reprogramada';
        nextReserva = 'Reprogramada';
      } else if (respuesta === 'Reportar incidencia') {
        newIncidencia = {
          id: `INC-${Date.now().toString().slice(-4)}`,
          fecha: new Date().toISOString().slice(0, 10),
          motivo: 'Incidencia reportada por el instructor',
          detalles: observaciones || 'Requiere revisión administrativa.',
          estadoRevision: 'En revisión administrativa',
        };
      }

      const alumResp = target.respuestaAlumno || 'Pendiente';
      let nextVerif = computeEstadoVerificacion(
        respuesta,
        alumResp,
        nextRealizacion,
        nextAsistencia,
        Boolean(newIncidencia)
      );

      if (nextVerif === 'Discrepancia' && !newIncidencia) {
        newIncidencia = {
          id: `INC-${Date.now().toString().slice(-4)}`,
          fecha: new Date().toISOString().slice(0, 10),
          motivo: 'Respuestas contradictorias entre instructor y alumno',
          detalles: `Instructor: "${respuesta}" vs Alumno: "${alumResp}". ${observaciones}`,
          estadoRevision: 'En revisión administrativa',
        };
      }

      const entry: RegistroConfirmacion = {
        id: `hc_${Date.now()}`,
        fechaHora: nowStr,
        usuario: reviewerName,
        rol: 'Instructor',
        respuesta,
        observaciones: observaciones || 'Confirmación registrada por instructor.',
        estadoRevisionAdmin: newIncidencia ? 'En revisión administrativa' : 'Sin incidencia',
      };

      saveSesiones(
        sesiones.map((s) =>
          s.id === id
            ? {
                ...s,
                estadoRealizacion: nextRealizacion,
                estadoAsistencia: nextAsistencia,
                estadoReserva: nextReserva,
                confirmacionInstructor: respuesta === 'Sí, se realizó',
                respuestaInstructor: respuesta,
                estadoVerificacion: nextVerif,
                incidenciaReportada: newIncidencia,
                historialConfirmaciones: [...(s.historialConfirmaciones || []), entry],
                observaciones: observaciones ? `${s.observaciones ? s.observaciones + ' | ' : ''}${observaciones}` : s.observaciones,
              }
            : s
        )
      );

      if (target.estadoRealizacion !== 'Realizada' && nextRealizacion === 'Realizada') {
        saveAlumnos(
          alumnos.map((a) =>
            a.id === target.alumnoId
              ? { ...a, clasesRealizadas: a.clasesRealizadas + 1, fechaUltimaClase: target.fecha }
              : a
          )
        );
      }

      if (nextVerif === 'Discrepancia' || respuesta === 'Reportar incidencia') {
        pushNotificacion({
          sesionId: id,
          tipo: 'Discrepancia reportada',
          titulo: `Incidencia en clase con ${target.alumnoNombre}`,
          mensaje: `Estado marcado como "${nextVerif}" para revisión administrativa.`,
          alumnoNombre: target.alumnoNombre,
        });
      } else if (nextVerif === 'Inasistencia') {
        pushNotificacion({
          sesionId: id,
          tipo: 'Inasistencia registrada',
          titulo: `Inasistencia de ${target.alumnoNombre}`,
          mensaje: `Se registró inasistencia en la sesión del ${target.fecha} ${target.hora}.`,
          alumnoNombre: target.alumnoNombre,
        });
      } else if (nextVerif === 'Confirmado únicamente por el instructor') {
        pushNotificacion({
          sesionId: id,
          tipo: 'Confirmación pendiente',
          titulo: `Falta confirmación de ${target.alumnoNombre}`,
          mensaje: `Confirmaste la clase del ${target.fecha}; queda pendiente la respuesta del alumno.`,
          alumnoNombre: target.alumnoNombre,
        });
      }
    },
    [sesiones, saveSesiones, alumnos, saveAlumnos, pushNotificacion]
  );

  const simulateAlumnoConfirmation = useCallback(
    (id: string, respuesta: RespuestaAlumno, observaciones: string) => {
      const target = sesiones.find((s) => s.id === id);
      if (!target) return;

      const nowStr = new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' });
      const instResp = target.respuestaInstructor || 'Pendiente';
      let newIncidencia = target.incidenciaReportada;

      if (respuesta === 'Reportar incidencia') {
        newIncidencia = {
          id: `INC-${Date.now().toString().slice(-4)}`,
          fecha: new Date().toISOString().slice(0, 10),
          motivo: 'Incidencia reportada por el alumno (Simulación DEMO)',
          detalles: observaciones || 'Incidencia reportada por el alumno.',
          estadoRevision: 'En revisión administrativa',
        };
      }

      const nextVerif = computeEstadoVerificacion(
        instResp,
        respuesta,
        target.estadoRealizacion,
        target.estadoAsistencia,
        Boolean(newIncidencia)
      );

      if (nextVerif === 'Discrepancia' && !newIncidencia) {
        newIncidencia = {
          id: `INC-${Date.now().toString().slice(-4)}`,
          fecha: new Date().toISOString().slice(0, 10),
          motivo: 'Discrepancia detectada entre confirmación del instructor y del alumno',
          detalles: `Instructor: "${instResp}" vs Alumno (DEMO): "${respuesta}". ${observaciones}`,
          estadoRevision: 'Pendiente de revisión',
        };
      }

      const entry: RegistroConfirmacion = {
        id: `hc_${Date.now()}`,
        fechaHora: nowStr,
        usuario: `${target.alumnoNombre} (Simulación DEMO)`,
        rol: 'Alumno (Simulado DEMO)',
        respuesta,
        observaciones: observaciones || 'Respuesta simulada en modo demostración.',
        estadoRevisionAdmin: newIncidencia ? 'Pendiente de revisión' : 'Sin incidencia',
      };

      saveSesiones(
        sesiones.map((s) =>
          s.id === id
            ? {
                ...s,
                confirmacionAlumno: respuesta === 'Sí, recibí la clase',
                respuestaAlumno: respuesta,
                estadoVerificacion: nextVerif,
                incidenciaReportada: newIncidencia,
                historialConfirmaciones: [...(s.historialConfirmaciones || []), entry],
              }
            : s
        )
      );

      if (nextVerif === 'Discrepancia' || respuesta === 'Reportar incidencia') {
        pushNotificacion({
          sesionId: id,
          tipo: 'Discrepancia reportada',
          titulo: `Discrepancia detectada con ${target.alumnoNombre}`,
          mensaje: `Respuesta del alumno (DEMO): "${respuesta}" difiere del registro actual. Pendiente de revisión.`,
          alumnoNombre: target.alumnoNombre,
        });
      }
    },
    [sesiones, saveSesiones, pushNotificacion]
  );

  const updateGrupalAttendance = useCallback(
    (id: string, participantes: ParticipanteAsistencia[]) => {
      const presentCount = participantes.filter(
        (p) => p.estado === 'Presente' || p.estado === 'Llegada tardía' || p.estado === 'Retiro anticipado'
      ).length;
      const pct = participantes.length > 0 ? Math.round((presentCount / participantes.length) * 100) : 0;

      saveSesiones(
        sesiones.map((s) =>
          s.id === id
            ? {
                ...s,
                asistenciaGrupal: participantes,
                estadoAsistencia: presentCount > 0 ? 'Asistió' : 'Ausente sin aviso',
                observaciones: `Asistencia grupal registrada (${pct}% - ${presentCount}/${participantes.length} participantes).`,
              }
            : s
        )
      );
    },
    [sesiones, saveSesiones]
  );

  return {
    alumnos,
    addAlumno,
    updateAlumno,
    sesiones,
    addSesion,
    updateSesion,
    confirmClaseProgramada,
    rescheduleClase,
    cancelClase,
    submitInstructorConfirmation,
    simulateAlumnoConfirmation,
    updateGrupalAttendance,
    evaluaciones,
    addEvaluacion,
    objetivos,
    addObjetivo,
    updateObjetivo,
    notas,
    addNota,
    updateNota,
    toggleNotaVisibilidad,
    toggleArchiveNota,
    deleteNota,
    notificaciones,
    pushNotificacion,
    markNotificacionLeida,
    markAllNotificacionesLeidas,
  };
};

// Super Manager Statistics Aggregator (Section 5: Strictly separates external instructor income from TCP revenue)
export interface InstructorSuperManagerStats {
  instructorId: string;
  clasesSolicitadas: number;
  clasesProgramadas: number;
  clasesRealizadas: number;
  serviciosConfirmadosBilateralmente: number;
  serviciosConfirmadosUnilateralmente: number;
  alumnosAtendidos: number;
  horasImpartidas: number;
  importesReportadosExternos: number;
  importesVerificadosExternos: number;
  incidencias: number;
  cancelaciones: number;
}

export const getInstructorSuperManagerStats = (instructorId: string): InstructorSuperManagerStats => {
  const prefix = `tcp_inst_alumnos_v1_${instructorId}`;
  let sesiones: SesionEntrenamiento[] = [];
  try {
    const saved = localStorage.getItem(`${prefix}_sesiones`);
    sesiones = saved
      ? JSON.parse(saved).map((s: SesionEntrenamiento) => normalizeSesion(s, instructorId))
      : getInitialSesiones(instructorId);
  } catch {
    sesiones = getInitialSesiones(instructorId);
  }

  const programadas = sesiones.filter((s) => s.estadoRealizacion === 'Programada' || s.estadoRealizacion === 'Reprogramada');
  const realizadas = sesiones.filter((s) => s.estadoRealizacion === 'Realizada');
  const canceladas = sesiones.filter((s) => s.estadoRealizacion === 'Cancelada');

  const bilaterales = sesiones.filter((s) => s.estadoVerificacion === 'Confirmado por ambas partes');
  const unilaterales = sesiones.filter(
    (s) =>
      s.estadoVerificacion === 'Confirmado únicamente por el instructor' ||
      s.estadoVerificacion === 'Confirmado únicamente por el alumno'
  );
  const incidencias = sesiones.filter(
    (s) =>
      s.estadoVerificacion === 'Discrepancia' ||
      s.estadoVerificacion === 'En revisión administrativa' ||
      Boolean(s.incidenciaReportada)
  );

  const uniqueAlumnos = new Set(realizadas.map((s) => s.alumnoId));
  const horasImpartidas = Number(
    realizadas.reduce((sum, s) => sum + s.duracionMin / 60, 0).toFixed(1)
  );
  const importesReportadosExternos = sesiones
    .filter((s) => s.estadoRealizacion !== 'Cancelada')
    .reduce((sum, s) => sum + s.tarifa, 0);
  const importesVerificadosExternos = sesiones
    .filter((s) => s.estadoPago === 'Verificado')
    .reduce((sum, s) => sum + s.tarifa, 0);

  return {
    instructorId,
    clasesSolicitadas: sesiones.length,
    clasesProgramadas: programadas.length,
    clasesRealizadas: realizadas.length,
    serviciosConfirmadosBilateralmente: bilaterales.length,
    serviciosConfirmadosUnilateralmente: unilaterales.length,
    alumnosAtendidos: uniqueAlumnos.size,
    horasImpartidas,
    importesReportadosExternos,
    importesVerificadosExternos,
    incidencias: incidencias.length,
    cancelaciones: canceladas.length,
  };
};

