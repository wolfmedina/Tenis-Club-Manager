// Service & state store for Instructor Professional Administration modules
import { useState, useEffect, useCallback, useMemo } from 'react';

export interface IntervaloHorario {
  id: string;
  horaInicio: string;
  horaFin: string;
  sedeId: string;
  sedeNombre: string;
  recurrente: boolean;
}

export interface BloqueoFecha {
  id: string;
  fechaInicio: string;
  fechaFin: string;
  tipo: 'Ausencia puntual' | 'Vacaciones' | 'Capacitación ITF' | 'Competición' | 'Otro';
  motivo: string;
}

export interface ConfigDisponibilidad {
  diasLaborables: string[];
  intervalosPorDia: Record<string, IntervaloHorario[]>;
  descansoMinutos: number;
  anticipacionMinHoras: number;
  anticipacionMaxDias: number;
  requiereAprobacionManual: boolean;
  bloqueos: BloqueoFecha[];
}

export interface ServicioTarifa {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  duracionMin: 60 | 90 | 120;
  modalidad: 'Individual' | 'Pareja' | 'Grupal' | 'Competición' | 'Clínica' | 'Junior';
  cupoMin: number;
  cupoMax: number;
  tipoCobro: 'Por persona' | 'Por sesión completa';
  nivel: 'Iniciación' | 'Intermedio' | 'Avanzado' | 'Competición' | 'Todos los niveles';
  edadRecomendada: string;
  sedesDisponibles: string[];
  incluyeCancha: boolean;
  condicionesCancelacion: string;
  activo: boolean;
  preciosPorSede?: Record<string, number>;
}

export interface GastoProfesional {
  id: string;
  fecha: string;
  concepto: string;
  categoria:
    | 'Transporte'
    | 'Alquiler de cancha'
    | 'Pelotas'
    | 'Materiales de enseñanza'
    | 'Equipamiento'
    | 'Formación profesional'
    | 'Otros gastos';
  monto: number;
  comprobanteRef: string;
  notas?: string;
}

export interface ComprobantePago {
  id: string;
  reservaId: string;
  codigoReserva: string;
  alumnoId: string;
  alumnoNombre: string;
  alumnoTelefono: string;
  alumnoAvatarSeed: string;
  servicioNombre: string;
  tipoClase: string;
  fechaPago: string;
  fechaClase: string;
  horaClase: string;
  sedeNombre: string;
  importeEsperado: number;
  importeReportado: number;
  metodoPago: 'Transferencia bancaria' | 'Yappy directo' | 'Depósito bancario' | 'Pago en recepción';
  referenciaBancaria: string;
  archivoAdjuntoNombre: string;
  notaAlumno: string;
  estado: 'Pendiente' | 'Aprobado' | 'Rechazado' | 'Corrección solicitada';
  motivoRechazo?: string;
  observacionInterna?: string;
  historial: { fecha: string; accion: string; usuario: string }[];
}

