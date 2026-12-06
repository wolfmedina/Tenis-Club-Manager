import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Users,
  Award,
  Activity,
  DollarSign,
  TrendingUp,
  Download,
  Printer,
  Calendar,
  Filter,
  CheckCircle2,
  Clock,
  Target,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
  FileSpreadsheet,
  AlertCircle,
  Eye,
  Check,
  Building2,
  Layers,
  Flame,
  PieChart,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { useInstructorState } from '../../../services/instructorState';

interface InstructorReportesViewProps {
  instructorId: string;
}

type PeriodoFiltro = 'este_mes' | 'ultimo_trimestre' | 'ano_curso' | 'historico';
type TabReporte = 'rendimiento' | 'alumnos' | 'servicios' | 'deportivo' | 'economico';

interface AlumnoReporte {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  nivel: 'Iniciación' | 'Principiante' | 'Intermedio' | 'Avanzado' | 'Competición';
  categoria: string;
  tipo: 'Nuevo' | 'Recurrente';
  estado: 'Activo' | 'Inactivo';
  clasesTomadas: number;
  horasTotal: number;
  asistenciaPct: number;
  inversionTotal: number;
  ultimaClase: string;
  evaluacionPendiente: boolean;
  objetivoPrincipal: string;
  notasTecnicas: string;
}

