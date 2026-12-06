import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Calendar,
  Users,
  DollarSign,
  CheckCircle2,
  Clock,
  Shield,
  Star,
  Plus,
  Award,
  FileText,
  Check,
  X,
  AlertCircle,
  TrendingUp,
  Sliders,
  CreditCard,
  ChevronRight,
  Eye,
  CheckSquare,
  Sparkles,
  BarChart3,
  CalendarDays,
  UserCheck,
  ArrowUpRight,
  BookOpen,
  Send,
  Download,
  Filter,
  Phone,
  Mail,
  Zap,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { AdminModule } from '../../../types/tennis';
import { InstructorDisponibilidadView } from './InstructorDisponibilidadView';
import { InstructorTarifasView } from './InstructorTarifasView';
import { InstructorIngresosView } from './InstructorIngresosView';
import { InstructorComprobantesView } from './InstructorComprobantesView';
import { InstructorReportesView } from './InstructorReportesView';
import { InstructorAlumnosView } from './InstructorAlumnosView';
import { InstructorHistorialClasesView } from './InstructorHistorialClasesView';
import { InstructorSeguimientoEvaluacionesView } from './InstructorSeguimientoEvaluacionesView';
import { InstructorNotasProgresoView } from './InstructorNotasProgresoView';
import { InstructorProgramadasView } from './InstructorProgramadasView';
import { InstructorRealizadasView } from './InstructorRealizadasView';
import { InstructorAsistenciaView } from './InstructorAsistenciaView';

interface InstructorDashboardViewProps {
  activeModule?: AdminModule | string;
  onNavigate?: (mod: AdminModule) => void;
}