// Initial seed generators for Carlos (inst_1) and Maria (inst_2)
const getInitialDisponibilidad = (instructorId: string): ConfigDisponibilidad => {
  const isCarlos = instructorId === 'inst_1';

  return {
    diasLaborables: isCarlos
      ? ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
      : ['Lunes', 'Miércoles', 'Viernes', 'Sábado'],
    intervalosPorDia: {
      Lunes: [
        {
          id: 'int_lun_1',
          horaInicio: '07:00',
          horaFin: '11:00',
          sedeId: 'sede_tcp',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          recurrente: true,
        },
        {
          id: 'int_lun_2',
          horaInicio: '15:30',
          horaFin: '19:30',
          sedeId: 'sede_tcp',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          recurrente: true,
        },
      ],
      Martes: [
        {
          id: 'int_mar_1',
          horaInicio: '08:00',
          horaFin: '12:00',
          sedeId: 'sede_tcp',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          recurrente: true,
        },
        {
          id: 'int_mar_2',
          horaInicio: '16:00',
          horaFin: '20:00',
          sedeId: 'sede_balboa',
          sedeNombre: 'Sede Club Balboa',
          recurrente: true,
        },
      ],
      Miércoles: [
        {
          id: 'int_mie_1',
          horaInicio: '07:00',
          horaFin: '11:00',
          sedeId: 'sede_tcp',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          recurrente: true,
        },
        {
          id: 'int_mie_2',
          horaInicio: '15:30',
          horaFin: '19:30',
          sedeId: 'sede_tcp',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          recurrente: true,
        },
      ],
      Jueves: [
        {
          id: 'int_jue_1',
          horaInicio: '08:00',
          horaFin: '12:00',
          sedeId: 'sede_tcp',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          recurrente: true,
        },
        {
          id: 'int_jue_2',
          horaInicio: '16:00',
          horaFin: '20:00',
          sedeId: 'sede_balboa',
          sedeNombre: 'Sede Club Balboa',
          recurrente: true,
        },
      ],
      Viernes: [
        {
          id: 'int_vie_1',
          horaInicio: '07:00',
          horaFin: '12:00',
          sedeId: 'sede_tcp',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          recurrente: true,
        },
        {
          id: 'int_vie_2',
          horaInicio: '15:00',
          horaFin: '18:30',
          sedeId: 'sede_tcp',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          recurrente: true,
        },
      ],
      Sábado: [
        {
          id: 'int_sab_1',
          horaInicio: '07:30',
          horaFin: '13:00',
          sedeId: 'sede_tcp',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          recurrente: true,
        },
      ],
      Domingo: [],
    },
    descansoMinutos: 15,
    anticipacionMinHoras: 4,
    anticipacionMaxDias: 30,
    requiereAprobacionManual: true,
    bloqueos: [
      {
        id: 'blq_1',
        fechaInicio: '2026-12-24',
        fechaFin: '2026-12-26',
        tipo: 'Vacaciones',
        motivo: 'Feriado de Navidad y descanso familiar',
      },
      {
        id: 'blq_2',
        fechaInicio: '2026-12-15',
        fechaFin: '2026-12-15',
        tipo: 'Capacitación ITF',
        motivo: 'Seminario de Actualización ITF Coaches Nivel 3',
      },
    ],
  };
};