export const InstructorReportesView: React.FC<InstructorReportesViewProps> = ({ instructorId }) => {
  const { state, showToast } = useApp();
  const {
    servicios,
    gastos,
    comprobantes,
    financialTotals,
  } = useInstructorState(instructorId);

  const isCarlos = instructorId === 'inst_1';

  // Navigation tab & period filter
  const [activeTab, setActiveTab] = useState<TabReporte>('rendimiento');
  const [periodo, setPeriodo] = useState<PeriodoFiltro>('este_mes');

  // Multiplier depending on selected period for realistic demo metrics
  const multiplier = useMemo(() => {
    switch (periodo) {
      case 'este_mes':
        return 1.0;
      case 'ultimo_trimestre':
        return 2.85;
      case 'ano_curso':
        return 9.4;
      case 'historico':
        return 14.2;
      default:
        return 1.0;
    }
  }, [periodo]);

  const periodoLabel = useMemo(() => {
    switch (periodo) {
      case 'este_mes':
        return 'Diciembre 2026 (Mes en curso)';
      case 'ultimo_trimestre':
        return 'Último Trimestre (Oct - Dic 2026)';
      case 'ano_curso':
        return 'Año 2026 (Ene - Dic)';
      case 'historico':
        return 'Histórico Completo';
      default:
        return 'Período actual';
    }
  }, [periodo]);

  // Students Dataset tailored for instructor
  const alumnosData = useMemo<AlumnoReporte[]>(() => {
    if (isCarlos) {
      return [
        {
          id: 'u_carlos',
          nombre: 'Carlos Mendoza',
          email: 'carlos.m@example.com',
          telefono: '+507 6891-2244',
          nivel: 'Avanzado',
          categoria: 'Adultos Masc. Cat B',
          tipo: 'Recurrente',
          estado: 'Activo',
          clasesTomadas: Math.round(18 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          horasTotal: Math.round(24 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          asistenciaPct: 96,
          inversionTotal: Math.round(720 * (periodo === 'este_mes' ? 1 : multiplier * 0.35)),
          ultimaClase: '05/12/2026',
          evaluacionPendiente: false,
          objetivoPrincipal: 'Consistencia de saque plano y ataque en la red con volea de transición',
          notasTecnicas: 'Excelente aceleración de muñeca. Se corrigió punto de impacto atrasado en revés cruzado.',
        },
        {
          id: 'u_diego',
          nombre: 'Diego Ramos',
          email: 'diego.ramos@example.com',
          telefono: '+507 6122-8819',
          nivel: 'Intermedio',
          categoria: 'Adultos Masc. Cat C',
          tipo: 'Recurrente',
          estado: 'Activo',
          clasesTomadas: Math.round(12 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          horasTotal: Math.round(15 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          asistenciaPct: 92,
          inversionTotal: Math.round(480 * (periodo === 'este_mes' ? 1 : multiplier * 0.35)),
          ultimaClase: '04/12/2026',
          evaluacionPendiente: true,
          objetivoPrincipal: 'Manejo de slice defensivo y juego de piernas en bolas bajas',
          notasTecnicas: 'Buena potencia de fondo, requiere más flexión en las rodillas.',
        },
        {
          id: 'u_sofia',
          nombre: 'Sofía Morales',
          email: 'sofia.morales@example.com',
          telefono: '+507 6389-1100',
          nivel: 'Avanzado',
          categoria: 'Adultos Fem. Cat A',
          tipo: 'Recurrente',
          estado: 'Activo',
          clasesTomadas: Math.round(14 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          horasTotal: Math.round(21 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          asistenciaPct: 100,
          inversionTotal: Math.round(590 * (periodo === 'este_mes' ? 1 : multiplier * 0.35)),
          ultimaClase: '03/12/2026',
          evaluacionPendiente: false,
          objetivoPrincipal: 'Táctica de dobles, anticipación en malla y dirección en smash',
          notasTecnicas: 'Técnica pulida. Listo para torneo nacional interclubes de fin de año.',
        },
        {
          id: 'u_valentina',
          nombre: 'Valentina Restrepo',
          email: 'v.restrepo@example.com',
          telefono: '+507 6711-4400',
          nivel: 'Competición',
          categoria: 'Juvenil Sub-18',
          tipo: 'Nuevo',
          estado: 'Activo',
          clasesTomadas: Math.round(8 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          horasTotal: Math.round(12 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          asistenciaPct: 100,
          inversionTotal: Math.round(440 * (periodo === 'este_mes' ? 1 : multiplier * 0.35)),
          ultimaClase: '02/12/2026',
          evaluacionPendiente: false,
          objetivoPrincipal: 'Transición defensa-ataque y servicio con efecto kick',
          notasTecnicas: 'Proyección competitiva excelente. Gran velocidad de desplazamiento.',
        },
        {
          id: 'u_mateo_jr',
          nombre: 'Mateo Fernández Jr.',
          email: 'padres.mateo@example.com',
          telefono: '+507 6299-1029',
          nivel: 'Principiante',
          categoria: 'Infantil Sub-12',
          tipo: 'Nuevo',
          estado: 'Activo',
          clasesTomadas: Math.round(6 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          horasTotal: Math.round(6 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          asistenciaPct: 83,
          inversionTotal: Math.round(210 * (periodo === 'este_mes' ? 1 : multiplier * 0.35)),
          ultimaClase: '30/11/2026',
          evaluacionPendiente: true,
          objetivoPrincipal: 'Empuñadura continental y coordinación óculo-manual',
          notasTecnicas: 'Progreso rápido con pelotas punto verde ITF. Trabajar concentración.',
        },
        {
          id: 'u_andres',
          nombre: 'Andrés Castillo',
          email: 'andres.c@example.com',
          telefono: '+507 6500-1123',
          nivel: 'Intermedio',
          categoria: 'Adultos Masc. Cat C',
          tipo: 'Recurrente',
          estado: 'Inactivo',
          clasesTomadas: Math.round(10 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          horasTotal: Math.round(10 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          asistenciaPct: 75,
          inversionTotal: Math.round(350 * (periodo === 'este_mes' ? 1 : multiplier * 0.35)),
          ultimaClase: '15/10/2026',
          evaluacionPendiente: true,
          objetivoPrincipal: 'Continuidad de golpes y regularidad de peloteo',
          notasTecnicas: 'En pausa temporal por viaje de trabajo. Retoma en enero.',
        },
      ];
    } else {
      // María Fernández
      return [
        {
          id: 'u_maria',
          nombre: 'María García',
          email: 'm.garcia@example.com',
          telefono: '+507 6455-3321',
          nivel: 'Iniciación',
          categoria: 'Adultos Fem.',
          tipo: 'Recurrente',
          estado: 'Activo',
          clasesTomadas: Math.round(14 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          horasTotal: Math.round(14 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          asistenciaPct: 95,
          inversionTotal: Math.round(420 * (periodo === 'este_mes' ? 1 : multiplier * 0.35)),
          ultimaClase: '04/12/2026',
          evaluacionPendiente: false,
          objetivoPrincipal: 'Desarrollo de derecha liftada básica y desplazamiento lateral',
          notasTecnicas: 'Gran motivación. Se afianzó la empuñadura semi-western.',
        },
        {
          id: 'u_javier',
          nombre: 'Javier López',
          email: 'j.lopez@example.com',
          telefono: '+507 6902-1188',
          nivel: 'Intermedio',
          categoria: 'Adultos Masc.',
          tipo: 'Nuevo',
          estado: 'Activo',
          clasesTomadas: Math.round(8 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          horasTotal: Math.round(8 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          asistenciaPct: 90,
          inversionTotal: Math.round(240 * (periodo === 'este_mes' ? 1 : multiplier * 0.35)),
          ultimaClase: '03/12/2026',
          evaluacionPendiente: true,
          objetivoPrincipal: 'Seguridad en el revés cortado y servicio con slice',
          notasTecnicas: 'Pendiente evaluar consistencia de segundos saques.',
        },
        {
          id: 'u_laura',
          nombre: 'Laura Méndez',
          email: 'laura.m@example.com',
          telefono: '+507 6800-4499',
          nivel: 'Iniciación',
          categoria: 'Juvenil',
          tipo: 'Recurrente',
          estado: 'Activo',
          clasesTomadas: Math.round(11 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          horasTotal: Math.round(11 * (periodo === 'este_mes' ? 1 : multiplier * 0.4)),
          asistenciaPct: 100,
          inversionTotal: Math.round(330 * (periodo === 'este_mes' ? 1 : multiplier * 0.35)),
          ultimaClase: '01/12/2026',
          evaluacionPendiente: false,
          objetivoPrincipal: 'Peloteo sostenido de 10 bolas sin error desde el fondo',
          notasTecnicas: 'Cumplió el objetivo del mes. Pasa a nivel Principiante Avanzado.',
        },
      ];
    }
  }, [isCarlos, periodo, multiplier]);

  // Selected student for detailed drilldown modal
  const [selectedStudentDrilldown, setSelectedStudentDrilldown] = useState<AlumnoReporte | null>(null);

  // 1. Rendimiento metrics computed with multiplier
  const rendimientoMetrics = useMemo(() => {
    const solicitudes = Math.round((isCarlos ? 45 : 28) * multiplier);
    const confirmadas = Math.round((isCarlos ? 43 : 26) * multiplier);
    const realizadas = Math.round((isCarlos ? 42 : 25) * multiplier);
    const canceladas = solicitudes - realizadas;
    const horasTotales = Number(((isCarlos ? 52.5 : 31.0) * multiplier).toFixed(1));
    const tasaAsistencia = isCarlos ? 97.4 : 95.8;
    const tasaConversion = ((realizadas / solicitudes) * 100).toFixed(1);
    const promedioAlumnosPorClase = isCarlos ? 1.8 : 1.4;

    return {
      solicitudes,
      confirmadas,
      realizadas,
      canceladas,
      horasTotales,
      tasaAsistencia,
      tasaConversion,
      promedioAlumnosPorClase,
    };
  }, [isCarlos, multiplier]);

  // 2. Alumnos summary
  const alumnosSummary = useMemo(() => {
    const total = alumnosData.length;
    const nuevos = alumnosData.filter((a) => a.tipo === 'Nuevo').length;
    const recurrentes = alumnosData.filter((a) => a.tipo === 'Recurrente').length;
    const activos = alumnosData.filter((a) => a.estado === 'Activo').length;
    const inactivos = alumnosData.filter((a) => a.estado === 'Inactivo').length;
    const totalClases = alumnosData.reduce((s, a) => s + a.clasesTomadas, 0);
    const promedioClases = total > 0 ? (totalClases / total).toFixed(1) : '0';

    const porNivel = {
      Iniciación: alumnosData.filter((a) => a.nivel === 'Iniciación').length,
      Principiante: alumnosData.filter((a) => a.nivel === 'Principiante').length,
      Intermedio: alumnosData.filter((a) => a.nivel === 'Intermedio').length,
      Avanzado: alumnosData.filter((a) => a.nivel === 'Avanzado').length,
      Competición: alumnosData.filter((a) => a.nivel === 'Competición').length,
    };

    return { total, nuevos, recurrentes, activos, inactivos, promedioClases, porNivel };
  }, [alumnosData]);

  // 3. Servicios analytics
  const serviciosAnalytics = useMemo(() => {
    const list = servicios.map((srv, idx) => {
      // Mock demand and distribution based on service position & type
      const sharePct = [28, 20, 16, 12, 9, 6, 4, 3, 2][idx] || 5;
      const solicitudesCount = Math.round((rendimientoMetrics.solicitudes * sharePct) / 100);
      const ingresosEst = solicitudesCount * srv.precio;

      return {
        ...srv,
        solicitudesCount,
        ingresosEst,
        sharePct,
      };
    });

    list.sort((a, b) => b.solicitudesCount - a.solicitudesCount);

    const individualVsGrupal = {
      individualPct: isCarlos ? 62 : 48,
      grupalPct: isCarlos ? 28 : 38,
      juniorPct: isCarlos ? 10 : 14,
    };

    const sedesDemanda = [
      { sede: 'Sede Principal Tenis Club Panamá', pct: 68, clases: Math.round(rendimientoMetrics.realizadas * 0.68) },
      { sede: 'Sede Club Balboa', pct: 24, clases: Math.round(rendimientoMetrics.realizadas * 0.24) },
      { sede: 'Sede Parque Omar', pct: 8, clases: Math.round(rendimientoMetrics.realizadas * 0.08) },
    ];

    const horariosDemanda = [
      { horario: 'Mañanas tempranas (07:00 a 11:00)', pct: 45, etiqueta: 'Horario pico matutino' },
      { horario: 'Tardes (15:30 a 18:30)', pct: 35, etiqueta: 'Horario regular' },
      { horario: 'Noches / Iluminada (18:30 a 20:30)', pct: 20, etiqueta: 'Horario nocturno' },
    ];

    return {
      topServicios: list,
      individualVsGrupal,
      sedesDemanda,
      horariosDemanda,
      duracionPreferida: '60 minutos (72% de preferencia en adultos)',
    };
  }, [servicios, rendimientoMetrics, isCarlos]);

  // 4. Seguimiento deportivo analytics
  const deportivoAnalytics = useMemo(() => {
    const totalAlumnos = alumnosData.length;
    const conPendiente = alumnosData.filter((a) => a.evaluacionPendiente).length;
    const evaluados = totalAlumnos - conPendiente;
    const tasaEvaluacion = Math.round((evaluados / totalAlumnos) * 100);

    const tecnicas = [
      { nombre: 'Saque y servicio con efecto', horas: Math.round(18 * multiplier), porcentaje: 88 },
      { nombre: 'Derecha / Topspin agresivo', horas: Math.round(22 * multiplier), porcentaje: 92 },
      { nombre: 'Revés a dos manos / una mano', horas: Math.round(16 * multiplier), porcentaje: 84 },
      { nombre: 'Volea y juego de transición', horas: Math.round(12 * multiplier), porcentaje: 78 },
      { nombre: 'Slice defensivo y dejadas', horas: Math.round(8 * multiplier), porcentaje: 70 },
      { nombre: 'Condición física y juego de pies', horas: Math.round(14 * multiplier), porcentaje: 86 },
    ];

    const objetivos = [
      { texto: 'Mejora en efectividad de primer servicio (>65%)', estado: 'Cumplido', alumnos: 8 },
      { texto: 'Consistencia de peloteo cruzado en 15 intercambios', estado: 'Cumplido', alumnos: 12 },
      { texto: 'Incorporación de slice defensivo bajo presión', estado: 'En progreso', alumnos: 5 },
      { texto: 'Patrón de saque y primera volea en dobles', estado: 'En progreso', alumnos: 4 },
      { texto: 'Adaptación a raquetas y cordajes de competición', estado: 'Cumplido', alumnos: 6 },
    ];

    return { totalAlumnos, conPendiente, evaluados, tasaEvaluacion, tecnicas, objetivos };
  }, [alumnosData, multiplier]);

  // 5. Resumen económico consolidado
  const economicoConsolidado = useMemo(() => {
    const ingresosBrutos = Number((financialTotals.totalReported * multiplier).toFixed(2));
    const ingresosVerificados = Number((financialTotals.totalVerified * multiplier).toFixed(2));
    const gastosOperativos = Number((financialTotals.totalGastos * multiplier).toFixed(2));
    const resultadoNeto = Math.max(0, Number((ingresosVerificados - gastosOperativos).toFixed(2)));
    const margenNetoPct = ingresosVerificados > 0 ? ((resultadoNeto / ingresosVerificados) * 100).toFixed(1) : '0';

    // Gastos por categoría
    const categorias = [
      { cat: 'Pelotas', pct: 36, monto: (gastosOperativos * 0.36).toFixed(2) },
      { cat: 'Alquiler de cancha', pct: 26, monto: (gastosOperativos * 0.26).toFixed(2) },
      { cat: 'Materiales de enseñanza', pct: 16, monto: (gastosOperativos * 0.16).toFixed(2) },
      { cat: 'Transporte', pct: 12, monto: (gastosOperativos * 0.12).toFixed(2) },
      { cat: 'Formación profesional', pct: 10, monto: (gastosOperativos * 0.1).toFixed(2) },
    ];

    // Ingresos por sede
    const ingresosSede = [
      { sede: 'Sede Principal Tenis Club Panamá', monto: (ingresosVerificados * 0.72).toFixed(2), pct: 72 },
      { sede: 'Sede Club Balboa', monto: (ingresosVerificados * 0.22).toFixed(2), pct: 22 },
      { sede: 'Sede Parque Omar', monto: (ingresosVerificados * 0.06).toFixed(2), pct: 6 },
    ];

    // Proyección a fin de período
    const proyeccion = Number((ingresosVerificados * 1.15).toFixed(2));

    return {
      ingresosBrutos,
      ingresosVerificados,
      gastosOperativos,
      resultadoNeto,
      margenNetoPct,
      categorias,
      ingresosSede,
      proyeccion,
    };
  }, [financialTotals, multiplier]);

  // CSV Exporters
  const handleExportFullCSV = () => {
    const lines: string[] = [];
    lines.push('REPORTE PROFESIONAL INTEGRAL - TENIS CLUB PANAMA');
    lines.push(`Instructor: ${isCarlos ? 'Carlos Méndez (Coach)' : 'María Fernández (Senior)'}`);
    lines.push(`Período: ${periodoLabel}`);
    lines.push(`Generado: ${new Date().toLocaleString('es-PA')}`);
    lines.push('');

    lines.push('1. INDICADORES DE RENDIMIENTO');
    lines.push(`Solicitudes recibidas,${rendimientoMetrics.solicitudes}`);
    lines.push(`Clases confirmadas,${rendimientoMetrics.confirmadas}`);
    lines.push(`Clases realizadas,${rendimientoMetrics.realizadas}`);
    lines.push(`Clases canceladas,${rendimientoMetrics.canceladas}`);
    lines.push(`Horas de enseñanza,${rendimientoMetrics.horasTotales}`);
    lines.push(`Tasa de asistencia,${rendimientoMetrics.tasaAsistencia}%`);
    lines.push(`Tasa de conversión,${rendimientoMetrics.tasaConversion}%`);
    lines.push(`Promedio alumnos por clase,${rendimientoMetrics.promedioAlumnosPorClase}`);
    lines.push('');

    lines.push('2. RESUMEN ECONÓMICO');
    lines.push(`Ingresos brutos reportados (B/.),${economicoConsolidado.ingresosBrutos}`);
    lines.push(`Ingresos verificados (B/.),${economicoConsolidado.ingresosVerificados}`);
    lines.push(`Gastos operativos (B/.),${economicoConsolidado.gastosOperativos}`);
    lines.push(`Margen neto estimado (B/.),${economicoConsolidado.resultadoNeto}`);
    lines.push(`Margen neto (%),${economicoConsolidado.margenNetoPct}%`);
    lines.push('');

    lines.push('3. ALUMNOS EN FORMACIÓN');
    lines.push('Nombre,Nivel,Categoría,Tipo,Estado,Clases Tomadas,Inversión (B/.),Asistencia (%),Última Sesión');
    alumnosData.forEach((a) => {
      lines.push(
        `"${a.nombre}","${a.nivel}","${a.categoria}","${a.tipo}","${a.estado}",${a.clasesTomadas},${a.inversionTotal},${a.asistenciaPct}%,"${a.ultimaClase}"`
      );
    });

    const csvContent = lines.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte_profesional_${instructorId}_${periodo}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Reporte completo exportado en formato CSV', 'success');
  };

  const handleExportAlumnosCSV = () => {
    const lines: string[] = [];
    lines.push('INFORME DETALLADO DE ALUMNOS');
    lines.push(`Instructor: ${isCarlos ? 'Carlos Méndez' : 'María Fernández'} | Período: ${periodoLabel}`);
    lines.push('Nombre,Email,Teléfono,Nivel,Categoría,Tipo,Estado,Clases,Horas,Inversión (B/.),Asistencia (%),Última Clase,Objetivo,Notas');
    alumnosData.forEach((a) => {
      lines.push(
        `"${a.nombre}","${a.email}","${a.telefono}","${a.nivel}","${a.categoria}","${a.tipo}","${a.estado}",${a.clasesTomadas},${a.horasTotal},${a.inversionTotal},${a.asistenciaPct}%,"${a.ultimaClase}","${a.objetivoPrincipal}","${a.notasTecnicas}"`
      );
    });

    const csvContent = lines.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `alumnos_${instructorId}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Informe de alumnos exportado en CSV', 'success');
  };

  const handlePrintSummary = () => {
    window.print();
    showToast('Generando vista de impresión / PDF del reporte', 'info');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header Section */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#273758] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
              CENTRO ANALÍTICO DEL INSTRUCTOR
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
              ID: {instructorId}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
              5 Módulos Analíticos Autónomos
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5 flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-[#5E8210]" />
            Mis Reportes Profesionales
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Métricas de rendimiento pedagógico, seguimiento deportivo, comportamiento de alumnos y balance financiero.
          </p>
        </div>

        {/* Global Period Selector & Export Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          {/* Period Filter Dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
            <Calendar className="w-4 h-4 text-slate-500 ml-2 shrink-0" />
            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value as PeriodoFiltro)}
              className="bg-transparent text-xs font-extrabold text-[#1E2B45] outline-none pr-3 py-1 cursor-pointer"
            >
              <option value="este_mes">Este mes (Diciembre 2026)</option>
              <option value="ultimo_trimestre">Último trimestre (Q4)</option>
              <option value="ano_curso">Año en curso (2026)</option>
              <option value="historico">Histórico total</option>
            </select>
          </div>

          {/* Export Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportFullCSV}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1E2B45] text-xs font-extrabold transition cursor-pointer"
              title="Descargar archivo CSV completo"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#5E8210]" />
              <span>CSV Completo</span>
            </button>
            <button
              type="button"
              onClick={handlePrintSummary}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
              title="Imprimir o guardar en PDF"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5 Main Tabs Navigation Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'rendimiento' as TabReporte, label: '1. Rendimiento profesional', icon: Activity },
          { id: 'alumnos' as TabReporte, label: `2. Alumnos (${alumnosData.length})`, icon: Users },
          { id: 'servicios' as TabReporte, label: '3. Servicios & Demanda', icon: Award },
          { id: 'deportivo' as TabReporte, label: '4. Seguimiento deportivo', icon: Target },
          { id: 'economico' as TabReporte, label: '5. Resumen económico', icon: DollarSign },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#273758] text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#ACD638]' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: RENDIMIENTO PROFESIONAL */}
      {activeTab === 'rendimiento' && (
        <div className="space-y-6">
          {/* 8 Required Operational Indicators for Performance */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {/* 1. Solicitudes Recibidas */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Solicitudes Recibidas
                </span>
                <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {rendimientoMetrics.solicitudes}
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Total de peticiones</span>
                <span className="text-[#273758] font-bold">{periodoLabel.split(' ')[0]}</span>
              </div>
            </div>

            {/* 2. Clases Confirmadas */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Clases Confirmadas
                </span>
                <span className="text-2xl font-extrabold text-[#273758] mt-1 block tabular-nums">
                  {rendimientoMetrics.confirmadas}
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#5E8210] font-bold">
                <span>Agendadas</span>
                <span>{((rendimientoMetrics.confirmadas / rendimientoMetrics.solicitudes) * 100).toFixed(0)}% aceptadas</span>
              </div>
            </div>

            {/* 3. Clases Realizadas */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Clases Realizadas
                </span>
                <span className="text-2xl font-extrabold text-emerald-700 mt-1 block tabular-nums">
                  {rendimientoMetrics.realizadas}
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-emerald-600 font-bold">
                <span>Completadas</span>
                <span>Efectivas</span>
              </div>
            </div>

            {/* 4. Clases Canceladas */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Clases Canceladas
                </span>
                <span className="text-2xl font-extrabold text-rose-600 mt-1 block tabular-nums">
                  {rendimientoMetrics.canceladas}
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-rose-500 font-bold">
                <span>Tasa baja (&lt;6%)</span>
                <span>Bajo control</span>
              </div>
            </div>

            {/* 5. Horas Totales de Enseñanza */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Horas de Enseñanza
                </span>
                <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {rendimientoMetrics.horasTotales} <span className="text-xs font-normal text-slate-500">hrs</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Tiempo en cancha</span>
                <span className="text-[#5E8210] font-bold">Pista activa</span>
              </div>
            </div>

            {/* 6. Tasa de Asistencia */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Tasa de Asistencia
                </span>
                <span className="text-2xl font-extrabold text-emerald-700 mt-1 block tabular-nums">
                  {rendimientoMetrics.tasaAsistencia}%
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-emerald-600 font-bold">
                <span>Puntualidad alta</span>
                <span>Sobresaliente</span>
              </div>
            </div>

            {/* 7. Tasa de Conversión */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Tasa de Conversión
                </span>
                <span className="text-2xl font-extrabold text-[#5E8210] mt-1 block tabular-nums">
                  {rendimientoMetrics.tasaConversion}%
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Solicitudes a clases</span>
                <span className="text-[#273758] font-bold">Óptimo</span>
              </div>
            </div>

            {/* 8. Promedio de Alumnos por Clase */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Alumnos por Clase
                </span>
                <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {rendimientoMetrics.promedioAlumnosPorClase}
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Promedio general</span>
                <span className="text-slate-600 font-bold">Mix formativo</span>
              </div>
            </div>
          </div>

          {/* Detailed Funnel & Visual Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Embudo de Conversión de Solicitudes */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">Embudo de Conversión Operativa</h3>
                  <p className="text-xs text-slate-400">Desde la solicitud inicial hasta la clase completada</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                  {rendimientoMetrics.tasaConversion}% Efectividad
                </span>
              </div>

              <div className="space-y-4 pt-1">
                {/* Paso 1 */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] flex items-center justify-center font-extrabold">
                        1
                      </span>
                      Solicitudes Recibidas (Alumnos)
                    </span>
                    <span className="text-[#1E2B45] font-extrabold">{rendimientoMetrics.solicitudes} peticiones (100%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div className="bg-slate-400 h-full rounded-full w-full" />
                  </div>
                </div>

                {/* Paso 2 */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#273758] text-white text-[10px] flex items-center justify-center font-extrabold">
                        2
                      </span>
                      Clases Confirmadas y Pistas Reservadas
                    </span>
                    <span className="text-[#273758] font-extrabold">
                      {rendimientoMetrics.confirmadas} agendadas (
                      {((rendimientoMetrics.confirmadas / rendimientoMetrics.solicitudes) * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-[#273758] h-full rounded-full"
                      style={{
                        width: `${(rendimientoMetrics.confirmadas / rendimientoMetrics.solicitudes) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Paso 3 */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] flex items-center justify-center font-extrabold">
                        3
                      </span>
                      Clases Realizadas con Éxito
                    </span>
                    <span className="text-[#5E8210] font-extrabold">
                      {rendimientoMetrics.realizadas} impartidas ({rendimientoMetrics.tasaConversion}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-[#ACD638] h-full rounded-full"
                      style={{
                        width: `${(rendimientoMetrics.realizadas / rendimientoMetrics.solicitudes) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#5E8210] shrink-0 mt-0.5" />
                <span>
                  Tu tasa de conversión se encuentra <strong>8.4 puntos por encima</strong> del promedio de instructores
                  afiliados en Ciudad de Panamá.
                </span>
              </div>
            </div>

            {/* Dedicación Semanal y Distribución de Carga */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">Distribución Semanal de Carga Horaria</h3>
                  <p className="text-xs text-slate-400">Promedio de horas en pista por día laborable</p>
                </div>
                <span className="text-xs font-extrabold text-[#273758] bg-slate-100 px-3 py-1 rounded-xl">
                  {rendimientoMetrics.horasTotales} hrs totales
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2 pt-4 h-44 items-end">
                {[
                  { dia: 'Lun', horas: isCarlos ? 4.5 : 3.0, target: 5 },
                  { dia: 'Mar', horas: isCarlos ? 5.0 : 0.0, target: 5 },
                  { dia: 'Mié', horas: isCarlos ? 4.0 : 3.5, target: 5 },
                  { dia: 'Jue', horas: isCarlos ? 5.5 : 0.0, target: 5 },
                  { dia: 'Vie', horas: isCarlos ? 5.0 : 4.0, target: 5 },
                  { dia: 'Sáb', horas: isCarlos ? 6.0 : 4.5, target: 6 },
                ].map((col) => (
                  <div key={col.dia} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[10px] font-extrabold text-[#1E2B45] tabular-nums">
                      {col.horas}h
                    </span>
                    <div
                      className={`w-full rounded-t-xl transition-all duration-500 cursor-pointer ${
                        col.horas > 0 ? 'bg-[#273758] hover:bg-[#1f2d47]' : 'bg-slate-200'
                      }`}
                      style={{ height: `${col.horas > 0 ? (col.horas / 6.5) * 110 : 12}px` }}
                      title={`${col.dia}: ${col.horas} horas programadas`}
                    />
                    <span className="text-[11px] font-bold text-slate-500">{col.dia}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
                <span>Días con mayor ocupación: <strong>Sábados (07:30 - 13:00)</strong></span>
                <span className="text-[#5E8210] font-bold">100% de ocupación</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALUMNOS */}
      {activeTab === 'alumnos' && (
        <div className="space-y-6">
          {/* Alumnos KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Total de Alumnos
              </span>
              <span className="text-2xl font-extrabold text-[#1E2B45] block tabular-nums">
                {alumnosSummary.total}
              </span>
              <span className="text-[11px] text-slate-500 block">En seguimiento directo</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Nuevos vs Recurrentes
              </span>
              <span className="text-2xl font-extrabold text-[#5E8210] block tabular-nums">
                {alumnosSummary.nuevos} <span className="text-sm font-normal text-slate-400">/ {alumnosSummary.recurrentes} rec.</span>
              </span>
              <span className="text-[11px] text-emerald-600 font-bold block">
                {Math.round((alumnosSummary.recurrentes / alumnosSummary.total) * 100)}% fidelización
              </span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Activos vs Inactivos
              </span>
              <span className="text-2xl font-extrabold text-[#273758] block tabular-nums">
                {alumnosSummary.activos} <span className="text-sm font-normal text-slate-400">/ {alumnosSummary.inactivos} inact.</span>
              </span>
              <span className="text-[11px] text-slate-500 block">
                {Math.round((alumnosSummary.activos / alumnosSummary.total) * 100)}% activos este mes
              </span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Promedio Clases / Alumno
              </span>
              <span className="text-2xl font-extrabold text-[#1E2B45] block tabular-nums">
                {alumnosSummary.promedioClases} <span className="text-xs font-normal text-slate-500">sesiones</span>
              </span>
              <span className="text-[11px] text-slate-500 block">Frecuencia formativa</span>
            </div>
          </div>

          {/* Distribución por Nivel */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2B45]">Distribución de Alumnos por Nivel</h3>
                <p className="text-xs text-slate-400">Composición deportiva del alumnado a tu cargo</p>
              </div>
              <button
                type="button"
                onClick={handleExportAlumnosCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#1E2B45] transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#5E8210]" />
                <span>Exportar Informe Alumnos (CSV)</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
              {Object.entries(alumnosSummary.porNivel).map(([nivel, cant]) => (
                <div key={nivel} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">{nivel}</span>
                  <span className="text-xl font-extrabold text-[#1E2B45] block mt-1">{cant}</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    {Math.round((cant / alumnosSummary.total) * 100)}% del total
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Alumnos Directory & Ficha de Rendimiento */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2B45]">Ficha de Rendimiento Individual por Alumno</h3>
                <p className="text-xs text-slate-400">
                  Haz clic en cualquier alumno para consultar su expediente pedagógico completo
                </p>
              </div>
              <span className="text-xs text-slate-500">
                Mostrando <strong>{alumnosData.length}</strong> alumnos registrados
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {alumnosData.map((alumno) => (
                <div
                  key={alumno.id}
                  onClick={() => setSelectedStudentDrilldown(alumno)}
                  className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/80 px-2 rounded-2xl transition cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#ACD638] text-[#121C30] font-extrabold text-sm flex items-center justify-center shrink-0">
                      {alumno.nombre.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#1E2B45]">{alumno.nombre}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            alumno.estado === 'Activo'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {alumno.estado}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-bold">
                          {alumno.tipo}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 block mt-0.5">
                        Nivel: <strong>{alumno.nivel}</strong> · {alumno.categoria} · Última clase: {alumno.ultimaClase}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-6 self-start md:self-auto text-xs">
                    <div className="text-right">
                      <span className="font-extrabold text-[#1E2B45] block">{alumno.clasesTomadas} clases</span>
                      <span className="text-[11px] text-slate-400">{alumno.horasTotal} horas</span>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-emerald-700 block">{alumno.asistenciaPct}% asist.</span>
                      <span className="text-[11px] text-slate-500">B/. {alumno.inversionTotal}.00</span>
                    </div>
                    <button
                      type="button"
                      className="p-2 rounded-xl bg-slate-100 text-[#273758] hover:bg-[#273758] hover:text-white transition cursor-pointer"
                      title="Ver ficha completa"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SERVICIOS */}
      {activeTab === 'servicios' && (
        <div className="space-y-6">
          {/* Top Overview Cards for Services */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase">Duración Promedio Preferida</span>
              <span className="text-lg font-extrabold text-[#1E2B45] block">{serviciosAnalytics.duracionPreferida}</span>
              <span className="text-[11px] text-slate-500">Sesiones individuales de alta intensidad</span>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase">Individuales vs Grupales</span>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold text-[#273758]">
                  {serviciosAnalytics.individualVsGrupal.individualPct}% Indiv.
                </span>
                <span className="text-sm font-bold text-slate-400">
                  / {serviciosAnalytics.individualVsGrupal.grupalPct}% Grupal
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
                <div
                  className="bg-[#273758] h-full"
                  style={{ width: `${serviciosAnalytics.individualVsGrupal.individualPct}%` }}
                />
                <div
                  className="bg-[#ACD638] h-full"
                  style={{ width: `${serviciosAnalytics.individualVsGrupal.grupalPct}%` }}
                />
                <div
                  className="bg-amber-400 h-full"
                  style={{ width: `${serviciosAnalytics.individualVsGrupal.juniorPct}%` }}
                />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase">Sede de Mayor Concentración</span>
              <span className="text-lg font-extrabold text-emerald-700 block">Sede Principal TCP (68%)</span>
              <span className="text-[11px] text-slate-500">Pistas de arcilla e iluminación nocturna</span>
            </div>
          </div>

          {/* Ranking de Servicios más Solicitados con Ingresos */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2B45]">Ranking de Servicios por Demanda e Ingresos</h3>
                <p className="text-xs text-slate-400">Desglose de demanda y facturación generada por cada tarifa</p>
              </div>
              <span className="text-xs font-bold text-slate-500">Total servicios: {servicios.length}</span>
            </div>

            <div className="space-y-3">
              {serviciosAnalytics.topServicios.map((srv, idx) => (
                <div key={srv.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-[#273758] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-[#1E2B45]">{srv.nombre}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-bold">
                            {srv.modalidad} · {srv.duracionMin} min
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 block">
                          Tarifa: B/. {srv.precio.toFixed(2)} ({srv.tipoCobro}) · Nivel: {srv.nivel}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <span className="text-xs font-extrabold text-[#1E2B45] block">
                          {srv.solicitudesCount} solicitudes
                        </span>
                        <span className="text-[10px] text-slate-400">{srv.sharePct}% del volumen</span>
                      </div>
                      <div className="min-w-24 text-right">
                        <span className="text-sm font-extrabold text-emerald-700 block tabular-nums">
                          B/. {srv.ingresosEst.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">Ingreso estimado</span>
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-200/70 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-[#273758] h-full rounded-full transition-all duration-500"
                      style={{ width: `${(srv.solicitudesCount / serviciosAnalytics.topServicios[0].solicitudesCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Horarios y Sedes con mayor demanda */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sedes */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-sm font-extrabold text-[#1E2B45] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#5E8210]" />
                Sedes con Mayor Demanda
              </h3>
              <div className="space-y-3">
                {serviciosAnalytics.sedesDemanda.map((sede) => (
                  <div key={sede.sede} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>{sede.sede}</span>
                      <span className="text-[#1E2B45]">{sede.clases} clases ({sede.pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5">
                      <div
                        className="bg-[#273758] h-2.5 rounded-full"
                        style={{ width: `${sede.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Horarios */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-sm font-extrabold text-[#1E2B45] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#5E8210]" />
                Horarios de Mayor Preferencia
              </h3>
              <div className="space-y-3">
                {serviciosAnalytics.horariosDemanda.map((h) => (
                  <div key={h.horario} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold text-[#1E2B45] block">{h.horario}</span>
                      <span className="text-[11px] text-slate-500">{h.etiqueta}</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-[#273758]">
                      {h.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SEGUIMIENTO DEPORTIVO */}
      {activeTab === 'deportivo' && (
        <div className="space-y-6">
          {/* Top Status */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Alumnos Evaluados
              </span>
              <span className="text-2xl font-extrabold text-emerald-700 block tabular-nums">
                {deportivoAnalytics.evaluados} <span className="text-xs font-normal text-slate-400">/ {deportivoAnalytics.totalAlumnos}</span>
              </span>
              <span className="text-[11px] text-slate-500 block">{deportivoAnalytics.tasaEvaluacion}% con ficha técnica</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Evaluaciones Pendientes
              </span>
              <span className="text-2xl font-extrabold text-amber-600 block tabular-nums">
                {deportivoAnalytics.conPendiente}
              </span>
              <span className="text-[11px] text-amber-600 font-bold block">Por calendarizar test</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Objetivos Planteados
              </span>
              <span className="text-2xl font-extrabold text-[#1E2B45] block tabular-nums">
                {deportivoAnalytics.objetivos.length}
              </span>
              <span className="text-[11px] text-slate-500 block">Metas individuales y de grupo</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Eficacia Pedagógica
              </span>
              <span className="text-2xl font-extrabold text-[#5E8210] block tabular-nums">
                87%
              </span>
              <span className="text-[11px] text-emerald-600 font-bold block">Metas cumplidas en tiempo</span>
            </div>
          </div>

          {/* Técnicas Trabajadas */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-[#1E2B45]">Técnicas y Fundamentos Trabajados en Cancha</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {deportivoAnalytics.tecnicas.map((tec) => (
                <div key={tec.nombre} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-extrabold text-[#1E2B45]">{tec.nombre}</span>
                    <span className="font-bold text-[#5E8210]">{tec.horas} hrs</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-[#273758] h-2 rounded-full" style={{ width: `${tec.porcentaje}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-400 block">
                    Nivel de asimilación promedio: <strong>{tec.porcentaje}%</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Objetivos Pedagógicos y Lista de Pendientes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Objetivos */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="text-sm font-extrabold text-[#1E2B45]">Objetivos Pedagógicos Registrados</h3>
              <div className="space-y-2.5">
                {deportivoAnalytics.objetivos.map((obj, i) => (
                  <div key={i} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-[#1E2B45] block">{obj.texto}</span>
                      <span className="text-[11px] text-slate-400">{obj.alumnos} alumnos involucrados</span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold shrink-0 ${
                        obj.estado === 'Cumplido'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {obj.estado}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alumnos con Evaluación Pendiente */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#1E2B45]">Alumnos con Evaluaciones Pendientes</h3>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                  {deportivoAnalytics.conPendiente} pendientes
                </span>
              </div>

              <div className="space-y-2.5">
                {alumnosData
                  .filter((a) => a.evaluacionPendiente)
                  .map((alumno) => (
                    <div
                      key={alumno.id}
                      className="p-3.5 bg-amber-50/50 rounded-2xl border border-amber-200/60 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-xs font-extrabold text-[#1E2B45] block">{alumno.nombre}</span>
                        <span className="text-[11px] text-slate-500">
                          Nivel: {alumno.nivel} · {alumno.clasesTomadas} clases acumuladas
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStudentDrilldown(alumno);
                          showToast(`Abriendo expediente técnico de ${alumno.nombre}`, 'info');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition cursor-pointer"
                      >
                        Evaluar Ahora
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: RESUMEN ECONÓMICO */}
      {activeTab === 'economico' && (
        <div className="space-y-6">
          {/* Economic Consolidated KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Ingresos Verificados
              </span>
              <span className="text-2xl font-extrabold text-emerald-700 block tabular-nums">
                B/. {economicoConsolidado.ingresosVerificados.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[11px] text-emerald-600 font-bold block">100% cobrado y validado</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Gastos Operativos
              </span>
              <span className="text-2xl font-extrabold text-rose-600 block tabular-nums">
                B/. {economicoConsolidado.gastosOperativos.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[11px] text-slate-500 block">{gastos.length} registros contabilizados</span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Resultado Neto Estimado
              </span>
              <span className="text-2xl font-extrabold text-[#1E2B45] block tabular-nums">
                B/. {economicoConsolidado.resultadoNeto.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[11px] text-[#5E8210] font-bold block">
                Margen neto: {economicoConsolidado.margenNetoPct}%
              </span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Proyección Estimada Cierre
              </span>
              <span className="text-2xl font-extrabold text-[#273758] block tabular-nums">
                B/. {economicoConsolidado.proyeccion.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[11px] text-slate-500 block">Basado en agenda confirmada</span>
            </div>
          </div>

          {/* Gráfico Comparativo Ingresos Brutos vs Gastos Operativos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">Comparativa: Ingresos vs Gastos</h3>
                  <p className="text-xs text-slate-400">Relación de flujo financiero en el período seleccionado</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="flex items-center gap-1 text-emerald-700">
                    <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Ingresos
                  </span>
                  <span className="flex items-center gap-1 text-rose-600">
                    <span className="w-2.5 h-2.5 rounded bg-rose-400" /> Gastos
                  </span>
                </div>
              </div>

              {/* Monthly comparison bars */}
              <div className="space-y-4 pt-3">
                {[
                  { mes: 'Octubre', ing: 1290 * multiplier * 0.32, gst: 310 * multiplier * 0.32 },
                  { mes: 'Noviembre', ing: 1380 * multiplier * 0.34, gst: 340 * multiplier * 0.34 },
                  { mes: 'Diciembre', ing: economicoConsolidado.ingresosVerificados, gst: economicoConsolidado.gastosOperativos },
                ].map((item) => {
                  const maxVal = Math.max(item.ing, 1600);
                  return (
                    <div key={item.mes} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-slate-600">
                        <span>{item.mes}</span>
                        <span>
                          <strong className="text-emerald-700">B/. {item.ing.toFixed(0)}</strong> /{' '}
                          <span className="text-rose-600">B/. {item.gst.toFixed(0)}</span>
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex gap-1">
                        <div
                          className="bg-emerald-500 h-full rounded-l-full"
                          style={{ width: `${(item.ing / maxVal) * 75}%` }}
                        />
                        <div
                          className="bg-rose-400 h-full rounded-r-full"
                          style={{ width: `${(item.gst / maxVal) * 75}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Desglose de Gastos por Categoría */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-sm font-extrabold text-[#1E2B45]">Gastos Desglosados por Categoría</h3>
              <div className="space-y-3">
                {economicoConsolidado.categorias.map((item) => (
                  <div key={item.cat} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>{item.cat}</span>
                      <span className="text-[#1E2B45]">
                        B/. {item.monto} ({item.pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-[#273758] h-2 rounded-full" style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Ingresos por Sede Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-[#1E2B45]">Ingresos Verificados por Sede de Operación</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {economicoConsolidado.ingresosSede.map((sede) => (
                <div key={sede.sede} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1">
                  <span className="text-xs font-bold text-slate-500">{sede.sede}</span>
                  <span className="text-xl font-extrabold text-emerald-700 block tabular-nums">
                    B/. {sede.monto}
                  </span>
                  <span className="text-[11px] text-slate-400 block font-bold">{sede.pct}% del volumen total</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STUDENT DRILLDOWN MODAL */}
      {selectedStudentDrilldown && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#273758] text-white font-extrabold text-base flex items-center justify-center">
                  {selectedStudentDrilldown.nombre.charAt(0)}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#1E2B45]">{selectedStudentDrilldown.nombre}</h3>
                  <span className="text-xs text-slate-500">
                    {selectedStudentDrilldown.categoria} · {selectedStudentDrilldown.telefono}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudentDrilldown(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Nivel Deportivo</span>
                <span className="font-extrabold text-[#1E2B45] text-sm block mt-0.5">
                  {selectedStudentDrilldown.nivel}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Asistencia</span>
                <span className="font-extrabold text-emerald-700 text-sm block mt-0.5">
                  {selectedStudentDrilldown.asistenciaPct}% puntual
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Clases Tomadas</span>
                <span className="font-extrabold text-[#1E2B45] text-sm block mt-0.5">
                  {selectedStudentDrilldown.clasesTomadas} sesiones ({selectedStudentDrilldown.horasTotal} hrs)
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Inversión Total</span>
                <span className="font-extrabold text-[#5E8210] text-sm block mt-0.5">
                  B/. {selectedStudentDrilldown.inversionTotal}.00
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="font-extrabold text-[#1E2B45] block">Objetivo Pedagógico Actual:</span>
                <p className="text-slate-600 leading-relaxed">{selectedStudentDrilldown.objetivoPrincipal}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="font-extrabold text-[#1E2B45] block">Notas de Evolución Técnica:</span>
                <p className="text-slate-600 leading-relaxed">{selectedStudentDrilldown.notasTecnicas}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedStudentDrilldown(null)}
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-extrabold transition cursor-pointer"
              >
                Cerrar Ficha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
