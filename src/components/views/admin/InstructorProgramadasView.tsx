import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Users,
  DollarSign,
  Plus,
  Filter,
  Search,
  Eye,
  CalendarClock,
  XCircle,
  BookOpen,
  ClipboardList,
  Receipt,
  MessageCircle,
  Bell,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  ShieldAlert,
  Sparkles,
  Copy,
  List,
  CalendarDays,
  CalendarRange,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { AdminModule } from '../../../types/tennis';
import {
  useInstructorAlumnosState,
  SesionEntrenamiento,
  TECNICAS_ENTRENAMIENTO,
  isSessionTimeElapsed,
  getRelativeDateStr,
} from '../../../services/instructorAlumnosState';
import { useInstructorState } from '../../../services/instructorState';

interface InstructorProgramadasViewProps {
  instructorId: string;
  onNavigate?: (tab: AdminModule) => void;
}

type CalendarViewMode = 'diaria' | 'semanal' | 'mensual' | 'listado';

const DAYS_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

const addMinutesToTime = (hhmm: string, mins: number): string => {
  const total = toMinutes(hhmm) + mins;
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const getWeekDates = (anchorDateStr: string): string[] => {
  const anchor = new Date(`${anchorDateStr}T12:00:00`);
  const day = anchor.getDay(); // 0 Sun .. 6 Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() + diffToMon);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
};

const getMonthCalendarCells = (year: number, monthIndex: number): { dateStr: string; inMonth: boolean; dayNum: number }[] => {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Monday start
  const cells: { dateStr: string; inMonth: boolean; dayNum: number }[] = [];
  const startDate = new Date(year, monthIndex, 1 - startOffset);
  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    cells.push({
      dateStr: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      inMonth: d.getMonth() === monthIndex,
      dayNum: d.getDate(),
    });
  }
  return cells;
};