const getInitialServicios = (instructorId: string): ServicioTarifa[] => {
  const isCarlos = instructorId === 'inst_1';

  return [
    {
      id: 'srv_1',
      nombre: 'Clase individual',
      descripcion:
        'Entrenamiento personalizado uno a uno enfocado en técnica de golpes, desplazamiento, biomecánica y corrección personalizada.',
      precio: isCarlos ? 35.0 : 30.0,
      duracionMin: 60,
      modalidad: 'Individual',
      cupoMin: 1,
      cupoMax: 1,
      tipoCobro: 'Por sesión completa',
      nivel: 'Todos los niveles',
      edadRecomendada: 'A partir de 8 años',
      sedesDisponibles: ['sede_tcp', 'sede_balboa'],
      incluyeCancha: false,
      condicionesCancelacion: 'Cancelación sin penalización con al menos 12 horas de anticipación.',
      activo: true,
    },
    {
      id: 'srv_2',
      nombre: 'Clase en pareja',
      descripcion:
        'Sesión para 2 jugadores con ritmo constante, patrones cruzados y táctica básica compartida en cancha.',
      precio: isCarlos ? 50.0 : 44.0,
      duracionMin: 60,
      modalidad: 'Pareja',
      cupoMin: 2,
      cupoMax: 2,
      tipoCobro: 'Por sesión completa',
      nivel: 'Intermedio',
      edadRecomendada: 'Juvenil y Adultos',
      sedesDisponibles: ['sede_tcp', 'sede_balboa'],
      incluyeCancha: false,
      condicionesCancelacion: 'Cancelación sin costo hasta 24h antes.',
      activo: true,
    },
    {
      id: 'srv_3',
      nombre: 'Clase grupal',
      descripcion:
        'Clínica técnica y dinámica grupal con drills de intensidad, control de bola y juegos situacionales dirigidos.',
      precio: 25.0,
      duracionMin: 90,
      modalidad: 'Grupal',
      cupoMin: 3,
      cupoMax: 6,
      tipoCobro: 'Por persona',
      nivel: 'Intermedio',
      edadRecomendada: 'Adultos',
      sedesDisponibles: ['sede_tcp'],
      incluyeCancha: true,
      condicionesCancelacion: 'No reembolsable si se cancela en menos de 6 horas.',
      activo: true,
    },
    {
      id: 'srv_4',
      nombre: 'Entrenamiento competitivo',
      descripcion:
        'Sesión de alta intensidad física y táctica dirigida a jugadores de torneo, con match-play supervisado.',
      precio: isCarlos ? 55.0 : 45.0,
      duracionMin: 90,
      modalidad: 'Competición',
      cupoMin: 1,
      cupoMax: 2,
      tipoCobro: 'Por sesión completa',
      nivel: 'Competición',
      edadRecomendada: 'Categorías B, A y Open',
      sedesDisponibles: ['sede_tcp'],
      incluyeCancha: false,
      condicionesCancelacion: 'Cancelación permitida con 24h de aviso previo.',
      activo: true,
    },
    {
      id: 'srv_5',
      nombre: 'Evaluación técnica',
      descripcion:
        'Diagnóstico biomecánico integral con filmación en cámara lenta de los 6 golpes básicos y reporte de desarrollo.',
      precio: 45.0,
      duracionMin: 60,
      modalidad: 'Individual',
      cupoMin: 1,
      cupoMax: 1,
      tipoCobro: 'Por sesión completa',
      nivel: 'Todos los niveles',
      edadRecomendada: 'Todas las edades',
      sedesDisponibles: ['sede_tcp', 'sede_balboa'],
      incluyeCancha: true,
      condicionesCancelacion: 'Reprogramable sin penalidad avisando con 12h de antelación.',
      activo: true,
    },
    {
      id: 'srv_6',
      nombre: 'Entrenamiento juvenil',
      descripcion:
        'Programa formativo lúdico y técnico para infantiles y juveniles con metodología progresiva ITF Play and Stay.',
      precio: 20.0,
      duracionMin: 60,
      modalidad: 'Junior',
      cupoMin: 3,
      cupoMax: 6,
      tipoCobro: 'Por persona',
      nivel: 'Iniciación',
      edadRecomendada: 'Sub-12 y Sub-16',
      sedesDisponibles: ['sede_tcp', 'sede_omar'],
      incluyeCancha: true,
      condicionesCancelacion: 'Cancelaciones deben ser notificadas por los padres con 8h de antelación.',
      activo: true,
    },
    {
      id: 'srv_7',
      nombre: 'Preparación para torneos',
      descripcion:
        'Simulación de situaciones bajo presión, desempates (tie-breaks) y gestión emocional en puntos clave.',
      precio: isCarlos ? 60.0 : 50.0,
      duracionMin: 120,
      modalidad: 'Competición',
      cupoMin: 2,
      cupoMax: 4,
      tipoCobro: 'Por persona',
      nivel: 'Avanzado',
      edadRecomendada: 'Mayores de 14 años',
      sedesDisponibles: ['sede_tcp'],
      incluyeCancha: false,
      condicionesCancelacion: 'Sin costo si se cancela con 24h de antelación.',
      activo: true,
    },
    {
      id: 'srv_8',
      nombre: 'Perfeccionamiento de saque',
      descripcion:
        'Módulo especializado en empuñadura continental, pronación, lanzamiento de bola (toss), efecto kick y slice.',
      precio: 40.0,
      duracionMin: 60,
      modalidad: 'Individual',
      cupoMin: 1,
      cupoMax: 1,
      tipoCobro: 'Por sesión completa',
      nivel: 'Intermedio',
      edadRecomendada: 'Cualquier edad con experiencia previa',
      sedesDisponibles: ['sede_tcp', 'sede_balboa'],
      incluyeCancha: false,
      condicionesCancelacion: 'Cancelación con 12h de anticipación.',
      activo: true,
    },
    {
      id: 'srv_9',
      nombre: 'Perfeccionamiento de golpes',
      descripcion:
        'Taller enfocado en topspin moderno de derecha y revés cruzado con zona de contacto adelantada.',
      precio: 38.0,
      duracionMin: 60,
      modalidad: 'Individual',
      cupoMin: 1,
      cupoMax: 2,
      tipoCobro: 'Por sesión completa',
      nivel: 'Intermedio',
      edadRecomendada: 'Adultos y juveniles',
      sedesDisponibles: ['sede_tcp'],
      incluyeCancha: false,
      condicionesCancelacion: 'Cancelación con 12h de anticipación.',
      activo: false,
    },
  ];
};

