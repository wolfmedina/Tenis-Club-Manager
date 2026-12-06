import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Users,
  Clock,
  Search,
  Bell,
  History,
  UserCheck,
  UserX,
  MessageSquareWarning,
  X,
  FlaskConical,
  Check,
  FileWarning,
  Ban,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useInstructorAlumnosState,
  SesionEntrenamiento,
  EstadoVerificacion,
  RespuestaInstructor,
  RespuestaAlumno,
  ParticipanteAsistencia,
  isSessionTimeElapsed,
} from '../../../services/instructorAlumnosState';

interface InstructorAsistenciaViewProps {
  instructorId: string;
}

const ALL_VERIFICATION_STATES: EstadoVerificacion[] = [
  'Pendiente de ambas partes',
  'Confirmado únicamente por el instructor',
  'Confirmado únicamente por el alumno',
  'Confirmado por ambas partes',
  'No realizado',
  'Inasistencia',
  'Reprogramado',
  'Discrepancia',
  'En revisión administrativa',
];

const INSTRUCTOR_RESPONSES: Exclude<RespuestaInstructor, 'Pendiente'>[] = [
  'Sí, se realizó',
  'El alumno no asistió',
  'El instructor no pudo impartirla',
  'Fue reprogramada',
  'No se realizó por otro motivo',
  'Reportar incidencia',
];

const ALUMNO_DEMO_RESPONSES: Exclude<RespuestaAlumno, 'Pendiente'>[] = [
  'Sí, recibí la clase',
  'No recibí la clase',
  'Fue reprogramada',
  'Reportar incidencia',
];

const getVerificationBadgeClasses = (estado?: EstadoVerificacion) => {
  switch (estado) {
    case 'Confirmado por ambas partes':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Confirmado únicamente por el instructor':
      return 'bg-sky-100 text-sky-800 border-sky-200';
    case 'Confirmado únicamente por el alumno':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'Discrepancia':
    case 'En revisión administrativa':
      return 'bg-rose-100 text-rose-800 border-rose-300';
    case 'Inasistencia':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'No realizado':
      return 'bg-slate-200 text-slate-700 border-slate-300';
    case 'Reprogramado':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    default:
      return 'bg-amber-100 text-amber-800 border-amber-200';
  }
};