export const InstructorDashboardView: React.FC<InstructorDashboardViewProps> = ({
  activeModule = 'inst_dashboard',
  onNavigate,
}) => {
  const { state, currentUser, switchRole, showToast } = useApp();

  // Determine current active instructor
  const currentInstructor = useMemo(() => {
    // Match by user id or by user name
    const found =
      state.instructores.find((i) => i.usuarioId === currentUser.id) ||
      state.instructores.find((i) =>
        i.nombre.toLowerCase().includes(currentUser.nombre.toLowerCase().split(' ')[0])
      ) ||
      state.instructores[0];
    return found;
  }, [state.instructores, currentUser]);

  // Selected module state (either from prop or local navigation)
  const currentTab = activeModule.startsWith('inst_') ? activeModule : 'inst_dashboard';

  // Classes associated exclusively with the current instructor
  const myClasses = useMemo(() => {
    return state.clases.filter((c) => c.instructorId === currentInstructor.id);
  }, [state.clases, currentInstructor.id]);

  const completedClasses = useMemo(() => myClasses.filter((c) => c.estado === 'Finalizada'), [myClasses]);
  const activeClasses = useMemo(() => myClasses.filter((c) => c.estado === 'Abierta' || c.estado === 'Completa'), [myClasses]);

  // Derived financial & operational indicators strictly per instructor
  const isCarlos = currentInstructor.id === 'inst_1';
  const baseRate = currentInstructor.precioBase || (isCarlos ? 35 : 30);

  const reportedIncome = isCarlos ? 1480.0 : 870.0;
  const verifiedIncome = isCarlos ? 1258.0 : 739.5;
  const pendingIncome = reportedIncome - verifiedIncome;
  const unverifiedClassesCount = 2;

  const requestedClassesCount = isCarlos ? 4 : 2;
  const confirmedClassesCount = activeClasses.length + (isCarlos ? 3 : 2);
  const finishedClassesCount = completedClasses.length + (isCarlos ? 16 : 9);
  const pendingConfirmationCount = isCarlos ? 2 : 1;

  const activeStudentsCount = isCarlos ? 18 : 11;
  const newStudentsCount = isCarlos ? 4 : 2;
  const recurringStudentsCount = activeStudentsCount - newStudentsCount;
  const teachingHours = isCarlos ? 52.5 : 31.0;
  const pendingReceiptsCount = isCarlos ? 2 : 1;



  // Receipts state
  const [receiptsList, setReceiptsList] = useState([
    {
      id: 'REC-YPP-01',
      alumno: 'Carlos Mendoza',
      clase: 'Clínica Pro Saque & Volea',
      tipo: 'Grupal',
      monto: baseRate,
      metodo: 'Yappy Directo (+507 6200-0022)',
      fecha: 'Hoy, 09:15 a. m.',
      estado: 'Verificado',
      comprobanteRef: 'YPP-882910',
    },
    {
      id: 'REC-TRF-02',
      alumno: 'Diego Ramos',
      clase: 'Entrenamiento Individual Alto Rendimiento',
      tipo: 'Individual',
      monto: 45.0,
      metodo: 'Transferencia Directa Banco General',
      fecha: 'Ayer, 04:30 p. m.',
      estado: 'Pendiente',
      comprobanteRef: 'BG-4491029',
    },
    {
      id: 'REC-YPP-03',
      alumno: 'Sofía Morales',
      clase: 'Táctica de Dobles y Volea',
      tipo: 'Grupal',
      monto: baseRate,
      metodo: 'Yappy Directo (+507 6200-0022)',
      fecha: '03/12/2026',
      estado: 'Verificado',
      comprobanteRef: 'YPP-771204',
    },
    {
      id: 'REC-DEP-04',
      alumno: 'Valentina Restrepo',
      clase: 'Clase Privada Revés',
      tipo: 'Individual',
      monto: 45.0,
      metodo: 'Depósito / Efectivo Recepción',
      fecha: '02/12/2026',
      estado: 'Verificado',
      comprobanteRef: 'DEP-10294',
    },
  ]);

  const handleVerifyReceipt = (id: string) => {
    setReceiptsList((prev) =>
      prev.map((r) => (r.id === id ? { ...r, estado: 'Verificado' } : r))
    );
    showToast(`Comprobante ${id} verificado y acreditado a tus ingresos`, 'success');
  };

  // Class requests state
  const [classRequests, setClassRequests] = useState([
    {
      id: 'req_1',
      alumno: 'Andrés Morales',
      tipo: 'Individual (60 min)',
      cancha: 'Cancha 1 (Sede TCP)',
      fechaHora: 'Sábado, 09:00 a. m.',
      tarifa: baseRate + 10,
      estado: 'Pendiente',
    },
    {
      id: 'req_2',
      alumno: 'Lucía Castillo',
      tipo: 'Clínica Grupal (90 min)',
      cancha: 'Cancha Central (Sede TCP)',
      fechaHora: 'Domingo, 10:30 a. m.',
      tarifa: baseRate,
      estado: 'Pendiente',
    },
  ]);

  const handleAcceptRequest = (id: string, alumno: string) => {
    setClassRequests((prev) => prev.filter((r) => r.id !== id));
    showToast(`Solicitud de ${alumno} confirmada y agendada`, 'success');
  };

  const handleRejectRequest = (id: string, alumno: string) => {
    setClassRequests((prev) => prev.filter((r) => r.id !== id));
    showToast(`Solicitud de ${alumno} rechazada`, 'info');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-16">
      {/* Top Banner with Quick Instructor Switcher for Test Parity */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
              PORTAL DEL INSTRUCTOR PROFESIONAL
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
              ID: {currentInstructor.id}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Afiliación: {currentInstructor.certificaciones[0] || 'ITF Verificado'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5">
            {currentInstructor.nombre}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {currentInstructor.titulo} · Especialidades: {currentInstructor.especialidades.join(', ')}.
          </p>
        </div>

        {/* Quick Demo Switcher Between Instructors */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-200 shrink-0">
          <div className="text-left px-2">
            <span className="block text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wider">
              CAMBIAR INSTRUCTOR DEMO
            </span>
            <span className="text-xs font-bold text-[#1E2B45]">
              Prueba de aislamiento de datos:
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                switchRole('instructor', undefined, 'u_instructor');
                showToast('Perfil cambiado a Carlos Méndez (Head Coach)', 'info');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                currentInstructor.id === 'inst_1'
                  ? 'bg-[#273758] text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              Carlos Méndez (Coach)
            </button>
            <button
              type="button"
              onClick={() => {
                switchRole('instructor', undefined, 'u_instructor_maria');
                showToast('Perfil cambiado a María Fernández (Senior)', 'info');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                currentInstructor.id === 'inst_2'
                  ? 'bg-[#273758] text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              María Fernández (Senior)
            </button>
          </div>
        </div>
      </div>

      {/* VIEW: 1. MI DASHBOARD (Overview with exact 12 indicators + 5 charts) */}
      {(currentTab === 'inst_dashboard' || currentTab === 'dashboard') && (
        <div className="space-y-6">
          {/* 12 Required Operational Indicators Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
            {/* 1. Ingresos Reportados */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Ingresos Reportados
                </span>
                <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  B/. {reportedIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Bruto estimado</span>
                <span className="text-[#273758] font-bold">Mes actual</span>
              </div>
            </div>

            {/* 2. Ingresos Verificados */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Ingresos Verificados
                </span>
                <span className="text-xl font-extrabold text-emerald-700 mt-1 block tabular-nums">
                  B/. {verifiedIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-emerald-600 font-bold">
                <span>85% cobrado</span>
                <span>Yappy/Transf.</span>
              </div>
            </div>

            {/* 3. Clases Solicitadas */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Clases Solicitadas
                </span>
                <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {requestedClassesCount} <span className="text-xs font-normal text-slate-500">solicitudes</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-amber-600 font-bold">
                <span>Por responder</span>
                <span>&lt; 24h</span>
              </div>
            </div>

            {/* 4. Clases Confirmadas */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Clases Confirmadas
                </span>
                <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {confirmedClassesCount} <span className="text-xs font-normal text-slate-500">agendadas</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Canchas listas</span>
                <span className="text-[#5E8210] font-bold">En orden</span>
              </div>
            </div>

            {/* 5. Clases Realizadas */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Clases Realizadas
                </span>
                <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {finishedClassesCount} <span className="text-xs font-normal text-slate-500">impartidas</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-emerald-600 font-bold">
                <span>100% asistencia</span>
                <span>Historial</span>
              </div>
            </div>

            {/* 6. Clases Pendientes Confirmación */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Pendientes Confirmación
                </span>
                <span className="text-xl font-extrabold text-amber-600 mt-1 block tabular-nums">
                  {pendingConfirmationCount} <span className="text-xs font-normal text-slate-500">pendientes</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Cupos por validar</span>
                <span className="text-amber-600 font-bold">Revisar</span>
              </div>
            </div>

            {/* 7. Alumnos Activos */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Alumnos Activos
                </span>
                <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {activeStudentsCount} <span className="text-xs font-normal text-slate-500">alumnos</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>En entrenamiento</span>
                <span className="text-[#273758] font-bold">Autorizados</span>
              </div>
            </div>

            {/* 8. Alumnos Nuevos */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Alumnos Nuevos
                </span>
                <span className="text-xl font-extrabold text-[#5E8210] mt-1 block tabular-nums">
                  {newStudentsCount} <span className="text-xs font-normal text-slate-500">nuevos</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Este mes</span>
                <span className="text-emerald-700 font-bold">+25%</span>
              </div>
            </div>

            {/* 9. Alumnos Recurrentes */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Alumnos Recurrentes
                </span>
                <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {recurringStudentsCount} <span className="text-xs font-normal text-slate-500">frecuentes</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Tasa fidelidad</span>
                <span className="text-[#273758] font-bold">88%</span>
              </div>
            </div>

            {/* 10. Horas de Enseñanza */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Horas de Enseñanza
                </span>
                <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {teachingHours} <span className="text-xs font-normal text-slate-500">hrs</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Tarifa B/. {baseRate}/h</span>
                <span className="text-[#5E8210] font-bold">Head Coach</span>
              </div>
            </div>

            {/* 11. Próximas Clases */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Próximas Clases
                </span>
                <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                  {confirmedClassesCount} <span className="text-xs font-normal text-slate-500">sesiones</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Semana en curso</span>
                <span className="text-[#273758] font-bold">Agenda</span>
              </div>
            </div>

            {/* 12. Comprobantes Pendientes de Revisión */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Comprobantes Pendientes
                </span>
                <span className="text-xl font-extrabold text-amber-600 mt-1 block tabular-nums">
                  {pendingReceiptsCount} <span className="text-xs font-normal text-slate-500">por revisar</span>
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Yappy / Transf.</span>
                <span className="text-amber-600 font-bold">Validar</span>
              </div>
            </div>
          </div>

          {/* Gráficos Interconectados (5 Required Charts) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Evolución mensual de ingresos (Reportados vs Verificados) */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">Evolución Mensual de Ingresos</h3>
                  <p className="text-xs text-slate-400">Comparativa de ingresos reportados vs verificados</p>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="flex items-center gap-1 font-bold text-slate-600">
                    <span className="w-2.5 h-2.5 rounded bg-slate-300" /> Reportado
                  </span>
                  <span className="flex items-center gap-1 font-bold text-[#5E8210]">
                    <span className="w-2.5 h-2.5 rounded bg-[#ACD638]" /> Verificado
                  </span>
                </div>
              </div>

              {/* Chart Bars */}
              <div className="pt-4 space-y-3">
                {[
                  { mes: 'Jul', rep: isCarlos ? 950 : 600, ver: isCarlos ? 900 : 580 },
                  { mes: 'Ago', rep: isCarlos ? 1120 : 680, ver: isCarlos ? 1050 : 650 },
                  { mes: 'Sep', rep: isCarlos ? 1280 : 720, ver: isCarlos ? 1200 : 690 },
                  { mes: 'Oct', rep: isCarlos ? 1350 : 790, ver: isCarlos ? 1290 : 750 },
                  { mes: 'Nov', rep: isCarlos ? 1420 : 840, ver: isCarlos ? 1380 : 810 },
                  { mes: 'Dic', rep: reportedIncome, ver: verifiedIncome },
                ].map((item) => (
                  <div key={item.mes} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-600">
                      <span>{item.mes}</span>
                      <span className="text-[#1E2B45]">
                        B/. {item.ver.toFixed(0)} <span className="text-slate-400 font-normal">/ B/. {item.rep.toFixed(0)}</span>
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
                      <div
                        className="bg-[#ACD638] h-full rounded-l-full transition-all duration-500"
                        style={{ width: `${(item.ver / (isCarlos ? 1600 : 1000)) * 100}%` }}
                      />
                      <div
                        className="bg-slate-300 h-full rounded-r-full transition-all duration-500"
                        style={{ width: `${((item.rep - item.ver) / (isCarlos ? 1600 : 1000)) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Cantidad de clases impartidas y Horas */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">Cantidad de Clases Impartidas</h3>
                  <p className="text-xs text-slate-400">Crecimiento mensual de sesiones y horas en cancha</p>
                </div>
                <span className="text-xs font-extrabold text-[#273758] bg-slate-100 px-3 py-1 rounded-xl">
                  {teachingHours} hrs totales
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2 pt-6 h-48 items-end">
                {[
                  { mes: 'Jul', clases: isCarlos ? 22 : 14 },
                  { mes: 'Ago', clases: isCarlos ? 26 : 17 },
                  { mes: 'Sep', clases: isCarlos ? 30 : 20 },
                  { mes: 'Oct', clases: isCarlos ? 34 : 22 },
                  { mes: 'Nov', clases: isCarlos ? 38 : 25 },
                  { mes: 'Dic', clases: isCarlos ? 42 : 28 },
                ].map((col) => (
                  <div key={col.mes} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[10px] font-extrabold text-[#1E2B45] tabular-nums">
                      {col.clases}
                    </span>
                    <div
                      className="w-full bg-[#273758] hover:bg-[#1f2d47] rounded-t-xl transition-all duration-500 cursor-pointer"
                      style={{ height: `${(col.clases / (isCarlos ? 45 : 30)) * 120}px` }}
                    />
                    <span className="text-[11px] font-bold text-slate-500">{col.mes}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Crecimiento de Alumnos & 4. Distribución Individual vs Grupal */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">Distribución: Individuales vs Grupales</h3>
                  <p className="text-xs text-slate-400">Tipología de enseñanza impartida</p>
                </div>
                <span className="text-xs font-extrabold text-[#5E8210]">
                  {isCarlos ? '60% Individual' : '45% Individual'}
                </span>
              </div>

              <div className="space-y-4 pt-2">
                <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex">
                  <div className="bg-[#273758] h-full" style={{ width: isCarlos ? '60%' : '45%' }} />
                  <div className="bg-[#ACD638] h-full" style={{ width: isCarlos ? '30%' : '40%' }} />
                  <div className="bg-amber-400 h-full" style={{ width: isCarlos ? '10%' : '15%' }} />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Individual</span>
                    <span className="font-extrabold text-[#1E2B45] text-sm block mt-0.5">
                      {isCarlos ? '60%' : '45%'}
                    </span>
                    <span className="text-[10px] text-slate-500">Alta intensidad</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Grupal</span>
                    <span className="font-extrabold text-[#1E2B45] text-sm block mt-0.5">
                      {isCarlos ? '30%' : '40%'}
                    </span>
                    <span className="text-[10px] text-slate-500">Clínicas y dobles</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Junior</span>
                    <span className="font-extrabold text-[#1E2B45] text-sm block mt-0.5">
                      {isCarlos ? '10%' : '15%'}
                    </span>
                    <span className="text-[10px] text-slate-500">Semillero</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Conversión de Solicitudes en Clases Realizadas */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">Conversión de Solicitudes</h3>
                  <p className="text-xs text-slate-400">Eficiencia en aprobación y realización de clases</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                  {isCarlos ? '94%' : '88%'} Conversión
                </span>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>1. Solicitudes Recibidas</span>
                    <span className="text-[#1E2B45]">{isCarlos ? '45 solicitudes' : '28 solicitudes'}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className="bg-slate-400 h-2.5 rounded-full w-full" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>2. Clases Confirmadas y Agendadas</span>
                    <span className="text-[#1E2B45]">{isCarlos ? '43 agendadas' : '26 agendadas'}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className="bg-[#273758] h-2.5 rounded-full" style={{ width: '96%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>3. Clases Efectivamente Realizadas</span>
                    <span className="text-emerald-700 font-extrabold">{isCarlos ? '42 realizadas' : '25 realizadas'}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className="bg-[#ACD638] h-2.5 rounded-full" style={{ width: isCarlos ? '94%' : '88%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Agenda del Día & Próximas Actividades */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#273758] text-white flex items-center justify-center font-bold">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#1E2B45]">Agenda del Día (Clases de Hoy)</h3>
                    <p className="text-xs text-slate-400">Horarios en cancha y alumnos confirmados</p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-slate-600">Viernes, 5 de Diciembre</span>
              </div>

              <div className="space-y-3">
                {[
                  {
                    hora: '08:00 a. m.',
                    titulo: isCarlos ? 'Clínica Pro Saque & Volea' : 'Tenis Formativo Adultos',
                    cancha: 'Cancha 1 (Sede TCP)',
                    alumno: isCarlos ? 'Carlos Mendoza, Diego Ramos (4 alumnos)' : 'María García, Javier López (2 alumnos)',
                    estado: 'Realizada',
                    color: 'bg-emerald-100 text-emerald-800',
                  },
                  {
                    hora: '10:30 a. m.',
                    titulo: isCarlos ? 'Entrenamiento Junior Sub-16' : 'Clase Individual Drive',
                    cancha: 'Cancha 2 (Sede TCP)',
                    alumno: isCarlos ? 'Mateo Fernández, Lucía Soto' : 'Javier López',
                    estado: 'Realizada',
                    color: 'bg-emerald-100 text-emerald-800',
                  },
                  {
                    hora: '04:00 p. m.',
                    titulo: isCarlos ? 'Entrenamiento Individual Alto Rendimiento' : 'Clase Junior Formativa',
                    cancha: 'Cancha 3 (Sede TCP)',
                    alumno: isCarlos ? 'Carlos Mendoza' : 'Mateo Jr.',
                    estado: 'Próxima',
                    color: 'bg-blue-100 text-blue-800',
                  },
                  {
                    hora: '06:30 p. m.',
                    titulo: isCarlos ? 'Táctica de Dobles Ofensiva' : 'Práctica de Saque y Devolución',
                    cancha: 'Cancha Central (Sede TCP)',
                    alumno: isCarlos ? 'Sofía Morales, Valentina Restrepo' : 'Grupo Adultos Nivel B',
                    estado: 'Programada',
                    color: 'bg-purple-100 text-purple-800',
                  },
                ].map((sesion, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-[#1E2B45] tabular-nums shrink-0">
                        {sesion.hora}
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-[#1E2B45]">{sesion.titulo}</h4>
                        <span className="text-[11px] text-slate-500 block">
                          {sesion.cancha} · Alumnos: <strong>{sesion.alumno}</strong>
                        </span>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold self-start sm:self-auto ${sesion.color}`}>
                      {sesion.estado}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Afiliación Profesional & Suscripción Mini Card */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-[#121C30] to-[#1E2B45] text-white rounded-3xl p-6 shadow-md space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638] text-[#121C30] text-[10px] font-extrabold uppercase">
                    Instructor Certificado Pro
                  </span>
                  <span className="text-xs text-slate-300">Renovación automática</span>
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-white">Suscripción Profesional</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Membresía Premium (B/. 4,99) + Complemento Profesional (B/. 2,99).
                  </p>
                  <p className="text-lg font-extrabold text-[#ACD638] mt-2">
                    B/. 7,98 <span className="text-xs font-normal text-slate-300">/ mes</span>
                  </p>
                </div>
                <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs">
                  <span className="text-slate-300">Próximo cobro: <strong>1 de Ene, 2027</strong></span>
                  <span className="text-emerald-400 font-extrabold">Al día</span>
                </div>
              </div>

              {/* Solicitudes de Clases Pendientes Widget */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-xs font-extrabold uppercase text-slate-400">Solicitudes Nuevas</h3>
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                    {classRequests.length} pendientes
                  </span>
                </div>
                {classRequests.map((req) => (
                  <div key={req.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                    <div className="flex justify-between items-start text-xs">
                      <div>
                        <span className="font-extrabold text-[#1E2B45] block">{req.alumno}</span>
                        <span className="text-[11px] text-slate-500">{req.tipo} · {req.fechaHora}</span>
                      </div>
                      <span className="font-extrabold text-[#273758]">B/. {req.tarifa}</span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAcceptRequest(req.id, req.alumno)}
                        className="flex-1 py-1 rounded-lg bg-[#5E8210] hover:bg-[#4d6a0d] text-white text-[11px] font-bold transition cursor-pointer"
                      >
                        Aceptar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectRequest(req.id, req.alumno)}
                        className="px-3 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-bold hover:bg-rose-100 transition cursor-pointer"
                      >
                        Rechazar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: 2. GESTIÓN DE CLASES (Agenda & Solicitudes) */}
      {(currentTab === 'inst_agenda' || currentTab === 'inst_solicitudes') && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                GESTIÓN EXCLUSIVA DE CLASES
              </span>
              <h2 className="text-xl font-extrabold text-[#1E2B45] tracking-tight">
                {currentTab === 'inst_agenda' && 'Mi Agenda Semanal y Disponibilidad'}
                {currentTab === 'inst_solicitudes' && 'Solicitudes de Clases Pendientes'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Administración de horarios de enseñanza, alumnos asignados y cupos disponibles.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('inst_programadas')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Ir a Clases Programadas</span>
            </button>
          </div>

          {/* Sub-Tabs Selector inside Classes Management */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'inst_agenda', label: 'Mi Agenda' },
              { id: 'inst_solicitudes', label: `Solicitudes (${classRequests.length})` },
              { id: 'inst_programadas', label: `Programadas (${confirmedClassesCount})` },
              { id: 'inst_realizadas', label: `Realizadas (${finishedClassesCount})` },
              { id: 'inst_asistencia', label: 'Asistencia y Confirmaciones' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate?.(tab.id as AdminModule)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition shrink-0 cursor-pointer ${
                  currentTab === tab.id
                    ? 'bg-[#273758] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Render Active View in Class Management */}
          {currentTab === 'inst_solicitudes' ? (
            <div className="space-y-3">
              {classRequests.map((req) => (
                <div key={req.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#1E2B45]">{req.alumno}</span>
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">{req.tipo}</span>
                    </div>
                    <span className="text-xs text-slate-500 block mt-0.5">
                      {req.cancha} · Fecha: <strong>{req.fechaHora}</strong> · Tarifa: B/. {req.tarifa}.00
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAcceptRequest(req.id, req.alumno)}
                      className="px-4 py-1.5 rounded-xl bg-[#5E8210] hover:bg-[#4d6a0d] text-white text-xs font-extrabold transition cursor-pointer"
                    >
                      Aceptar Clase
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectRequest(req.id, req.alumno)}
                      className="px-4 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-extrabold transition cursor-pointer"
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {myClasses.map((clase) => (
                <div key={clase.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#1E2B45]">{clase.titulo}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-bold">{clase.tipo}</span>
                      <span className="text-xs text-slate-400">({clase.duracionMin} min)</span>
                    </div>
                    <span className="text-xs text-slate-500 block">
                      Fecha: {clase.fecha} · Hora: <strong>{clase.horaInicio}</strong> · Tarifa por cupo: B/. {clase.precioPorCupo}
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      Cupos: {clase.alumnosIds.length} / {clase.cupoMax} inscritos
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
                        clase.estado === 'Finalizada'
                          ? 'bg-emerald-100 text-emerald-800'
                          : clase.estado === 'Completa'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {clase.estado}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate?.('inst_asistencia')}
                      className="px-3 py-1 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
                    >
                      Tomar Asistencia
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW: 2B. GESTIÓN DE CLASES (3 Dedicated Independent Deep Modules) */}
      {currentTab === 'inst_programadas' && (
        <InstructorProgramadasView instructorId={currentInstructor.id} onNavigate={onNavigate} />
      )}
      {currentTab === 'inst_realizadas' && (
        <InstructorRealizadasView instructorId={currentInstructor.id} onNavigate={onNavigate} />
      )}
      {currentTab === 'inst_asistencia' && (
        <InstructorAsistenciaView instructorId={currentInstructor.id} />
      )}

      {/* VIEW: 3. ALUMNOS (4 Dedicated Independent Deep Modules) */}
      {currentTab === 'inst_alumnos' && (
        <InstructorAlumnosView instructorId={currentInstructor.id} />
      )}
      {currentTab === 'inst_historial_alumnos' && (
        <InstructorHistorialClasesView instructorId={currentInstructor.id} />
      )}
      {currentTab === 'inst_seguimiento' && (
        <InstructorSeguimientoEvaluacionesView instructorId={currentInstructor.id} />
      )}
      {currentTab === 'inst_notas_progreso' && (
        <InstructorNotasProgresoView instructorId={currentInstructor.id} />
      )}

      {/* VIEW: 4. ADMINISTRACIÓN PROFESIONAL (5 Dedicated Independent Deep Modules) */}
      {currentTab === 'inst_disponibilidad' && (
        <InstructorDisponibilidadView instructorId={currentInstructor.id} />
      )}
      {currentTab === 'inst_tarifas' && (
        <InstructorTarifasView instructorId={currentInstructor.id} />
      )}
      {currentTab === 'inst_ingresos' && (
        <InstructorIngresosView instructorId={currentInstructor.id} />
      )}
      {currentTab === 'inst_comprobantes' && (
        <InstructorComprobantesView instructorId={currentInstructor.id} />
      )}
      {currentTab === 'inst_reportes' && (
        <InstructorReportesView instructorId={currentInstructor.id} />
      )}

      {/* VIEW: 5. MI CUENTA (Perfil profesional, datos de cobro, suscripción, configuración) */}
      {(currentTab === 'inst_perfil' ||
        currentTab === 'inst_datos_cobro' ||
        currentTab === 'inst_suscripcion' ||
        currentTab === 'inst_config') && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                CONFIGURACIÓN DE CUENTA PROFESIONAL
              </span>
              <h2 className="text-xl font-extrabold text-[#1E2B45] tracking-tight">
                {currentTab === 'inst_suscripcion' && 'Mi Suscripción Profesional (B/. 7,98)'}
                {currentTab === 'inst_datos_cobro' && 'Datos de Cobro Directo'}
                {currentTab === 'inst_perfil' && 'Perfil Profesional y Certificaciones'}
                {currentTab === 'inst_config' && 'Configuración Personal de Notificaciones'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Administración exclusiva de tu cuenta personal y suscripción propia.
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast('Cambios guardados exitosamente', 'success')}
              className="px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition cursor-pointer self-start sm:self-auto"
            >
              Guardar Cambios
            </button>
          </div>

          {/* Subscription Breakdown Card (Exact Requirement 5) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#1E2B45]">Desglose del Plan Mensual</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                  Aprobado y Activo
                </span>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-600">Suscripción Premium</span>
                  <span className="font-extrabold text-[#1E2B45]">B/. 4,99 / mes</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-600">Complemento profesional</span>
                  <span className="font-extrabold text-[#1E2B45]">B/. 2,99 / mes</span>
                </div>
                <div className="flex justify-between py-2.5 text-sm font-extrabold text-[#273758] bg-white px-3 rounded-xl border border-slate-200">
                  <span>Total mensual</span>
                  <span className="text-[#5E8210]">B/. 7,98 / mes</span>
                </div>
              </div>
              <div className="pt-2 text-[11px] text-slate-500 space-y-1">
                <p>• Estado de aprobación: <strong>Aprobado por Comisión Técnica</strong></p>
                <p>• Estado de suscripción: <strong>Activa</strong></p>
                <p>• Próxima renovación: <strong>1 de Enero de 2027</strong></p>
              </div>
            </div>

            {/* Direct Payment Details Form */}
            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-4">
              <h3 className="text-sm font-extrabold text-[#1E2B45]">Datos de Cobro Directo para Alumnos</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Teléfono Yappy / Móvil Directo</label>
                  <input
                    type="text"
                    defaultValue={isCarlos ? '+507 6200-0022' : '+507 6388-1122'}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cuenta Bancaria para Transferencias ACH</label>
                  <input
                    type="text"
                    defaultValue="Banco General · Ahorros · No. 04-18-01-992831-2"
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tarifa Base por Hora Individual (B/.)</label>
                  <input
                    type="number"
                    defaultValue={baseRate}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white font-bold"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