const getInitialGastos = (instructorId: string): GastoProfesional[] => {
  const isCarlos = instructorId === 'inst_1';

  return isCarlos
    ? [
        {
          id: 'gst_1',
          fecha: '2026-12-04',
          concepto: 'Cajón de Pelotas Wilson US Open Extra Duty (24 tubos)',
          categoria: 'Pelotas',
          monto: 110.0,
          comprobanteRef: 'FAC-PRO-9921',
          notas: 'Material oficial para clínicas del mes',
        },
        {
          id: 'gst_2',
          fecha: '2026-12-02',
          concepto: 'Alquiler de Cancha 1 para clínica privada',
          categoria: 'Alquiler de cancha',
          monto: 60.0,
          comprobanteRef: 'REC-TCP-819',
          notas: '4 horas acumuladas semana 48',
        },
        {
          id: 'gst_3',
          fecha: '2026-11-28',
          concepto: 'Combustible y peajes para traslados a sedes',
          categoria: 'Transporte',
          monto: 45.0,
          comprobanteRef: 'VCH-TER-042',
        },
        {
          id: 'gst_4',
          fecha: '2026-11-20',
          concepto: 'Canasta portapelotas con ruedas Gamma y conos de agilidad',
          categoria: 'Materiales de enseñanza',
          monto: 85.0,
          comprobanteRef: 'PRO-TENNIS-019',
        },
        {
          id: 'gst_5',
          fecha: '2026-11-10',
          concepto: 'Renovación membresía USPTA Elite Pro',
          categoria: 'Formación profesional',
          monto: 75.0,
          comprobanteRef: 'USPTA-2026-PA',
        },
      ]
    : [
        {
          id: 'gst_m1',
          fecha: '2026-12-03',
          concepto: 'Tubo de pelotas Head Tour (12 tubos)',
          categoria: 'Pelotas',
          monto: 65.0,
          comprobanteRef: 'FAC-HEAD-110',
        },
        {
          id: 'gst_m2',
          fecha: '2026-11-29',
          concepto: 'Alquiler de cancha para grupo femenino',
          categoria: 'Alquiler de cancha',
          monto: 40.0,
          comprobanteRef: 'REC-BALBOA-22',
        },
        {
          id: 'gst_m3',
          fecha: '2026-11-24',
          concepto: 'Bandas elásticas y escaleras de coordinación',
          categoria: 'Materiales de enseñanza',
          monto: 35.0,
          comprobanteRef: 'DEC-PANAMA-91',
        },
      ];
};