export const InstructorProgramadasView: React.FC<InstructorProgramadasViewProps> = ({
  instructorId,
  onNavigate,
}) => {
  const { currentUser, showToast } = useApp();
  const {
    alumnos,
    sesiones,
    evaluaciones,
    objetivos,
    addSesion,
    updateSesion,
    confirmClaseProgramada,
    rescheduleClase,
    cancelClase,
    notificaciones,
    markNotificacionLeida,
    markAllNotificacionesLeidas,
  } = useInstructorAlumnosState(instructorId);

  const { disponibilidad, servicios, comprobantes } = useInstructorState(instructorId);

  const reviewerName = currentUser?.nombre || (instructorId === 'inst_1' ? 'Carlos Méndez' : 'María Fernández');
  const todayStr = useMemo(() => getRelativeDateStr(0), []);

  // View & Navigation state
  const [viewMode, setViewMode] = useState<CalendarViewMode>('semanal');
  const [anchorDate, setAnchorDate] = useState<string>(todayStr);
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAlumno, setFilterAlumno] = useState('todos');
  const [filterInstalacion, setFilterInstalacion] = useState('todas');
  const [filterTipo, setFilterTipo] = useState('todos');
  const [filterEstado, setFilterEstado] = useState('todos');
  const [filterFecha, setFilterFecha] = useState('');
  const [filterHorario, setFilterHorario] = useState<'todos' | 'manana' | 'tarde' | 'noche'>('todos');

  // Active modals
  const [detailModal, setDetailModal] = useState<SesionEntrenamiento | null>(null);
  const [confirmModal, setConfirmModal] = useState<SesionEntrenamiento | null>(null);
  const [rescheduleModal, setRescheduleModal] = useState<SesionEntrenamiento | null>(null);
  const [cancelModal, setCancelModal] = useState<SesionEntrenamiento | null>(null);
  const [prepModal, setPrepModal] = useState<SesionEntrenamiento | null>(null);
  const [evalModal, setEvalModal] = useState<SesionEntrenamiento | null>(null);
  const [voucherModal, setVoucherModal] = useState<SesionEntrenamiento | null>(null);
  const [whatsappModal, setWhatsappModal] = useState<SesionEntrenamiento | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Reschedule form
  const [reschedFecha, setReschedFecha] = useState('');
  const [reschedHora, setReschedHora] = useState('');
  const [reschedInstalacion, setReschedInstalacion] = useState('');
  const [reschedCancha, setReschedCancha] = useState('');
  const [reschedMotivo, setReschedMotivo] = useState('');

  // Cancel form
  const [cancelMotivo, setCancelMotivo] = useState('');

  // Prep training form
  const [prepObjetivo, setPrepObjetivo] = useState('');
  const [prepTecnicas, setPrepTecnicas] = useState<string[]>([]);
  const [prepMateriales, setPrepMateriales] = useState('');
  const [prepNotas, setPrepNotas] = useState('');

  // Create manual class form
  const [newAlumnoId, setNewAlumnoId] = useState(alumnos[0]?.id || '');
  const [newServicioId, setNewServicioId] = useState(servicios[0]?.id || '');
  const [newFecha, setNewFecha] = useState(getRelativeDateStr(1));
  const [newHora, setNewHora] = useState('09:00');
  const [newInstalacion, setNewInstalacion] = useState('Sede Principal Tenis Club Panamá');
  const [newCancha, setNewCancha] = useState('Cancha 1 (Arcilla)');
  const [newCanchaValida, setNewCanchaValida] = useState(true);
  const [newParticipantes, setNewParticipantes] = useState(1);
  const [newObjetivo, setNewObjetivo] = useState('');
  const [newObservaciones, setNewObservaciones] = useState('');
  const [newEstadoReserva, setNewEstadoReserva] = useState<'Confirmada' | 'Pendiente de confirmación'>('Confirmada');

  // 1. STRICT FUTURE SCHEDULED FILTER (Never keeps cancelled, completed, or elapsed sessions)
  const futureScheduled = useMemo(() => {
    return sesiones
      .filter(
        (s) =>
          (s.estadoRealizacion === 'Programada' || s.estadoRealizacion === 'Reprogramada') &&
          s.estadoReserva !== 'Cancelada' &&
          !isSessionTimeElapsed(s.fecha, s.hora)
      )
      .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
  }, [sesiones]);

  // Count elapsed classes still pending post-class verification (to gently guide user to Asistencia)
  const elapsedPendingCount = useMemo(() => {
    return sesiones.filter(
      (s) =>
        (s.estadoRealizacion === 'Programada' || s.estadoRealizacion === 'Reprogramada') &&
        s.estadoReserva !== 'Cancelada' &&
        isSessionTimeElapsed(s.fecha, s.hora)
    ).length;
  }, [sesiones]);

  // 2. KPI CALCULATIONS (7 required KPIs)
  const kpis = useMemo(() => {
    const weekDates = new Set(getWeekDates(todayStr));
    const currentMonthPrefix = todayStr.slice(0, 7);

    const hoy = futureScheduled.filter((s) => s.fecha === todayStr).length;
    const semana = futureScheduled.filter((s) => weekDates.has(s.fecha)).length;
    const mes = futureScheduled.filter((s) => s.fecha.startsWith(currentMonthPrefix)).length;
    const confirmadas = futureScheduled.filter((s) => s.estadoReserva === 'Confirmada').length;
    const pendientes = futureScheduled.filter((s) => s.estadoReserva === 'Pendiente de confirmación').length;
    const horas = Number(
      futureScheduled.reduce((acc, s) => acc + s.duracionMin / 60, 0).toFixed(1)
    );
    const ingresosPrevistos = futureScheduled.reduce((acc, s) => acc + s.tarifa, 0);

    return { hoy, semana, mes, confirmadas, pendientes, horas, ingresosPrevistos };
  }, [futureScheduled, todayStr]);

  // Dynamic Filter Options
  const instalacionesList = useMemo(() => {
    const set = new Set<string>([
      'Sede Principal Tenis Club Panamá',
      'Sede Club Balboa',
      ...futureScheduled.map((s) => s.instalacion),
    ]);
    return Array.from(set);
  }, [futureScheduled]);

  // Filtered classes
  const filteredClasses = useMemo(() => {
    return futureScheduled.filter((s) => {
      if (filterAlumno !== 'todos' && s.alumnoId !== filterAlumno) return false;
      if (filterInstalacion !== 'todas' && s.instalacion !== filterInstalacion) return false;
      if (filterTipo !== 'todos' && s.tipoClase !== filterTipo) return false;
      if (filterEstado !== 'todos' && s.estadoReserva !== filterEstado) return false;
      if (filterFecha && s.fecha !== filterFecha) return false;
      if (filterHorario !== 'todos') {
        const mins = toMinutes(s.hora);
        if (filterHorario === 'manana' && mins >= 12 * 60) return false;
        if (filterHorario === 'tarde' && (mins < 12 * 60 || mins >= 18 * 60)) return false;
        if (filterHorario === 'noche' && mins < 18 * 60) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          s.alumnoNombre.toLowerCase().includes(q) ||
          (s.servicioNombre || '').toLowerCase().includes(q) ||
          (s.codigoReserva || '').toLowerCase().includes(q) ||
          s.cancha.toLowerCase().includes(q) ||
          s.objetivoSesion.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    futureScheduled,
    filterAlumno,
    filterInstalacion,
    filterTipo,
    filterEstado,
    filterFecha,
    filterHorario,
    searchQuery,
  ]);

  const scheduleNotifications = useMemo(
    () =>
      notificaciones.filter(
        (n) =>
          n.tipo === 'Clase próxima' ||
          n.tipo === 'Clase reprogramada' ||
          n.tipo === 'Clase cancelada'
      ),
    [notificaciones]
  );
  const unreadCount = scheduleNotifications.filter((n) => !n.leida).length;

  // Lookup helpers
  const getAlumnoRecord = (alumnoId: string) => alumnos.find((a) => a.id === alumnoId);

  const getAlumnoAvatar = (alumnoId: string, nombre: string) => {
    const al = getAlumnoRecord(alumnoId);
    const seed = al?.fotoSeed || nombre;
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
  };

  const getLinkedVoucher = (s: SesionEntrenamiento) => {
    return (
      comprobantes.find((c) => s.comprobanteId && c.id === s.comprobanteId) ||
      comprobantes.find((c) => s.reservaId && c.reservaId === s.reservaId) ||
      comprobantes.find((c) => s.codigoReserva && c.codigoReserva === s.codigoReserva) ||
      comprobantes.find((c) => c.alumnoId === s.alumnoId && c.fechaClase === s.fecha) ||
      null
    );
  };

  // Validation: Overlap & Availability Check
  const validateScheduleSlot = (
    fecha: string,
    hora: string,
    duracionMin: number,
    instalacion: string,
    excludeSessionId?: string
  ): { ok: boolean; warning?: string; error?: string } => {
    if (!fecha || !hora) {
      return { ok: false, error: 'Debes especificar fecha y hora válidas.' };
    }
    if (isSessionTimeElapsed(fecha, hora)) {
      return {
        ok: false,
        error: 'No puedes programar o reprogramar una clase en una fecha u hora que ya pasó.',
      };
    }

    // 1. Check date blockouts (vacations, ITF seminars, absences)
    const blocked = disponibilidad.bloqueos.find(
      (b) => fecha >= b.fechaInicio && fecha <= b.fechaFin
    );
    if (blocked) {
      return {
        ok: false,
        error: `Fecha bloqueada en tu calendario (${blocked.tipo}: ${blocked.motivo}).`,
      };
    }

    // 2. Check time overlap against ALL non-cancelled sessions (including descansoMinutos buffer)
    const startMin = toMinutes(hora);
    const endMin = startMin + duracionMin;
    const buffer = disponibilidad.descansoMinutos || 0;

    const conflicting = sesiones.find((other) => {
      if (other.id === excludeSessionId) return false;
      if (other.estadoReserva === 'Cancelada' || other.estadoRealizacion === 'Cancelada') return false;
      if (other.fecha !== fecha) return false;

      const oStart = toMinutes(other.hora);
      const oEnd = oStart + other.duracionMin;
      return startMin < oEnd + buffer && endMin + buffer > oStart;
    });

    if (conflicting) {
      return {
        ok: false,
        error: `Conflicto de horario: se solapa con la clase de ${conflicting.alumnoNombre} (${conflicting.hora} · ${conflicting.duracionMin} min${buffer > 0 ? ` + ${buffer} min descanso` : ''}).`,
      };
    }

    // 3. Check instructor working day & availability window (soft warning if outside recurrent intervals)
    const dateObj = new Date(`${fecha}T12:00:00`);
    const dayName = DAYS_ES[dateObj.getDay()];
    if (!disponibilidad.diasLaborables.includes(dayName)) {
      return {
        ok: true,
        warning: `Aviso: el día ${dayName} no figura como laborable en tu configuración de disponibilidad.`,
      };
    }
    const dayIntervals = disponibilidad.intervalosPorDia[dayName] || [];
    const fitsInterval = dayIntervals.some((intv) => {
      const iStart = toMinutes(intv.horaInicio);
      const iEnd = toMinutes(intv.horaFin);
      const sedeMatches = intv.sedeNombre === instalacion;
      return sedeMatches && startMin >= iStart && endMin <= iEnd;
    });
    if (!fitsInterval) {
      return {
        ok: true,
        warning: `Nota: el horario (${hora}) o instalación (${instalacion}) está fuera de tus bloques recurrentes del ${dayName}.`,
      };
    }

    return { ok: true };
  };

  // Handlers
  const openReschedule = (s: SesionEntrenamiento) => {
    setRescheduleModal(s);
    setReschedFecha(s.fecha);
    setReschedHora(s.hora);
    setReschedInstalacion(s.instalacion);
    setReschedCancha(s.cancha);
    setReschedMotivo('');
  };

  const handleSaveReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleModal) return;
    if (!reschedMotivo.trim()) {
      showToast('Debes indicar el motivo de la reprogramación.', 'error');
      return;
    }
    const check = validateScheduleSlot(
      reschedFecha,
      reschedHora,
      rescheduleModal.duracionMin,
      reschedInstalacion,
      rescheduleModal.id
    );
    if (!check.ok) {
      showToast(check.error || 'Horario no válido.', 'error');
      return;
    }
    rescheduleClase(
      rescheduleModal.id,
      reschedFecha,
      reschedHora,
      reschedMotivo.trim(),
      reschedCancha,
      reschedInstalacion
    );
    showToast(
      check.warning
        ? `Clase reprogramada (${check.warning})`
        : `Clase de ${rescheduleModal.alumnoNombre} reprogramada para el ${reschedFecha} a las ${reschedHora}.`,
      'success'
    );
    setRescheduleModal(null);
  };

  const handleConfirmPending = () => {
    if (!confirmModal) return;
    confirmClaseProgramada(confirmModal.id, reviewerName);
    showToast(
      confirmModal.canchaReservadaValida
        ? `Clase confirmada para ${confirmModal.alumnoNombre}.`
        : `Horario confirmado para ${confirmModal.alumnoNombre}. Recuerda validar la reserva de cancha en sede.`,
      'success'
    );
    setConfirmModal(null);
  };

  const handleSaveCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelModal) return;
    if (!cancelMotivo.trim()) {
      showToast('Debes registrar un motivo para cancelar la clase.', 'error');
      return;
    }
    cancelClase(cancelModal.id, cancelMotivo.trim());
    showToast(`Clase cancelada y horario liberado (${cancelModal.alumnoNombre}).`, 'info');
    setCancelModal(null);
    setCancelMotivo('');
  };

  const openPrep = (s: SesionEntrenamiento) => {
    setPrepModal(s);
    setPrepObjetivo(s.objetivoSesion || '');
    setPrepTecnicas(s.tecnicasPracticadas || []);
    setPrepMateriales(s.materialesUtilizados || '');
    setPrepNotas(s.observaciones || '');
  };

  const handleSavePrep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prepModal) return;
    updateSesion(prepModal.id, {
      objetivoSesion: prepObjetivo.trim(),
      tecnicasPracticadas: prepTecnicas,
      materialesUtilizados: prepMateriales.trim(),
      observaciones: prepNotas.trim(),
    });
    showToast(`Plan de entrenamiento guardado para ${prepModal.alumnoNombre}.`, 'success');
    setPrepModal(null);
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const alumno = alumnos.find((a) => a.id === newAlumnoId);
    const servicio = servicios.find((srv) => srv.id === newServicioId) || servicios[0];
    if (!alumno || !servicio) {
      showToast('Selecciona un alumno y un servicio válidos.', 'error');
      return;
    }

    const check = validateScheduleSlot(newFecha, newHora, servicio.duracionMin, newInstalacion);
    if (!check.ok) {
      showToast(check.error || 'Conflicto de horario detectado.', 'error');
      return;
    }

    const computedTarifa =
      servicio.tipoCobro === 'Por persona' ? servicio.precio * newParticipantes : servicio.precio;

    const tipoMapped: SesionEntrenamiento['tipoClase'] =
      servicio.modalidad === 'Pareja'
        ? 'Pareja'
        : servicio.modalidad === 'Grupal' || servicio.modalidad === 'Clínica'
          ? 'Grupal'
          : servicio.modalidad === 'Competición'
            ? 'Competición'
            : servicio.modalidad === 'Junior'
              ? 'Junior'
              : 'Individual';

    addSesion({
      instructorId,
      alumnoId: alumno.id,
      alumnoNombre:
        newParticipantes > 1 ? `${alumno.nombre} (+${newParticipantes - 1} participantes)` : alumno.nombre,
      fecha: newFecha,
      hora: newHora,
      tipoClase: tipoMapped,
      instalacion: newInstalacion,
      cancha: newCancha,
      canchaReservadaValida: newCanchaValida,
      duracionMin: servicio.duracionMin,
      servicioId: servicio.id,
      servicioNombre: servicio.nombre,
      reservaId: `res_manual_${Date.now().toString().slice(-5)}`,
      codigoReserva: `TCP-MAN-${Date.now().toString().slice(-4)}`,
      nivelDeportivo: alumno.nivelActual,
      participantesCantidad: newParticipantes,
      participantesNombres: [alumno.nombre],
      objetivoSesion: newObjetivo.trim() || `Sesión de ${servicio.nombre} — ${alumno.nivelActual}`,
      ejerciciosRealizados: '',
      tecnicasPracticadas: ['Derecha', 'Consistencia'],
      dificultadesIdentificadas: '',
      resultadosObservados: '',
      recomendacionesProxima: '',
      estadoReserva: newEstadoReserva,
      estadoAsistencia: 'Pendiente',
      estadoRealizacion: 'Programada',
      estadoPago: 'Pendiente',
      tarifa: computedTarifa,
      confirmacionInstructor: false,
      confirmacionAlumno: false,
      respuestaInstructor: 'Pendiente',
      respuestaAlumno: 'Pendiente',
      estadoVerificacion: 'Pendiente de ambas partes',
      observaciones:
        newObservaciones.trim() ||
        (newCanchaValida
          ? 'Programada manualmente por el instructor con cancha reservada.'
          : 'Programada por instructor; cancha sujeta a reserva oficial de sede.'),
    });

    showToast(
      check.warning
        ? `Clase programada para ${alumno.nombre}. ${check.warning}`
        : `Clase programada para ${alumno.nombre} el ${newFecha} a las ${newHora}.`,
      'success'
    );
    setShowCreateModal(false);
    setNewObjetivo('');
    setNewObservaciones('');
  };

  // Date navigation helpers
  const shiftAnchorDate = (days: number) => {
    const d = new Date(`${anchorDate}T12:00:00`);
    d.setDate(d.getDate() + days);
    setAnchorDate(d.toISOString().slice(0, 10));
  };

  const shiftAnchorMonth = (delta: number) => {
    const d = new Date(`${anchorDate}T12:00:00`);
    d.setMonth(d.getMonth() + delta);
    setAnchorDate(d.toISOString().slice(0, 10));
  };

  const weekDates = useMemo(() => getWeekDates(anchorDate), [anchorDate]);
  const anchorObj = new Date(`${anchorDate}T12:00:00`);
  const monthCells = useMemo(
    () => getMonthCalendarCells(anchorObj.getFullYear(), anchorObj.getMonth()),
    [anchorDate]
  );

  // Reusable Card Component for Class item
  const renderClassRowCard = (s: SesionEntrenamiento) => {
    const isPending = s.estadoReserva === 'Pendiente de confirmación';
    const isResched = s.estadoReserva === 'Reprogramada';
    const endTime = addMinutesToTime(s.hora, s.duracionMin);

    return (
      <div
        key={s.id}
        className="bg-white rounded-2xl border border-slate-200 hover:border-[#273758]/40 transition p-4 shadow-xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Student + Core schedule info */}
          <div className="flex items-start gap-3.5 min-w-0">
            <img
              src={getAlumnoAvatar(s.alumnoId, s.alumnoNombre)}
              alt={s.alumnoNombre}
              className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 object-cover shrink-0"
            />
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-[#1E2B45] truncate">
                  {s.alumnoNombre}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                  {s.tipoClase}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${
                    isPending
                      ? 'bg-amber-100 text-amber-800'
                      : isResched
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {s.estadoReserva}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                    s.estadoPago === 'Verificado'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-50 text-slate-600 border border-slate-200'
                  }`}
                >
                  Pago: {s.estadoPago}
                </span>
                {!s.canchaReservadaValida && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
                    <AlertTriangle className="w-3 h-3" />
                    Sin reserva oficial de cancha
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-bold text-[#273758] tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {s.fecha}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#273758] tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {s.hora} – {endTime} ({s.duracionMin} min)
                </span>
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {s.instalacion} · <strong className="text-slate-800">{s.cancha}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  {s.participantesCantidad || 1} {(s.participantesCantidad || 1) === 1 ? 'participante' : 'participantes'} · Nivel {s.nivelDeportivo || 'General'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>
                  Servicio: <strong className="text-slate-700">{s.servicioNombre || s.tipoClase}</strong>
                </span>
                <span>
                  Reserva: <span className="font-mono text-[11px] text-slate-600">{s.codigoReserva || s.id}</span>
                </span>
                <span className="font-bold text-[#1E2B45] tabular-nums">
                  Tarifa prevista: B/. {s.tarifa.toFixed(2)}
                </span>
              </div>

              {s.objetivoSesion && (
                <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                  <span className="font-bold text-[#273758]">Objetivo:</span> {s.objetivoSesion}
                </p>
              )}
              {s.observaciones && (
                <p className="text-[11px] text-slate-500 italic">Obs: {s.observaciones}</p>
              )}
            </div>
          </div>

          {/* Right: Action Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0 lg:max-w-[340px] lg:justify-end">
            <button
              type="button"
              onClick={() => setDetailModal(s)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              Detalles
            </button>

            {isPending && (
              <button
                type="button"
                onClick={() => setConfirmModal(s)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#5E8210] hover:bg-[#4d6a0d] text-white text-xs font-extrabold transition whitespace-nowrap cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Confirmar
              </button>
            )}

            <button
              type="button"
              onClick={() => openReschedule(s)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              Reprogramar
            </button>

            <button
              type="button"
              onClick={() => openPrep(s)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Preparar
            </button>

            <button
              type="button"
              onClick={() => setEvalModal(s)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
              title="Consultar evaluaciones previas del alumno"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Evaluaciones
            </button>

            <button
              type="button"
              onClick={() => setVoucherModal(s)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
              title="Consultar comprobante relacionado"
            >
              <Receipt className="w-3.5 h-3.5" />
              Comprobante
            </button>

            <button
              type="button"
              onClick={() => setWhatsappModal(s)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
              title="Recordatorio WhatsApp DEMO"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </button>

            <button
              type="button"
              onClick={() => {
                setCancelModal(s);
                setCancelMotivo('');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancelar
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-[#5E8210] block mb-1">
            PLANIFICACIÓN DE CLASES FUTURAS
          </span>
          <h2 className="text-xl font-extrabold text-[#1E2B45] tracking-tight">
            Clases Programadas
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calendario operativo de próximas sesiones, validación de disponibilidad horaria y preparación técnica previa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Notifications Toggle */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifPanel((v) => !v)}
              className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#1E2B45] transition whitespace-nowrap cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#273758]" />
              <span>Recordatorios</span>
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
                    Notificaciones de Agenda (DEMO)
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
                  {scheduleNotifications.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">
                      No hay alertas recientes de programación.
                    </p>
                  ) : (
                    scheduleNotifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificacionLeida(n.id)}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                          n.leida
                            ? 'bg-slate-50 border-slate-100 text-slate-600'
                            : 'bg-amber-50/70 border-amber-200 text-[#1E2B45]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="font-extrabold text-[11px] text-[#273758]">{n.tipo}</span>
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

          <button
            type="button"
            onClick={() => {
              setNewAlumnoId(alumnos[0]?.id || '');
              setNewServicioId(servicios[0]?.id || '');
              setNewFecha(getRelativeDateStr(1));
              setNewHora('09:00');
              setShowCreateModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-xs transition whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Programar Nueva Clase</span>
          </button>
        </div>
      </div>

      {/* Gentle Banner if elapsed classes need verification in Asistencia */}
      {elapsedPendingCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Hay <strong>{elapsedPendingCount}</strong> {elapsedPendingCount === 1 ? 'clase cuyo horario ya transcurrió' : 'clases cuyo horario ya transcurrió'} y fueron movidas de la agenda futura para su confirmación en <strong>Asistencia y confirmaciones</strong>.
            </span>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('inst_asistencia')}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ir a Confirmar Asistencia
            </button>
          )}
        </div>
      )}

      {/* 7 INDICATORS (KPI GRID) */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Hoy</span>
          <span className="text-2xl font-black text-[#1E2B45] tabular-nums mt-1 block">{kpis.hoy}</span>
          <span className="text-[11px] text-slate-400">Clases futuras hoy</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Esta semana</span>
          <span className="text-2xl font-black text-[#1E2B45] tabular-nums mt-1 block">{kpis.semana}</span>
          <span className="text-[11px] text-slate-400">Lun – Dom</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Este mes</span>
          <span className="text-2xl font-black text-[#1E2B45] tabular-nums mt-1 block">{kpis.mes}</span>
          <span className="text-[11px] text-slate-400">Total mensual</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-emerald-700 block">Confirmadas</span>
          <span className="text-2xl font-black text-emerald-700 tabular-nums mt-1 block">{kpis.confirmadas}</span>
          <span className="text-[11px] text-slate-400">Listas para impartir</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-amber-700 block">Pendientes</span>
          <span className="text-2xl font-black text-amber-700 tabular-nums mt-1 block">{kpis.pendientes}</span>
          <span className="text-[11px] text-slate-400">Por confirmar</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Horas programadas</span>
          <span className="text-2xl font-black text-[#273758] tabular-nums mt-1 block">{kpis.horas} h</span>
          <span className="text-[11px] text-slate-400">Carga en agenda</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs col-span-2 md:col-span-1">
          <span className="text-[11px] font-bold text-slate-500 block">Ingresos previstos</span>
          <span className="text-xl font-black text-[#273758] tabular-nums mt-1 block">
            B/. {kpis.ingresosPrevistos.toFixed(2)}
          </span>
          <span className="text-[10px] font-bold text-amber-700 block mt-0.5">
            Previstos · No verificados
          </span>
        </div>
      </div>

      {/* FILTERS & VIEW SWITCHER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* 4 Views Switcher */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start overflow-x-auto">
            {[
              { id: 'diaria', label: 'Diaria', icon: Calendar },
              { id: 'semanal', label: 'Semanal', icon: CalendarRange },
              { id: 'mensual', label: 'Mensual', icon: CalendarDays },
              { id: 'listado', label: 'Listado cronológico', icon: List },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id as CalendarViewMode)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition whitespace-nowrap cursor-pointer ${
                    viewMode === v.id
                      ? 'bg-[#273758] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#1E2B45]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {v.label}
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar alumno, código de reserva, servicio..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#273758]"
            />
          </div>
        </div>

        {/* Multi-filter grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1 border-t border-slate-100">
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
            value={filterInstalacion}
            onChange={(e) => setFilterInstalacion(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
          >
            <option value="todas">Todas las instalaciones</option>
            {instalacionesList.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>

          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
          >
            <option value="todos">Todos los tipos</option>
            <option value="Individual">Individual</option>
            <option value="Pareja">Pareja</option>
            <option value="Grupal">Grupal</option>
            <option value="Competición">Competición</option>
            <option value="Junior">Junior</option>
          </select>

          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
          >
            <option value="todos">Todos los estados</option>
            <option value="Confirmada">Confirmada</option>
            <option value="Pendiente de confirmación">Pendiente de confirmación</option>
            <option value="Reprogramada">Reprogramada</option>
          </select>

          <input
            type="date"
            value={filterFecha}
            onChange={(e) => setFilterFecha(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
          />

          <div className="flex items-center gap-1.5">
            <select
              value={filterHorario}
              onChange={(e) => setFilterHorario(e.target.value as any)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
            >
              <option value="todos">Todo horario</option>
              <option value="manana">Mañana (&lt; 12:00)</option>
              <option value="tarde">Tarde (12:00 – 17:59)</option>
              <option value="noche">Noche (18:00+)</option>
            </select>
            {(filterAlumno !== 'todos' ||
              filterInstalacion !== 'todas' ||
              filterTipo !== 'todos' ||
              filterEstado !== 'todos' ||
              filterFecha ||
              filterHorario !== 'todos' ||
              searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setFilterAlumno('todos');
                  setFilterInstalacion('todas');
                  setFilterTipo('todos');
                  setFilterEstado('todos');
                  setFilterFecha('');
                  setFilterHorario('todos');
                  setSearchQuery('');
                }}
                className="px-2.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-xs font-bold text-slate-700 shrink-0 cursor-pointer"
                title="Limpiar filtros"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* VIEW 1: DIARIA */}
      {viewMode === 'diaria' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-extrabold text-[#1E2B45]">
                Agenda Diaria — {DAYS_ES[anchorObj.getDay()]} {anchorDate}
              </h3>
              <p className="text-xs text-slate-500">
                Mostrando {filteredClasses.filter((c) => c.fecha === anchorDate).length} clases programadas para este día.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftAnchorDate(-1)}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => setAnchorDate(todayStr)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-[#1E2B45] cursor-pointer"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => shiftAnchorDate(1)}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>

          {filteredClasses.filter((c) => c.fecha === anchorDate).length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <Calendar className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-600">
                No hay clases futuras programadas para el {anchorDate} con los filtros activos.
              </p>
              <button
                type="button"
                onClick={() => {
                  setNewFecha(anchorDate >= todayStr ? anchorDate : getRelativeDateStr(1));
                  setShowCreateModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-bold cursor-pointer"
              >
                Programar clase en esta fecha
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredClasses
                .filter((c) => c.fecha === anchorDate)
                .map((s) => renderClassRowCard(s))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: SEMANAL */}
      {viewMode === 'semanal' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-extrabold text-[#1E2B45]">
                Vista Semanal ({weekDates[0]} al {weekDates[6]})
              </h3>
              <p className="text-xs text-slate-500">
                Haz clic en cualquier clase para abrir acciones de confirmación, reprogramación o preparación.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftAnchorDate(-7)}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => setAnchorDate(todayStr)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-[#1E2B45] cursor-pointer"
              >
                Semana actual
              </button>
              <button
                type="button"
                onClick={() => shiftAnchorDate(7)}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
            {weekDates.map((dStr) => {
              const dObj = new Date(`${dStr}T12:00:00`);
              const dayClasses = filteredClasses.filter((c) => c.fecha === dStr);
              const isToday = dStr === todayStr;
              const isPast = dStr < todayStr;
              const blocked = disponibilidad.bloqueos.find(
                (b) => dStr >= b.fechaInicio && dStr <= b.fechaFin
              );

              return (
                <div
                  key={dStr}
                  className={`rounded-xl border p-2.5 min-h-[210px] flex flex-col ${
                    isToday
                      ? 'border-[#5E8210] bg-[#ACD638]/10'
                      : isPast
                        ? 'border-slate-100 bg-slate-50/70'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400 block">
                        {DAYS_ES[dObj.getDay()].slice(0, 3)}
                      </span>
                      <span className="text-xs font-extrabold text-[#1E2B45] tabular-nums">
                        {dStr.slice(5)}
                      </span>
                    </div>
                    {isToday && (
                      <span className="px-1.5 py-0.5 rounded bg-[#5E8210] text-white text-[9px] font-black">
                        HOY
                      </span>
                    )}
                  </div>

                  {blocked && (
                    <div className="mb-2 px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[10px] font-bold text-rose-700">
                      Bloqueo: {blocked.tipo}
                    </div>
                  )}

                  <div className="space-y-2 flex-1">
                    {dayClasses.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic text-center pt-6">
                        Sin clases
                      </p>
                    ) : (
                      dayClasses.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setDetailModal(c)}
                          className={`w-full text-left p-2 rounded-lg border transition cursor-pointer ${
                            c.estadoReserva === 'Pendiente de confirmación'
                              ? 'bg-amber-50 border-amber-200 hover:border-amber-400'
                              : c.estadoReserva === 'Reprogramada'
                                ? 'bg-indigo-50 border-indigo-200 hover:border-indigo-400'
                                : 'bg-slate-50 border-slate-200 hover:border-[#273758]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-black text-[#273758] tabular-nums">
                              {c.hora}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">
                              {c.duracionMin}m
                            </span>
                          </div>
                          <p className="text-xs font-extrabold text-[#1E2B45] truncate mt-0.5">
                            {c.alumnoNombre}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">{c.cancha}</p>
                          <span
                            className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                              c.estadoReserva === 'Pendiente de confirmación'
                                ? 'bg-amber-200/70 text-amber-900'
                                : c.estadoReserva === 'Reprogramada'
                                  ? 'bg-indigo-200/70 text-indigo-900'
                                  : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {c.estadoReserva === 'Pendiente de confirmación' ? 'Pendiente' : c.estadoReserva}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: MENSUAL */}
      {viewMode === 'mensual' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-extrabold text-[#1E2B45]">
                {MONTHS_ES[anchorObj.getMonth()]} {anchorObj.getFullYear()}
              </h3>
              <p className="text-xs text-slate-500">
                Haz clic en cualquier día para inspeccionar sus clases en la vista diaria.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftAnchorMonth(-1)}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => setAnchorDate(todayStr)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-[#1E2B45] cursor-pointer"
              >
                Mes actual
              </button>
              <button
                type="button"
                onClick={() => shiftAnchorMonth(1)}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
              <div key={d} className="text-[11px] font-black text-slate-400 uppercase py-1">
                {d}
              </div>
            ))}
            {monthCells.map((cell) => {
              const items = filteredClasses.filter((c) => c.fecha === cell.dateStr);
              const isToday = cell.dateStr === todayStr;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => {
                    setAnchorDate(cell.dateStr);
                    setViewMode('diaria');
                  }}
                  className={`min-h-[82px] p-1.5 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                    !cell.inMonth
                      ? 'bg-slate-50/40 border-slate-100 text-slate-300'
                      : isToday
                        ? 'bg-[#ACD638]/15 border-[#5E8210] text-[#1E2B45]'
                        : 'bg-white border-slate-200 hover:border-[#273758]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-extrabold tabular-nums">{cell.dayNum}</span>
                    {items.length > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-[#273758] text-white text-[10px] font-bold tabular-nums">
                        {items.length}
                      </span>
                    )}
                  </div>
                  <div className="space-y-0.5 w-full mt-1">
                    {items.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        className="text-[10px] truncate px-1 py-0.5 rounded bg-slate-100 text-[#1E2B45] font-semibold"
                      >
                        {item.hora} {item.alumnoNombre.split(' ')[0]}
                      </div>
                    ))}
                    {items.length > 2 && (
                      <div className="text-[9px] font-bold text-[#5E8210]">+{items.length - 2} más</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 4: LISTADO CRONOLÓGICO */}
      {viewMode === 'listado' && (
        <div className="space-y-3">
          {filteredClasses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <Filter className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-600">
                No hay clases futuras programadas que coincidan con los filtros seleccionados.
              </p>
            </div>
          ) : (
            filteredClasses.map((s) => renderClassRowCard(s))
          )}
        </div>
      )}

      {/* Always show chronological quick action list below calendar views for effortless full-row actions */}
      {viewMode !== 'listado' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#1E2B45]">
              Próximas Clases Programadas ({filteredClasses.length})
            </h3>
            <span className="text-xs text-slate-500">
              Ordenadas cronológicamente · Solo clases futuras activas
            </span>
          </div>
          {filteredClasses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
              No se encontraron clases futuras para los filtros aplicados.
            </div>
          ) : (
            filteredClasses.map((s) => renderClassRowCard(s))
          )}
        </div>
      )}

      {/* MODAL 1: FULL CLASS DETAILS */}
      {detailModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={getAlumnoAvatar(detailModal.alumnoId, detailModal.alumnoNombre)}
                  alt={detailModal.alumnoNombre}
                  className="w-12 h-12 rounded-full border border-slate-200 bg-slate-100"
                />
                <div>
                  <span className="text-[11px] font-black uppercase text-[#5E8210] tracking-wider">
                    FICHA COMPLETA DE CLASE PROGRAMADA
                  </span>
                  <h3 className="text-lg font-extrabold text-[#1E2B45]">
                    {detailModal.alumnoNombre}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Código reserva: <span className="font-mono">{detailModal.codigoReserva || detailModal.id}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Fecha y Hora</span>
                <span className="font-extrabold text-[#1E2B45] tabular-nums">
                  {detailModal.fecha} · {detailModal.hora} – {addMinutesToTime(detailModal.hora, detailModal.duracionMin)} ({detailModal.duracionMin} min)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Instalación y Cancha</span>
                <span className="font-extrabold text-[#1E2B45]">
                  {detailModal.instalacion} — {detailModal.cancha}
                </span>
                {!detailModal.canchaReservadaValida && (
                  <span className="block text-[11px] text-rose-600 font-bold">
                    Atención: cancha sin reserva oficial verificada
                  </span>
                )}
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Servicio Contratado y Nivel</span>
                <span className="font-extrabold text-[#1E2B45]">
                  {detailModal.servicioNombre || detailModal.tipoClase} · Nivel {detailModal.nivelDeportivo || 'General'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Participantes y Tarifa Prevista</span>
                <span className="font-extrabold text-[#1E2B45] tabular-nums">
                  {detailModal.participantesCantidad || 1} participante(s) · B/. {detailModal.tarifa.toFixed(2)} (No verificado)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Estado de Reserva</span>
                <span className="font-extrabold text-[#1E2B45]">{detailModal.estadoReserva}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 font-bold block">Estado del Pago</span>
                <span className="font-extrabold text-[#1E2B45]">{detailModal.estadoPago}</span>
              </div>
            </div>

            {detailModal.participantesNombres && detailModal.participantesNombres.length > 0 && (
              <div className="text-xs space-y-1">
                <span className="font-extrabold text-[#1E2B45] block">Participantes inscritos:</span>
                <div className="flex flex-wrap gap-1.5">
                  {detailModal.participantesNombres.map((p, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-100 text-xs space-y-1.5">
              <span className="font-extrabold text-[#273758] block">Preparación de Sesión</span>
              <p className="text-slate-700">
                <strong>Objetivo:</strong> {detailModal.objetivoSesion || 'Sin definir'}
              </p>
              {detailModal.tecnicasPracticadas.length > 0 && (
                <p className="text-slate-700">
                  <strong>Técnicas:</strong> {detailModal.tecnicasPracticadas.join(', ')}
                </p>
              )}
              {detailModal.materialesUtilizados && (
                <p className="text-slate-700">
                  <strong>Materiales:</strong> {detailModal.materialesUtilizados}
                </p>
              )}
              {detailModal.observaciones && (
                <p className="text-slate-600">
                  <strong>Observaciones:</strong> {detailModal.observaciones}
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">
              {detailModal.estadoReserva === 'Pendiente de confirmación' && (
                <button
                  type="button"
                  onClick={() => {
                    const target = detailModal;
                    setDetailModal(null);
                    setConfirmModal(target);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#5E8210] text-white text-xs font-extrabold cursor-pointer"
                >
                  Confirmar Clase
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const target = detailModal;
                  setDetailModal(null);
                  openPrep(target);
                }}
                className="px-3.5 py-2 rounded-xl bg-sky-50 text-sky-700 text-xs font-bold cursor-pointer"
              >
                Preparar Contenido
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = detailModal;
                  setDetailModal(null);
                  openReschedule(target);
                }}
                className="px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold cursor-pointer"
              >
                Reprogramar
              </button>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CONFIRM PENDING CLASS (With Explicit Court Check Warning) */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Confirmar Clase Programada
              </h3>
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <p><strong>Alumno:</strong> {confirmModal.alumnoNombre}</p>
              <p><strong>Fecha y Hora:</strong> {confirmModal.fecha} a las {confirmModal.hora}</p>
              <p><strong>Instalación:</strong> {confirmModal.instalacion} ({confirmModal.cancha})</p>
            </div>

            {!confirmModal.canchaReservadaValida ? (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
                <div className="flex items-center gap-1.5 font-extrabold">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>Cancha sin reserva oficial confirmada</span>
                </div>
                <p>
                  El sistema no asume disponibilidad automática de cancha. Al confirmar ahora, estás validando únicamente tu disponibilidad horaria como instructor; la pista requiere reserva válida de la sede.
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>La reserva de pista ({confirmModal.cancha}) figura como válida en el sistema.</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmPending}
                className="px-4 py-2 rounded-xl bg-[#5E8210] hover:bg-[#4d6a0d] text-white text-xs font-extrabold cursor-pointer"
              >
                Confirmar Clase
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: RESCHEDULE (Updates existing record in place, validates overlap & availability) */}
      {rescheduleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveReschedule}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Reprogramar Clase
                </h3>
                <p className="text-xs text-slate-500">
                  Actualiza el registro existente de {rescheduleModal.alumnoNombre} sin generar duplicados.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRescheduleModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Nueva Fecha</label>
                <input
                  type="date"
                  required
                  value={reschedFecha}
                  min={todayStr}
                  onChange={(e) => setReschedFecha(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Nueva Hora</label>
                <input
                  type="time"
                  required
                  value={reschedHora}
                  onChange={(e) => setReschedHora(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Instalación</label>
                <select
                  value={reschedInstalacion}
                  onChange={(e) => setReschedInstalacion(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  {instalacionesList.map((inst) => (
                    <option key={inst} value={inst}>
                      {inst}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Cancha asignada</label>
                <input
                  type="text"
                  value={reschedCancha}
                  onChange={(e) => setReschedCancha(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Motivo de la reprogramación *
              </label>
              <textarea
                required
                rows={2}
                value={reschedMotivo}
                onChange={(e) => setReschedMotivo(e.target.value)}
                placeholder="Ej. Lluvia en cancha descubierta / Solicitud del alumno..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-extrabold cursor-pointer"
              >
                Guardar Reprogramación
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: CANCEL CLASS */}
      {cancelModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCancel}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-rose-700">
                Cancelar Clase Programada
              </h3>
              <button
                type="button"
                onClick={() => setCancelModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Estás por cancelar la sesión con <strong>{cancelModal.alumnoNombre}</strong> ({cancelModal.fecha} {cancelModal.hora}). El horario quedará liberado inmediatamente.
            </p>
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Motivo obligatorio de cancelación *
              </label>
              <textarea
                required
                rows={3}
                value={cancelMotivo}
                onChange={(e) => setCancelMotivo(e.target.value)}
                placeholder="Especifica el motivo de la cancelación..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Volver
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
              >
                Confirmar Cancelación
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 5: PREP TRAINING CONTENT */}
      {prepModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSavePrep}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Preparar Contenido de Entrenamiento
                </h3>
                <p className="text-xs text-slate-500">
                  {prepModal.alumnoNombre} · {prepModal.fecha} {prepModal.hora}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPrepModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Objetivo principal de la clase
              </label>
              <input
                type="text"
                value={prepObjetivo}
                onChange={(e) => setPrepObjetivo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                placeholder="Ej. Consistencia en revés cruzado y recuperación al centro"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1.5">
                Técnicas a planificar
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TECNICAS_ENTRENAMIENTO.map((tec) => {
                  const selected = prepTecnicas.includes(tec);
                  return (
                    <button
                      key={tec}
                      type="button"
                      onClick={() =>
                        setPrepTecnicas((prev) =>
                          prev.includes(tec) ? prev.filter((x) => x !== tec) : [...prev, tec]
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                        selected
                          ? 'bg-[#273758] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tec}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Materiales necesarios en cancha
              </label>
              <input
                type="text"
                value={prepMateriales}
                onChange={(e) => setPrepMateriales(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                placeholder="Ej. Canasta 60 pelotas, conos objetivos, banda elástica..."
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Notas operativas previas
              </label>
              <textarea
                rows={2}
                value={prepNotas}
                onChange={(e) => setPrepNotas(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPrepModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-extrabold cursor-pointer"
              >
                Guardar Preparación
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 6: PRIOR EVALUATIONS */}
      {evalModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Evaluaciones Previas — {evalModal.alumnoNombre}
                </h3>
                <p className="text-xs text-slate-500">
                  Historial técnico y objetivos activos del alumno antes de impartir la clase.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEvalModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(() => {
              const alumnoEvals = evaluaciones.filter((ev) => ev.alumnoId === evalModal.alumnoId);
              const alumnoObjs = objetivos.filter((o) => o.alumnoId === evalModal.alumnoId);
              return (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-extrabold text-[#273758] uppercase tracking-wider mb-2">
                      Objetivos Deportivos ({alumnoObjs.length})
                    </h4>
                    {alumnoObjs.length === 0 ? (
                      <p className="text-xs text-slate-400">Sin objetivos activos registrados.</p>
                    ) : (
                      <div className="space-y-2">
                        {alumnoObjs.map((o) => (
                          <div key={o.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                            <div className="flex items-center justify-between font-bold text-[#1E2B45]">
                              <span>{o.nombre}</span>
                              <span className="text-[#5E8210] tabular-nums">{o.progresoPorcentaje}%</span>
                            </div>
                            <p className="text-slate-500 mt-0.5">{o.habilidadRelacionada} · Estado: {o.estado}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-extrabold text-[#273758] uppercase tracking-wider mb-2">
                      Evaluaciones Técnicas ({alumnoEvals.length})
                    </h4>
                    {alumnoEvals.length === 0 ? (
                      <p className="text-xs text-slate-400">No hay evaluaciones registradas para este alumno.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {alumnoEvals.map((ev) => {
                          const scores = Object.values(ev.calificaciones || {});
                          const avgScore = scores.length > 0
                            ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
                            : '0.0';
                          return (
                            <div key={ev.id} className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-extrabold text-[#1E2B45]">{ev.titulo} · {ev.fecha}</span>
                                <span className="px-2 py-0.5 rounded bg-[#ACD638]/25 text-[#49670b] font-black tabular-nums shrink-0">
                                  Promedio {avgScore}/10
                                </span>
                              </div>
                              <p className="text-slate-700">
                                <strong>Fortalezas:</strong> {ev.fortalezas.join(', ')}
                              </p>
                              <p className="text-slate-700">
                                <strong>Áreas de mejora:</strong> {ev.areasMejora.join(', ')}
                              </p>
                              <p className="text-slate-600">
                                <strong>Recomendaciones:</strong> {ev.recomendacionesGenerales}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* MODAL 7: LINKED VOUCHER */}
      {voucherModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Comprobante de Pago Relacionado
              </h3>
              <button
                type="button"
                onClick={() => setVoucherModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(() => {
              const comp = getLinkedVoucher(voucherModal);
              if (!comp) {
                return (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
                    <p className="font-bold text-[#1E2B45]">Sin comprobante cargado todavía</p>
                    <p>
                      Reserva <strong>{voucherModal.codigoReserva || voucherModal.id}</strong> tiene estado de pago: <strong>{voucherModal.estadoPago}</strong>.
                    </p>
                    <p className="text-slate-500">
                      Tarifa contratada prevista: B/. {voucherModal.tarifa.toFixed(2)}. Cuando el alumno suba su comprobante aparecerá en Mis Comprobantes.
                    </p>
                  </div>
                );
              }
              return (
                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#273758]">{comp.id}</span>
                      <span
                        className={`px-2 py-0.5 rounded font-extrabold ${
                          comp.estado === 'Aprobado'
                            ? 'bg-emerald-100 text-emerald-800'
                            : comp.estado === 'Pendiente'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {comp.estado}
                      </span>
                    </div>
                    <p><strong>Alumno:</strong> {comp.alumnoNombre}</p>
                    <p><strong>Método:</strong> {comp.metodoPago} · Ref: {comp.referenciaBancaria}</p>
                    <p><strong>Importe reportado:</strong> B/. {comp.importeReportado.toFixed(2)} (Esperado: B/. {comp.importeEsperado.toFixed(2)})</p>
                    <p><strong>Archivo adjunto:</strong> {comp.archivoAdjuntoNombre}</p>
                    {comp.notaAlumno && <p className="italic text-slate-500">"{comp.notaAlumno}"</p>}
                  </div>
                </div>
              );
            })()}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setVoucherModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 8: WHATSAPP DEMO CONTACT */}
      {whatsappModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Contactar por WhatsApp (DEMO)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(() => {
              const al = getAlumnoRecord(whatsappModal.alumnoId);
              const phone = al?.telefono || '+507 6000-0000';
              const msg = `Hola ${whatsappModal.alumnoNombre}, te saluda tu instructor ${reviewerName} de Tenis Club Panamá. Te recuerdo tu clase programada el ${whatsappModal.fecha} a las ${whatsappModal.hora} en ${whatsappModal.instalacion} (${whatsappModal.cancha}). ¡Nos vemos en pista!`;

              return (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <span className="font-bold block">Teléfono registrado: {phone}</span>
                    <span className="text-[11px] text-emerald-700">
                      Envío simulado en modo DEMO (sin conexión externa).
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
                    {msg}
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(msg);
                        showToast('Mensaje copiado al portapapeles.', 'info');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copiar texto
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        showToast(`Recordatorio WhatsApp (DEMO) enviado a ${whatsappModal.alumnoNombre}.`, 'success');
                        setWhatsappModal(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Simular Envío
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* MODAL 9: SCHEDULE NEW CLASS MANUALLY */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateClass}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Programar Clase Manualmente
                </h3>
                <p className="text-xs text-slate-500">
                  Valida solapamientos horarios y disponibilidad del instructor automáticamente.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Alumno *</label>
                <select
                  value={newAlumnoId}
                  onChange={(e) => setNewAlumnoId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {alumnos.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nombre} ({a.nivelActual})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Servicio y Tarifa *</label>
                <select
                  value={newServicioId}
                  onChange={(e) => setNewServicioId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {servicios
                    .filter((srv) => srv.activo)
                    .map((srv) => (
                      <option key={srv.id} value={srv.id}>
                        {srv.nombre} ({srv.duracionMin}m · B/. {srv.precio})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Fecha futura *</label>
                <input
                  type="date"
                  required
                  min={todayStr}
                  value={newFecha}
                  onChange={(e) => setNewFecha(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Hora inicio *</label>
                <input
                  type="time"
                  required
                  value={newHora}
                  onChange={(e) => setNewHora(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Instalación *</label>
                <select
                  value={newInstalacion}
                  onChange={(e) => setNewInstalacion(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {instalacionesList.map((inst) => (
                    <option key={inst} value={inst}>
                      {inst}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Cancha asignada</label>
                <input
                  type="text"
                  value={newCancha}
                  onChange={(e) => setNewCancha(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Participantes</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={newParticipantes}
                  onChange={(e) => setNewParticipantes(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Estado inicial</label>
                <select
                  value={newEstadoReserva}
                  onChange={(e) => setNewEstadoReserva(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  <option value="Confirmada">Confirmada</option>
                  <option value="Pendiente de confirmación">Pendiente de confirmación</option>
                </select>
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={newCanchaValida}
                onChange={(e) => setNewCanchaValida(e.target.checked)}
                className="mt-0.5"
              />
              <span className="text-slate-700">
                <strong>Reserva oficial de cancha verificada.</strong> Si no se marca, la clase se guardará advirtiendo que la pista aún requiere validación de sede.
              </span>
            </label>

            <div className="space-y-2 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Objetivo de entrenamiento</label>
                <input
                  type="text"
                  value={newObjetivo}
                  onChange={(e) => setNewObjetivo(e.target.value)}
                  placeholder="Ej. Trabajo de volea y desplazamientos cortos"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Observaciones</label>
                <textarea
                  rows={2}
                  value={newObservaciones}
                  onChange={(e) => setNewObservaciones(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-extrabold cursor-pointer"
              >
                Programar Clase
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