export const InstructorAsistenciaView: React.FC<InstructorAsistenciaViewProps> = ({
  instructorId,
}) => {
  const { currentUser, showToast } = useApp();
  const {
    alumnos,
    sesiones,
    submitInstructorConfirmation,
    simulateAlumnoConfirmation,
    updateGrupalAttendance,
    notificaciones,
    markNotificacionLeida,
    markAllNotificacionesLeidas,
  } = useInstructorAlumnosState(instructorId);

  const reviewerName = currentUser?.nombre || (instructorId === 'inst_1' ? 'Carlos Méndez' : 'María Fernández');

  // Filters & Tabs
  const [quickFocus, setQuickFocus] = useState<'todas' | 'pendientes_pasadas' | 'discrepancias' | 'grupales'>('todas');
  const [filterEstadoVerif, setFilterEstadoVerif] = useState<string>('todos');
  const [filterAlumno, setFilterAlumno] = useState<string>('todos');
  const [filterTipo, setFilterTipo] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  // Modals
  const [instructorModal, setInstructorModal] = useState<SesionEntrenamiento | null>(null);
  const [instResp, setInstResp] = useState<Exclude<RespuestaInstructor, 'Pendiente'>>('Sí, se realizó');
  const [instObs, setInstObs] = useState('');

  const [demoModal, setDemoModal] = useState<SesionEntrenamiento | null>(null);
  const [demoResp, setDemoResp] = useState<Exclude<RespuestaAlumno, 'Pendiente'>>('Sí, recibí la clase');
  const [demoObs, setDemoObs] = useState('');

  const [groupModal, setGroupModal] = useState<SesionEntrenamiento | null>(null);
  const [groupList, setGroupList] = useState<ParticipanteAsistencia[]>([]);

  const [auditModal, setAuditModal] = useState<SesionEntrenamiento | null>(null);

  // 1. SCOPE: Elapsed sessions OR sessions with active verification / incident / completed state
  const verificationSessions = useMemo(() => {
    return sesiones
      .filter((s) => {
        const elapsed = isSessionTimeElapsed(s.fecha, s.hora);
        const hasActivity =
          s.estadoRealizacion === 'Realizada' ||
          s.estadoRealizacion === 'Cancelada' ||
          Boolean(s.incidenciaReportada) ||
          s.estadoVerificacion !== 'Pendiente de ambas partes';
        return elapsed || hasActivity;
      })
      .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`));
  }, [sesiones]);

  // 2. 7 KPIs
  const kpis = useMemo(() => {
    const pendientes = verificationSessions.filter(
      (s) =>
        s.estadoVerificacion === 'Pendiente de ambas partes' ||
        (s.respuestaInstructor === 'Pendiente' && s.estadoRealizacion !== 'Cancelada')
    ).length;
    const ambas = verificationSessions.filter(
      (s) => s.estadoVerificacion === 'Confirmado por ambas partes'
    ).length;
    const soloInstructor = verificationSessions.filter(
      (s) => s.estadoVerificacion === 'Confirmado únicamente por el instructor'
    ).length;
    const soloAlumno = verificationSessions.filter(
      (s) => s.estadoVerificacion === 'Confirmado únicamente por el alumno'
    ).length;
    const inasistencias = verificationSessions.filter(
      (s) => s.estadoVerificacion === 'Inasistencia' || s.estadoAsistencia.startsWith('Ausente')
    ).length;
    const noRealizadas = verificationSessions.filter(
      (s) => s.estadoVerificacion === 'No realizado' || s.estadoRealizacion === 'Cancelada'
    ).length;
    const discrepancias = verificationSessions.filter(
      (s) =>
        s.estadoVerificacion === 'Discrepancia' ||
        s.estadoVerificacion === 'En revisión administrativa'
    ).length;

    return { pendientes, ambas, soloInstructor, soloAlumno, inasistencias, noRealizadas, discrepancias };
  }, [verificationSessions]);

  const elapsedUnansweredCount = useMemo(() => {
    return verificationSessions.filter(
      (s) =>
        isSessionTimeElapsed(s.fecha, s.hora) &&
        s.estadoReserva !== 'Cancelada' &&
        (s.respuestaInstructor === 'Pendiente' || !s.respuestaInstructor)
    ).length;
  }, [verificationSessions]);

  const filteredSessions = useMemo(() => {
    return verificationSessions.filter((s) => {
      if (quickFocus === 'pendientes_pasadas') {
        const pending =
          s.estadoVerificacion === 'Pendiente de ambas partes' ||
          s.estadoVerificacion === 'Confirmado únicamente por el alumno' ||
          s.respuestaInstructor === 'Pendiente';
        if (!pending) return false;
      } else if (quickFocus === 'discrepancias') {
        if (
          s.estadoVerificacion !== 'Discrepancia' &&
          s.estadoVerificacion !== 'En revisión administrativa' &&
          !s.incidenciaReportada
        ) {
          return false;
        }
      } else if (quickFocus === 'grupales') {
        if (
          s.tipoClase !== 'Grupal' &&
          s.tipoClase !== 'Pareja' &&
          s.tipoClase !== 'Clínica' &&
          (s.participantesCantidad || 1) <= 1
        ) {
          return false;
        }
      }

      if (filterEstadoVerif !== 'todos' && s.estadoVerificacion !== filterEstadoVerif) return false;
      if (filterAlumno !== 'todos' && s.alumnoId !== filterAlumno) return false;
      if (filterTipo !== 'todos' && s.tipoClase !== filterTipo) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          s.alumnoNombre.toLowerCase().includes(q) ||
          (s.codigoReserva || '').toLowerCase().includes(q) ||
          (s.estadoVerificacion || '').toLowerCase().includes(q) ||
          (s.incidenciaReportada?.motivo || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [verificationSessions, quickFocus, filterEstadoVerif, filterAlumno, filterTipo, searchQuery]);

  const verificationNotifications = useMemo(
    () =>
      notificaciones.filter(
        (n) =>
          n.tipo === 'Confirmación pendiente' ||
          n.tipo === 'Inasistencia registrada' ||
          n.tipo === 'Discrepancia reportada'
      ),
    [notificaciones]
  );
  const unreadCount = verificationNotifications.filter((n) => !n.leida).length;

  const getAlumnoAvatar = (alumnoId: string, nombre: string) => {
    const al = alumnos.find((a) => a.id === alumnoId);
    const seed = al?.fotoSeed || nombre;
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
  };

  // Handlers
  const openInstructorConfirm = (s: SesionEntrenamiento) => {
    setInstructorModal(s);
    setInstResp(
      s.respuestaInstructor && s.respuestaInstructor !== 'Pendiente'
        ? s.respuestaInstructor
        : 'Sí, se realizó'
    );
    setInstObs('');
  };

  const handleSaveInstructorConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instructorModal) return;
    if (
      (instResp === 'Reportar incidencia' || instResp === 'No se realizó por otro motivo' || instResp === 'El instructor no pudo impartirla') &&
      !instObs.trim()
    ) {
      showToast('Debes ingresar observaciones explicando el motivo o incidencia.', 'error');
      return;
    }
    submitInstructorConfirmation(instructorModal.id, instResp, instObs.trim(), reviewerName);
    showToast(`Confirmación del instructor registrada: "${instResp}".`, 'success');
    setInstructorModal(null);
  };

  const openDemoAlumno = (s: SesionEntrenamiento) => {
    setDemoModal(s);
    setDemoResp(
      s.respuestaAlumno && s.respuestaAlumno !== 'Pendiente'
        ? s.respuestaAlumno
        : 'Sí, recibí la clase'
    );
    setDemoObs('');
  };

  const handleSaveDemoAlumno = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoModal) return;
    simulateAlumnoConfirmation(demoModal.id, demoResp, demoObs.trim());
    showToast(
      `Respuesta simulada del alumno (DEMO) registrada: "${demoResp}".`,
      demoResp === 'No recibí la clase' || demoResp === 'Reportar incidencia' ? 'info' : 'success'
    );
    setDemoModal(null);
  };

  const openGroupAttendance = (s: SesionEntrenamiento) => {
    setGroupModal(s);
    if (s.asistenciaGrupal && s.asistenciaGrupal.length > 0) {
      setGroupList(s.asistenciaGrupal.map((p) => ({ ...p })));
    } else {
      const names =
        s.participantesNombres && s.participantesNombres.length > 0
          ? s.participantesNombres
          : Array.from({ length: s.participantesCantidad || 2 }, (_, idx) =>
              idx === 0 ? s.alumnoNombre : `Participante ${idx + 1}`
            );
      setGroupList(
        names.map((n, idx) => ({
          participanteId: `part_${s.id}_${idx}`,
          nombre: n,
          estado: 'Presente',
          observaciones: '',
        }))
      );
    }
  };

  const handleSaveGroupAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupModal) return;
    updateGrupalAttendance(groupModal.id, groupList);
    showToast(`Asistencia grupal actualizada para ${groupModal.alumnoNombre}.`, 'success');
    setGroupModal(null);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-[#5E8210] block mb-1">
            VERIFICACIÓN BILATERAL Y CONTROL DE ASISTENCIA
          </span>
          <h2 className="text-xl font-extrabold text-[#1E2B45] tracking-tight">
            Asistencia y Confirmaciones
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Validación post-clase por el instructor, asistencia individual en grupos, trazabilidad de discrepancias y simulador DEMO del alumno.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifPanel((v) => !v)}
              className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#1E2B45] transition whitespace-nowrap cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#273758]" />
              <span>Alertas de Verificación</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifPanel && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-xl z-30 p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-extrabold text-[#1E2B45]">
                    Alertas de Asistencia y Discrepancias
                  </span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificacionesLeidas}
                        className="text-[11px] font-bold text-[#5E8210] hover:underline cursor-pointer"
                      >
                        Marcar leídas
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowNotifPanel(false)}
                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto space-y-2">
                  {verificationNotifications.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">
                      No hay alertas de verificación recientes.
                    </p>
                  ) : (
                    verificationNotifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificacionLeida(n.id)}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                          n.leida
                            ? 'bg-slate-50 border-slate-100 text-slate-600'
                            : 'bg-rose-50/70 border-rose-200 text-[#1E2B45]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="font-extrabold text-[11px] text-rose-700">{n.tipo}</span>
                          <span className="text-[10px] text-slate-400 tabular-nums">{n.fechaHora}</span>
                        </div>
                        <p className="font-bold text-xs">{n.titulo}</p>
                        <p className="text-[11px] text-slate-600 mt-0.5">{n.mensaje}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* URGENT INBOX BANNER FOR ELAPSED UNCONFIRMED CLASSES */}
      {elapsedUnansweredCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-900">
            <Clock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Tienes <strong>{elapsedUnansweredCount}</strong> {elapsedUnansweredCount === 1 ? 'clase cuyo horario ya transcurrió' : 'clases cuyo horario ya transcurrió'} esperando tu respuesta de confirmación (<strong>¿Se realizó esta clase?</strong>).
            </span>
          </div>
          <button
            type="button"
            onClick={() => setQuickFocus('pendientes_pasadas')}
            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            Filtrar Pendientes
          </button>
        </div>
      )}

      {/* 7 KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-amber-700 block">Pendientes</span>
          <span className="text-2xl font-black text-amber-700 tabular-nums mt-1 block">{kpis.pendientes}</span>
          <span className="text-[11px] text-slate-400">Por confirmar</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-emerald-700 block">Ambas partes</span>
          <span className="text-2xl font-black text-emerald-700 tabular-nums mt-1 block">{kpis.ambas}</span>
          <span className="text-[11px] text-slate-400">Bilateralmente ok</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-sky-700 block">Solo instructor</span>
          <span className="text-2xl font-black text-sky-700 tabular-nums mt-1 block">{kpis.soloInstructor}</span>
          <span className="text-[11px] text-slate-400">Falta alumno</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-indigo-700 block">Solo alumno</span>
          <span className="text-2xl font-black text-indigo-700 tabular-nums mt-1 block">{kpis.soloAlumno}</span>
          <span className="text-[11px] text-slate-400">Falta instructor</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-orange-700 block">Inasistencias</span>
          <span className="text-2xl font-black text-orange-700 tabular-nums mt-1 block">{kpis.inasistencias}</span>
          <span className="text-[11px] text-slate-400">Ausencias registradas</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">No realizadas</span>
          <span className="text-2xl font-black text-slate-700 tabular-nums mt-1 block">{kpis.noRealizadas}</span>
          <span className="text-[11px] text-slate-400">Canceladas / no impart.</span>
        </div>
        <div className="bg-white rounded-2xl border border-rose-200 p-4 shadow-xs col-span-2 md:col-span-1">
          <span className="text-[11px] font-bold text-rose-700 block">Discrepancias</span>
          <span className="text-2xl font-black text-rose-700 tabular-nums mt-1 block">{kpis.discrepancias}</span>
          <span className="text-[10px] font-bold text-rose-600 block mt-0.5">
            Requieren revisión
          </span>
        </div>
      </div>

      {/* FOCUS TABS & FILTERS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start overflow-x-auto">
            {[
              { id: 'todas', label: `Todas (${verificationSessions.length})` },
              { id: 'pendientes_pasadas', label: `Pendientes (${kpis.pendientes})` },
              { id: 'discrepancias', label: `Discrepancias e Incidencias (${kpis.discrepancias})` },
              { id: 'grupales', label: 'Asistencia Grupal' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setQuickFocus(t.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition whitespace-nowrap cursor-pointer ${
                  quickFocus === t.id
                    ? 'bg-[#273758] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#1E2B45]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar alumno, código de reserva, estado..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#273758]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
          <select
            value={filterEstadoVerif}
            onChange={(e) => setFilterEstadoVerif(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
          >
            <option value="todos">Todos los estados de verificación (9)</option>
            {ALL_VERIFICATION_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={filterAlumno}
            onChange={(e) => setFilterAlumno(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
          >
            <option value="todos">Todos los alumnos</option>
            {alumnos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
              </option>
            ))}
          </select>

          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
          >
            <option value="todos">Todos los tipos de clase</option>
            <option value="Individual">Individual</option>
            <option value="Pareja">Pareja</option>
            <option value="Grupal">Grupal</option>
            <option value="Competición">Competición</option>
            <option value="Junior">Junior</option>
          </select>
        </div>
      </div>

      {/* VERIFICATION CARDS LIST */}
      <div className="space-y-4">
        {filteredSessions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <UserCheck className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-600">
              No hay registros de asistencia o verificación para los filtros actuales.
            </p>
          </div>
        ) : (
          filteredSessions.map((s) => {
            const isDiscrepancy =
              s.estadoVerificacion === 'Discrepancia' ||
              s.estadoVerificacion === 'En revisión administrativa';
            const isGroup =
              s.tipoClase === 'Grupal' ||
              s.tipoClase === 'Pareja' ||
              s.tipoClase === 'Clínica' ||
              (s.participantesCantidad || 1) > 1;
            const groupPct =
              s.asistenciaGrupal && s.asistenciaGrupal.length > 0
                ? Math.round(
                    (s.asistenciaGrupal.filter(
                      (p) =>
                        p.estado === 'Presente' ||
                        p.estado === 'Llegada tardía' ||
                        p.estado === 'Retiro anticipado'
                    ).length /
                      s.asistenciaGrupal.length) *
                      100
                  )
                : null;

            return (
              <div
                key={s.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs space-y-4 ${
                  isDiscrepancy ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                }`}
              >
                {/* Header Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={getAlumnoAvatar(s.alumnoId, s.alumnoNombre)}
                      alt={s.alumnoNombre}
                      className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-[#1E2B45]">
                          {s.alumnoNombre}
                        </h3>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                          {s.tipoClase} · {s.duracionMin} min
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-md border text-[11px] font-extrabold ${getVerificationBadgeClasses(
                            s.estadoVerificacion
                          )}`}
                        >
                          {s.estadoVerificacion || 'Pendiente de ambas partes'}
                        </span>
                        {groupPct !== null && (
                          <span className="px-2 py-0.5 rounded-md bg-[#ACD638]/25 text-[#49670b] text-[11px] font-extrabold tabular-nums">
                            Asistencia grupal: {groupPct}%
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {s.fecha} a las {s.hora} · {s.instalacion} ({s.cancha}) · Reserva:{' '}
                        <span className="font-mono">{s.codigoReserva || s.id}</span>
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openInstructorConfirm(s)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition whitespace-nowrap cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Confirmar (Instructor)
                    </button>

                    <button
                      type="button"
                      onClick={() => openDemoAlumno(s)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition whitespace-nowrap cursor-pointer"
                      title="Herramienta DEMO para probar confirmación bilateral o discrepancias"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      Simular Alumno (DEMO)
                    </button>

                    {isGroup && (
                      <button
                        type="button"
                        onClick={() => openGroupAttendance(s)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ACD638]/25 hover:bg-[#ACD638]/40 text-[#49670b] text-xs font-extrabold transition whitespace-nowrap cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Lista Grupal
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setAuditModal(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5" />
                      Historial ({(s.historialConfirmaciones || []).length})
                    </button>
                  </div>
                </div>

                {/* Bilateral Comparison Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[11px] font-black uppercase text-slate-400 block">
                      Respuesta del Instructor
                    </span>
                    <span className="font-extrabold text-[#1E2B45] block">
                      {s.respuestaInstructor || 'Pendiente'}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      Asistencia: <strong>{s.estadoAsistencia}</strong>
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[11px] font-black uppercase text-slate-400 block">
                      Respuesta del Alumno (App / DEMO)
                    </span>
                    <span className="font-extrabold text-[#1E2B45] block">
                      {s.respuestaAlumno || 'Pendiente'}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      Pago registrado: <strong>{s.estadoPago}</strong>
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[11px] font-black uppercase text-slate-400 block">
                      Observaciones del Registro
                    </span>
                    <p className="text-slate-600 leading-relaxed">
                      {s.observaciones || 'Sin observaciones adicionales.'}
                    </p>
                  </div>
                </div>

                {/* Discrepancy / Incident Alert Box (Never Auto-Resolved) */}
                {(isDiscrepancy || s.incidenciaReportada) && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-extrabold text-rose-800">
                        <FileWarning className="w-4 h-4 text-rose-600" />
                        Incidencia / Discrepancia ({s.incidenciaReportada?.id || 'ABIERTA'}) —{' '}
                        {s.incidenciaReportada?.estadoRevision || 'En revisión administrativa'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-rose-200/70 text-rose-900 text-[10px] font-black">
                        NO RESUELTO AUTOMÁTICAMENTE
                      </span>
                    </div>
                    <p className="font-semibold">
                      {s.incidenciaReportada?.motivo ||
                        'Las respuestas registradas entre instructor y alumno presentan contradicción.'}
                    </p>
                    {s.incidenciaReportada?.detalles && (
                      <p className="text-rose-800">{s.incidenciaReportada.detalles}</p>
                    )}
                  </div>
                )}

                {/* Group Attendance Snapshot */}
                {isGroup && s.asistenciaGrupal && s.asistenciaGrupal.length > 0 && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#273758]">
                        Desglose de Participantes ({s.asistenciaGrupal.length}) — Porcentaje independiente: {groupPct}%
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {s.asistenciaGrupal.map((p) => (
                        <div
                          key={p.participanteId}
                          className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2"
                        >
                          <span className="font-bold text-[#1E2B45] truncate">{p.nombre}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                              p.estado === 'Presente'
                                ? 'bg-emerald-100 text-emerald-800'
                                : p.estado === 'Ausente'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.estado}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* MODAL 1: INSTRUCTOR CONFIRMATION FLOW */}
      {instructorModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveInstructorConfirm}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  ¿Se realizó esta clase?
                </h3>
                <p className="text-xs text-slate-500">
                  {instructorModal.alumnoNombre} · {instructorModal.fecha} {instructorModal.hora}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInstructorModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {INSTRUCTOR_RESPONSES.map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold cursor-pointer transition ${
                    instResp === opt
                      ? 'bg-[#273758]/5 border-[#273758] text-[#1E2B45]'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="inst_resp"
                    checked={instResp === opt}
                    onChange={() => setInstResp(opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Observaciones del instructor
              </label>
              <textarea
                rows={2}
                value={instObs}
                onChange={(e) => setInstObs(e.target.value)}
                placeholder="Detalle sobre asistencia, horario, incidencia o motivo..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInstructorModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-extrabold cursor-pointer"
              >
                Registrar Confirmación
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: STUDENT RESPONSE SIMULATOR (EXPLICITLY LABELED DEMO) */}
      {demoModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDemoAlumno}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase mb-1">
                  <FlaskConical className="w-3 h-3" />
                  SIMULACIÓN MODO DEMO
                </span>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Simular Respuesta de {demoModal.alumnoNombre}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDemoModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900">
              Herramienta de demostración local. No existe sincronización en vivo con la aplicación de jugadores; permite probar confirmaciones bilaterales o discrepancias automáticas.
            </div>

            <div className="space-y-2">
              {ALUMNO_DEMO_RESPONSES.map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold cursor-pointer transition ${
                    demoResp === opt
                      ? 'bg-indigo-50 border-indigo-400 text-[#1E2B45]'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="demo_resp"
                    checked={demoResp === opt}
                    onChange={() => setDemoResp(opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Comentario simulado del alumno (DEMO)
              </label>
              <textarea
                rows={2}
                value={demoObs}
                onChange={(e) => setDemoObs(e.target.value)}
                placeholder="Opcional: motivo en caso de no haber recibido la clase o reportar incidencia..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDemoModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
              >
                Aplicar Respuesta DEMO
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: GROUP ATTENDANCE EDITOR */}
      {groupModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveGroupAttendance}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Asistencia Individual — {groupModal.alumnoNombre}
                </h3>
                <p className="text-xs text-slate-500">
                  El porcentaje grupal se calcula de manera independiente a la confirmación bilateral de la clase.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGroupModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {groupList.map((part, idx) => (
                <div
                  key={part.participanteId}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center text-xs"
                >
                  <div className="sm:col-span-4 font-extrabold text-[#1E2B45]">
                    {part.nombre}
                  </div>
                  <div className="sm:col-span-4">
                    <select
                      value={part.estado}
                      onChange={(e) => {
                        const val = e.target.value as ParticipanteAsistencia['estado'];
                        setGroupList((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, estado: val } : x))
                        );
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                    >
                      <option value="Presente">Presente</option>
                      <option value="Ausente">Ausente</option>
                      <option value="Llegada tardía">Llegada tardía</option>
                      <option value="Retiro anticipado">Retiro anticipado</option>
                    </select>
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={part.observaciones}
                      onChange={(e) => {
                        const val = e.target.value;
                        setGroupList((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, observaciones: val } : x))
                        );
                      }}
                      placeholder="Observación individual..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setGroupModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#5E8210] text-white text-xs font-extrabold cursor-pointer"
              >
                Guardar Lista Grupal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: CONFIRMATION AUDIT LOG */}
      {auditModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Historial de Confirmaciones y Trazabilidad
                </h3>
                <p className="text-xs text-slate-500">
                  {auditModal.alumnoNombre} · {auditModal.fecha} {auditModal.hora}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuditModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(!auditModal.historialConfirmaciones ||
              auditModal.historialConfirmaciones.length === 0) ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                Aún no se han registrado eventos de confirmación para esta sesión.
              </p>
            ) : (
              <div className="space-y-2.5">
                {auditModal.historialConfirmaciones.map((hc) => (
                  <div
                    key={hc.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-[#1E2B45]">
                        {hc.usuario} ({hc.rol})
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">{hc.fechaHora}</span>
                    </div>
                    <p className="font-bold text-[#273758]">Respuesta: {hc.respuesta}</p>
                    <p className="text-slate-600">{hc.observaciones}</p>
                    {hc.estadoRevisionAdmin && (
                      <span className="inline-block px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-700">
                        Revisión administrativa: {hc.estadoRevisionAdmin}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setAuditModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