const getInitialComprobantes = (instructorId: string): ComprobantePago[] => {
  const isCarlos = instructorId === 'inst_1';

  return isCarlos
    ? [
        {
          id: 'CMP-2026-001',
          reservaId: 'res_cm_101',
          codigoReserva: 'TCP-RES-9812',
          alumnoId: 'u_carlos',
          alumnoNombre: 'Carlos Mendoza',
          alumnoTelefono: '+507 6891-2244',
          alumnoAvatarSeed: 'carlos',
          servicioNombre: 'Clase individual',
          tipoClase: 'Individual (60 min)',
          fechaPago: '2026-12-05',
          fechaClase: '2026-12-05',
          horaClase: '16:00',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          importeEsperado: 35.0,
          importeReportado: 35.0,
          metodoPago: 'Yappy directo',
          referenciaBancaria: 'YPP-990218-TCP',
          archivoAdjuntoNombre: 'comprobante_yappy_carlos_mendoza.png',
          notaAlumno: 'Pago de clase de hoy 4pm. Saludos profe Carlos!',
          estado: 'Aprobado',
          historial: [
            { fecha: '05/12/2026 10:14', accion: 'Comprobante recibido por alumno', usuario: 'Carlos Mendoza' },
            { fecha: '05/12/2026 11:30', accion: 'Pago validado y aprobado en cuenta', usuario: 'Carlos Méndez (Coach)' },
          ],
        },
        {
          id: 'CMP-2026-002',
          reservaId: 'res_cm_102',
          codigoReserva: 'TCP-RES-9844',
          alumnoId: 'u_diego',
          alumnoNombre: 'Diego Ramos',
          alumnoTelefono: '+507 6122-8819',
          alumnoAvatarSeed: 'diego',
          servicioNombre: 'Perfeccionamiento de saque',
          tipoClase: 'Individual (60 min)',
          fechaPago: '2026-12-05',
          fechaClase: '2026-12-06',
          horaClase: '08:00',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          importeEsperado: 40.0,
          importeReportado: 40.0,
          metodoPago: 'Transferencia bancaria',
          referenciaBancaria: 'ACH-BG-49102941',
          archivoAdjuntoNombre: 'transferencia_banco_general_diego.pdf',
          notaAlumno: 'Transferencia directa desde Banco General',
          estado: 'Pendiente',
          historial: [
            { fecha: '05/12/2026 14:20', accion: 'Comprobante enviado por alumno', usuario: 'Diego Ramos' },
          ],
        },
        {
          id: 'CMP-2026-003',
          reservaId: 'res_cm_103',
          codigoReserva: 'TCP-RES-9850',
          alumnoId: 'u_sofia',
          alumnoNombre: 'Sofía Morales',
          alumnoTelefono: '+507 6389-1100',
          alumnoAvatarSeed: 'sofia',
          servicioNombre: 'Clase grupal',
          tipoClase: 'Grupal (90 min)',
          fechaPago: '2026-12-04',
          fechaClase: '2026-12-06',
          horaClase: '09:00',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          importeEsperado: 25.0,
          importeReportado: 25.0,
          metodoPago: 'Yappy directo',
          referenciaBancaria: 'YPP-881902-SM',
          archivoAdjuntoNombre: 'yappy_sofia_clinica.jpg',
          notaAlumno: 'Cupo para clínica de dobles',
          estado: 'Pendiente',
          historial: [
            { fecha: '04/12/2026 18:45', accion: 'Comprobante enviado', usuario: 'Sofía Morales' },
          ],
        },
        {
          id: 'CMP-2026-004',
          reservaId: 'res_cm_104',
          codigoReserva: 'TCP-RES-9801',
          alumnoId: 'u_valentina',
          alumnoNombre: 'Valentina Restrepo',
          alumnoTelefono: '+507 6711-4400',
          alumnoAvatarSeed: 'valentina',
          servicioNombre: 'Entrenamiento competitivo',
          tipoClase: 'Competición (90 min)',
          fechaPago: '2026-12-02',
          fechaClase: '2026-12-03',
          horaClase: '17:00',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          importeEsperado: 55.0,
          importeReportado: 55.0,
          metodoPago: 'Depósito bancario',
          referenciaBancaria: 'DEP-CAJA-00192',
          archivoAdjuntoNombre: 'deposito_banco_nacional.jpg',
          notaAlumno: 'Depósito en sucursal Albrook',
          estado: 'Aprobado',
          historial: [
            { fecha: '02/12/2026 16:00', accion: 'Comprobante recibido', usuario: 'Valentina Restrepo' },
            { fecha: '02/12/2026 17:15', accion: 'Depósito verificado en cuenta', usuario: 'Carlos Méndez (Coach)' },
          ],
        },
        {
          id: 'CMP-2026-005',
          reservaId: 'res_cm_105',
          codigoReserva: 'TCP-RES-9790',
          alumnoId: 'u_mateo_jr',
          alumnoNombre: 'Mateo Fernández Jr.',
          alumnoTelefono: '+507 6299-1029',
          alumnoAvatarSeed: 'mateo',
          servicioNombre: 'Clase individual',
          tipoClase: 'Individual (60 min)',
          fechaPago: '2026-11-29',
          fechaClase: '2026-11-30',
          horaClase: '16:00',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          importeEsperado: 35.0,
          importeReportado: 20.0,
          metodoPago: 'Yappy directo',
          referenciaBancaria: 'YPP-771920-CORR',
          archivoAdjuntoNombre: 'recibo_incompleto.png',
          notaAlumno: 'Adelanto de clase',
          estado: 'Corrección solicitada',
          motivoRechazo: 'El importe reportado (B/. 20.00) no cubre la tarifa acordada de la sesión individual (B/. 35.00). Por favor completar el saldo restante.',
          historial: [
            { fecha: '29/11/2026 11:20', accion: 'Comprobante recibido con monto parcial', usuario: 'Mateo Fernández Jr.' },
            { fecha: '29/11/2026 13:00', accion: 'Corrección solicitada por instructor', usuario: 'Carlos Méndez (Coach)' },
          ],
        },
      ]
    : [
        {
          id: 'CMP-MF-01',
          reservaId: 'res_mf_101',
          codigoReserva: 'TCP-RES-7710',
          alumnoId: 'u_maria',
          alumnoNombre: 'María García',
          alumnoTelefono: '+507 6455-3321',
          alumnoAvatarSeed: 'maria',
          servicioNombre: 'Clase individual',
          tipoClase: 'Individual (60 min)',
          fechaPago: '2026-12-04',
          fechaClase: '2026-12-05',
          horaClase: '10:00',
          sedeNombre: 'Sede Principal Tenis Club Panamá',
          importeEsperado: 30.0,
          importeReportado: 30.0,
          metodoPago: 'Yappy directo',
          referenciaBancaria: 'YPP-551920',
          archivoAdjuntoNombre: 'yappy_maria_garcia.png',
          notaAlumno: 'Pago de clase sábado',
          estado: 'Aprobado',
          historial: [
            { fecha: '04/12/2026 09:10', accion: 'Comprobante enviado', usuario: 'María García' },
            { fecha: '04/12/2026 10:00', accion: 'Aprobado por instructora', usuario: 'María Fernández' },
          ],
        },
        {
          id: 'CMP-MF-02',
          reservaId: 'res_mf_102',
          codigoReserva: 'TCP-RES-7722',
          alumnoId: 'u_javier',
          alumnoNombre: 'Javier López',
          alumnoTelefono: '+507 6902-1188',
          alumnoAvatarSeed: 'javier',
          servicioNombre: 'Clase en pareja',
          tipoClase: 'Pareja (60 min)',
          fechaPago: '2026-12-05',
          fechaClase: '2026-12-06',
          horaClase: '16:30',
          sedeNombre: 'Sede Club Balboa',
          importeEsperado: 44.0,
          importeReportado: 44.0,
          metodoPago: 'Transferencia bancaria',
          referenciaBancaria: 'ACH-BG-001924',
          archivoAdjuntoNombre: 'transferencia_balboa.pdf',
          notaAlumno: 'Transferencia de la clase de domingo',
          estado: 'Pendiente',
          historial: [
            { fecha: '05/12/2026 12:45', accion: 'Comprobante enviado', usuario: 'Javier López' },
          ],
        },
      ];
};

export const useInstructorState = (instructorId: string) => {
  const isCarlos = instructorId === 'inst_1';
  const prefix = `tcp_inst_v1_${instructorId}`;

  // 1. Disponibilidad State
  const [disponibilidad, setDisponibilidad] = useState<ConfigDisponibilidad>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_disponibilidad`);
      return saved ? JSON.parse(saved) : getInitialDisponibilidad(instructorId);
    } catch {
      return getInitialDisponibilidad(instructorId);
    }
  });

  // 2. Servicios State
  const [servicios, setServicios] = useState<ServicioTarifa[]>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_servicios`);
      return saved ? JSON.parse(saved) : getInitialServicios(instructorId);
    } catch {
      return getInitialServicios(instructorId);
    }
  });

  // 3. Gastos State
  const [gastos, setGastos] = useState<GastoProfesional[]>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_gastos`);
      return saved ? JSON.parse(saved) : getInitialGastos(instructorId);
    } catch {
      return getInitialGastos(instructorId);
    }
  });

  // 4. Comprobantes State
  const [comprobantes, setComprobantes] = useState<ComprobantePago[]>(() => {
    try {
      const saved = localStorage.getItem(`${prefix}_comprobantes`);
      return saved ? JSON.parse(saved) : getInitialComprobantes(instructorId);
    } catch {
      return getInitialComprobantes(instructorId);
    }
  });

  // Reset or reload when instructorId changes
  useEffect(() => {
    try {
      const savedDisp = localStorage.getItem(`${prefix}_disponibilidad`);
      setDisponibilidad(savedDisp ? JSON.parse(savedDisp) : getInitialDisponibilidad(instructorId));

      const savedSrv = localStorage.getItem(`${prefix}_servicios`);
      setServicios(savedSrv ? JSON.parse(savedSrv) : getInitialServicios(instructorId));

      const savedGst = localStorage.getItem(`${prefix}_gastos`);
      setGastos(savedGst ? JSON.parse(savedGst) : getInitialGastos(instructorId));

      const savedCmp = localStorage.getItem(`${prefix}_comprobantes`);
      setComprobantes(savedCmp ? JSON.parse(savedCmp) : getInitialComprobantes(instructorId));
    } catch {
      setDisponibilidad(getInitialDisponibilidad(instructorId));
      setServicios(getInitialServicios(instructorId));
      setGastos(getInitialGastos(instructorId));
      setComprobantes(getInitialComprobantes(instructorId));
    }
  }, [instructorId, prefix]);

  // Persist handlers
  const saveDisponibilidad = useCallback(
    (newConfig: ConfigDisponibilidad) => {
      setDisponibilidad(newConfig);
      try {
        localStorage.setItem(`${prefix}_disponibilidad`, JSON.stringify(newConfig));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  const saveServicios = useCallback(
    (newServicios: ServicioTarifa[]) => {
      setServicios(newServicios);
      try {
        localStorage.setItem(`${prefix}_servicios`, JSON.stringify(newServicios));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  const saveGastos = useCallback(
    (newGastos: GastoProfesional[]) => {
      setGastos(newGastos);
      try {
        localStorage.setItem(`${prefix}_gastos`, JSON.stringify(newGastos));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  const saveComprobantes = useCallback(
    (newComprobantes: ComprobantePago[]) => {
      setComprobantes(newComprobantes);
      try {
        localStorage.setItem(`${prefix}_comprobantes`, JSON.stringify(newComprobantes));
      } catch (e) {
        console.error(e);
      }
    },
    [prefix]
  );

  // Financial calculations derived from real approved receipts + base classes
  const financialTotals = useMemo(() => {
    const baseVerified = comprobantes
      .filter((c) => c.estado === 'Aprobado')
      .reduce((sum, c) => sum + c.importeReportado, 0);

    const basePending = comprobantes
      .filter((c) => c.estado === 'Pendiente' || c.estado === 'Corrección solicitada')
      .reduce((sum, c) => sum + c.importeEsperado, 0);

    const historicalVerifiedBonus = isCarlos ? 950.0 : 540.0;
    const totalVerified = baseVerified + historicalVerifiedBonus;
    const totalPending = basePending;
    const totalReported = totalVerified + totalPending;

    const totalGastos = gastos.reduce((sum, g) => sum + g.monto, 0);
    const resultadoEstimado = Math.max(0, totalVerified - totalGastos);

    const totalClasesAprobadas = comprobantes.filter((c) => c.estado === 'Aprobado').length + (isCarlos ? 26 : 16);
    const totalHorasImpartidas = isCarlos ? 52.5 : 31.0;

    const ingresoPromedioClase = totalClasesAprobadas > 0 ? totalVerified / totalClasesAprobadas : 0;
    const ingresoPromedioHora = totalHorasImpartidas > 0 ? totalVerified / totalHorasImpartidas : 0;

    return {
      totalReported,
      totalVerified,
      totalPending,
      totalGastos,
      resultadoEstimado,
      ingresoPromedioClase,
      ingresoPromedioHora,
      totalClasesAprobadas,
      totalHorasImpartidas,
    };
  }, [comprobantes, gastos, isCarlos]);

  // Actions for Comprobantes
  const approveReceipt = useCallback(
    (id: string, reviewerName: string) => {
      const updated = comprobantes.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            estado: 'Aprobado' as const,
            historial: [
              ...c.historial,
              {
                fecha: new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' }),
                accion: 'Comprobante verificado y aprobado. Ingreso acreditado.',
                usuario: reviewerName,
              },
            ],
          };
        }
        return c;
      });
      saveComprobantes(updated);
    },
    [comprobantes, saveComprobantes]
  );

  const rejectReceipt = useCallback(
    (id: string, motivo: string, reviewerName: string) => {
      const updated = comprobantes.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            estado: 'Rechazado' as const,
            motivoRechazo: motivo,
            historial: [
              ...c.historial,
              {
                fecha: new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' }),
                accion: `Comprobante rechazado. Motivo: ${motivo}`,
                usuario: reviewerName,
              },
            ],
          };
        }
        return c;
      });
      saveComprobantes(updated);
    },
    [comprobantes, saveComprobantes]
  );

  const requestCorrection = useCallback(
    (id: string, motivo: string, reviewerName: string) => {
      const updated = comprobantes.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            estado: 'Corrección solicitada' as const,
            motivoRechazo: motivo,
            historial: [
              ...c.historial,
              {
                fecha: new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' }),
                accion: `Corrección solicitada al alumno. Motivo: ${motivo}`,
                usuario: reviewerName,
              },
            ],
          };
        }
        return c;
      });
      saveComprobantes(updated);
    },
    [comprobantes, saveComprobantes]
  );

  const addReceiptObservation = useCallback(
    (id: string, observacion: string, reviewerName: string) => {
      const updated = comprobantes.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            observacionInterna: observacion,
            historial: [
              ...c.historial,
              {
                fecha: new Date().toLocaleString('es-PA', { dateStyle: 'short', timeStyle: 'short' }),
                accion: `Nota interna registrada: ${observacion}`,
                usuario: reviewerName,
              },
            ],
          };
        }
        return c;
      });
      saveComprobantes(updated);
    },
    [comprobantes, saveComprobantes]
  );

  // Actions for Gastos
  const addGasto = useCallback(
    (gasto: Omit<GastoProfesional, 'id'>) => {
      const newGasto: GastoProfesional = {
        ...gasto,
        id: `gst_${Date.now()}`,
      };
      saveGastos([newGasto, ...gastos]);
    },
    [gastos, saveGastos]
  );

  const deleteGasto = useCallback(
    (id: string) => {
      saveGastos(gastos.filter((g) => g.id !== id));
    },
    [gastos, saveGastos]
  );

  // Actions for Servicios
  const addServicio = useCallback(
    (servicio: Omit<ServicioTarifa, 'id'>) => {
      const newServicio: ServicioTarifa = {
        ...servicio,
        id: `srv_${Date.now()}`,
      };
      saveServicios([...servicios, newServicio]);
    },
    [servicios, saveServicios]
  );

  const updateServicio = useCallback(
    (id: string, patch: Partial<ServicioTarifa>) => {
      saveServicios(servicios.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    },
    [servicios, saveServicios]
  );

  const duplicateServicio = useCallback(
    (id: string) => {
      const found = servicios.find((s) => s.id === id);
      if (!found) return;
      const copy: ServicioTarifa = {
        ...found,
        id: `srv_${Date.now()}`,
        nombre: `${found.nombre} (Copia)`,
      };
      saveServicios([...servicios, copy]);
    },
    [servicios, saveServicios]
  );

  const toggleServicioStatus = useCallback(
    (id: string) => {
      saveServicios(servicios.map((s) => (s.id === id ? { ...s, activo: !s.activo } : s)));
    },
    [servicios, saveServicios]
  );

  const deleteServicio = useCallback(
    (id: string) => {
      saveServicios(servicios.filter((s) => s.id !== id));
    },
    [servicios, saveServicios]
  );

  // CSV Exporters
  const exportMovementsCSV = useCallback(() => {
    const headers = ['ID', 'Fecha', 'Alumno', 'Servicio', 'Instalacion', 'Metodo', 'Referencia', 'Monto', 'Estado'];
    const rows = comprobantes.map((c) => [
      c.id,
      c.fechaPago,
      `"${c.alumnoNombre}"`,
      `"${c.servicioNombre}"`,
      `"${c.sedeNombre}"`,
      `"${c.metodoPago}"`,
      `"${c.referenciaBancaria}"`,
      c.importeReportado.toFixed(2),
      c.estado,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `movimientos_ingresos_${instructorId}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [comprobantes, instructorId]);

  return {
    disponibilidad,
    saveDisponibilidad,
    servicios,
    saveServicios,
    addServicio,
    updateServicio,
    duplicateServicio,
    toggleServicioStatus,
    deleteServicio,
    gastos,
    saveGastos,
    addGasto,
    deleteGasto,
    comprobantes,
    saveComprobantes,
    approveReceipt,
    rejectReceipt,
    requestCorrection,
    addReceiptObservation,
    financialTotals,
    exportMovementsCSV,
  };
};
