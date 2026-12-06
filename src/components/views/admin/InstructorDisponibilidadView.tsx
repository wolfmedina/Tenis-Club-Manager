import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Building2,
  CalendarDays,
  Shield,
  Sliders,
  Copy,
  Eye,
  Check,
  X,
  Palmtree,
  Info,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useInstructorState,
  ConfigDisponibilidad,
  IntervaloHorario,
  BloqueoFecha,
} from '../../../services/instructorState';

interface InstructorDisponibilidadViewProps {
  instructorId: string;
}

const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const InstructorDisponibilidadView: React.FC<InstructorDisponibilidadViewProps> = ({ instructorId }) => {
  const { state, showToast } = useApp();
  const { disponibilidad, saveDisponibilidad } = useInstructorState(instructorId);

  // Active sub-tab in availability module
  const [activeTab, setActiveTab] = useState<'semanal' | 'bloqueos' | 'politicas' | 'vista_previa'>('semanal');
  const [selectedDia, setSelectedDia] = useState<string>('Lunes');

  // New interval modal state
  const [showAddIntervalModal, setShowAddIntervalModal] = useState(false);
  const [newIntervalStart, setNewIntervalStart] = useState('08:00');
  const [newIntervalEnd, setNewIntervalEnd] = useState('12:00');
  const [newIntervalSede, setNewIntervalSede] = useState('sede_tcp');

  // New date block modal state
  const [showAddBlockModal, setShowAddBlockModal] = useState(false);
  const [blockStartDate, setBlockStartDate] = useState('2026-12-24');
  const [blockEndDate, setBlockEndDate] = useState('2026-12-26');
  const [blockTipo, setBlockTipo] = useState<BloqueoFecha['tipo']>('Vacaciones');
  const [blockMotivo, setBlockMotivo] = useState('');

  // Toggle working day
  const handleToggleDiaLaborable = (dia: string) => {
    const isWorking = disponibilidad.diasLaborables.includes(dia);
    const updatedDias = isWorking
      ? disponibilidad.diasLaborables.filter((d) => d !== dia)
      : [...disponibilidad.diasLaborables, dia];

    saveDisponibilidad({
      ...disponibilidad,
      diasLaborables: updatedDias,
    });
    showToast(isWorking ? `${dia} desmarcado como laborable` : `${dia} activado como laborable`, 'info');
  };

  // Add interval to current selected day with overlap validation
  const handleAddInterval = (e: React.FormEvent) => {
    e.preventDefault();
    if (newIntervalStart >= newIntervalEnd) {
      showToast('La hora de inicio debe ser anterior a la hora de fin', 'error');
      return;
    }

    const currentDayIntervals = disponibilidad.intervalosPorDia[selectedDia] || [];

    // Overlap validation
    const hasOverlap = currentDayIntervals.some(
      (int) =>
        (newIntervalStart >= int.horaInicio && newIntervalStart < int.horaFin) ||
        (newIntervalEnd > int.horaInicio && newIntervalEnd <= int.horaFin) ||
        (newIntervalStart <= int.horaInicio && newIntervalEnd >= int.horaFin)
    );

    if (hasOverlap) {
      showToast('El intervalo seleccionado se solapa con otro horario existente en este día', 'error');
      return;
    }

    const sedeObj = state.sedes.find((s) => s.id === newIntervalSede) || state.sedes[0];
    const newInterval: IntervaloHorario = {
      id: `int_${Date.now()}`,
      horaInicio: newIntervalStart,
      horaFin: newIntervalEnd,
      sedeId: newIntervalSede,
      sedeNombre: sedeObj.nombre,
      recurrente: true,
    };

    const updatedIntervalos = {
      ...disponibilidad.intervalosPorDia,
      [selectedDia]: [...currentDayIntervals, newInterval].sort((a, b) =>
        a.horaInicio.localeCompare(b.horaInicio)
      ),
    };

    saveDisponibilidad({
      ...disponibilidad,
      intervalosPorDia: updatedIntervalos,
    });

    setShowAddIntervalModal(false);
    showToast(`Intervalo ${newIntervalStart} - ${newIntervalEnd} agregado a ${selectedDia}`, 'success');
  };

  // Remove interval
  const handleRemoveInterval = (dia: string, intervalId: string) => {
    const currentDayIntervals = disponibilidad.intervalosPorDia[dia] || [];
    const updated = currentDayIntervals.filter((i) => i.id !== intervalId);

    saveDisponibilidad({
      ...disponibilidad,
      intervalosPorDia: {
        ...disponibilidad.intervalosPorDia,
        [dia]: updated,
      },
    });
    showToast('Intervalo eliminado exitosamente', 'info');
  };

  // Clone day schedule to all active working days
  const handleReplicateSchedule = () => {
    const sourceIntervals = disponibilidad.intervalosPorDia[selectedDia] || [];
    if (sourceIntervals.length === 0) {
      showToast(`No hay intervalos configurados en ${selectedDia} para replicar`, 'error');
      return;
    }

    const updatedIntervals = { ...disponibilidad.intervalosPorDia };
    disponibilidad.diasLaborables.forEach((dia) => {
      if (dia !== selectedDia) {
        updatedIntervals[dia] = sourceIntervals.map((int, i) => ({
          ...int,
          id: `int_${dia}_${i}_${Date.now()}`,
        }));
      }
    });

    saveDisponibilidad({
      ...disponibilidad,
      intervalosPorDia: updatedIntervals,
    });
    showToast(`Horario de ${selectedDia} replicado a todos los días laborables`, 'success');
  };

  // Add date block
  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockMotivo.trim()) {
      showToast('Por favor especifica el motivo del bloqueo o ausencia', 'error');
      return;
    }
    if (blockStartDate > blockEndDate) {
      showToast('La fecha de inicio no puede ser posterior a la fecha de fin', 'error');
      return;
    }

    const newBlock: BloqueoFecha = {
      id: `blq_${Date.now()}`,
      fechaInicio: blockStartDate,
      fechaFin: blockEndDate,
      tipo: blockTipo,
      motivo: blockMotivo.trim(),
    };

    saveDisponibilidad({
      ...disponibilidad,
      bloqueos: [newBlock, ...disponibilidad.bloqueos],
    });

    setShowAddBlockModal(false);
    setBlockMotivo('');
    showToast('Bloqueo de fechas registrado correctamente', 'success');
  };

  // Remove date block
  const handleRemoveBlock = (blockId: string) => {
    saveDisponibilidad({
      ...disponibilidad,
      bloqueos: disponibilidad.bloqueos.filter((b) => b.id !== blockId),
    });
    showToast('Bloqueo de fecha eliminado', 'info');
  };

  // Classes confirmed for visual cross-checking
  const confirmedClasses = useMemo(() => {
    return state.clases.filter((c) => c.instructorId === instructorId);
  }, [state.clases, instructorId]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header View Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider">
              GESTIÓN PROFESIONAL DE DISPONIBILIDAD
            </span>
            <span className="text-xs text-slate-400 font-medium">Configuración de Horarios & Sedes</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5">
            Mi Disponibilidad y Horarios Laborables
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configura cuándo y dónde impartes clases, descansos entre sesiones, bloqueos por vacaciones y políticas de reserva para los alumnos.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddBlockModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
          >
            <Palmtree className="w-4 h-4 text-amber-600" />
            <span>Bloquear Fechas / Vacaciones</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddIntervalModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Intervalo</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'semanal', label: 'Horario Semanal por Sede', icon: Calendar },
          { id: 'bloqueos', label: `Bloqueos y Vacaciones (${disponibilidad.bloqueos.length})`, icon: Palmtree },
          { id: 'politicas', label: 'Reglas de Anticipación y Descansos', icon: Sliders },
          { id: 'vista_previa', label: 'Vista Previa para Jugadores', icon: Eye },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#273758] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#ACD638]' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HORARIO SEMANAL POR SEDE */}
      {activeTab === 'semanal' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Days selector & Day status */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
            <div>
              <h3 className="text-sm font-extrabold text-[#1E2B45]">Días Laborables</h3>
              <p className="text-xs text-slate-400">Activa los días en los que aceptas alumnos</p>
            </div>

            <div className="space-y-2">
              {DIAS_SEMANA.map((dia) => {
                const isWorking = disponibilidad.diasLaborables.includes(dia);
                const isSelected = selectedDia === dia;
                const intervalsCount = (disponibilidad.intervalosPorDia[dia] || []).length;

                return (
                  <div
                    key={dia}
                    onClick={() => setSelectedDia(dia)}
                    className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-[#273758] bg-[#273758]/5'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleDiaLaborable(dia);
                        }}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center transition ${
                          isWorking ? 'bg-[#ACD638] text-[#16223B]' : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        {isWorking ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <span className="text-xs font-extrabold text-[#1E2B45] block">{dia}</span>
                        <span className="text-[10px] text-slate-500 block">
                          {isWorking ? `${intervalsCount} intervalos configurados` : 'No laborable (descanso)'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={handleReplicateSchedule}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Replicar horario de {selectedDia} a todos</span>
              </button>
            </div>
          </div>

          {/* Right 2 Columns: Selected Day Intervals & Visual Timeline */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-[#5E8210] tracking-wider block">
                  HORARIOS EN {selectedDia.toUpperCase()}
                </span>
                <h3 className="text-lg font-extrabold text-[#1E2B45]">
                  Intervalos Disponibles ({selectedDia})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddIntervalModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Intervalo en {selectedDia}</span>
              </button>
            </div>

            {/* Intervals List */}
            <div className="space-y-3">
              {(disponibilidad.intervalosPorDia[selectedDia] || []).length > 0 ? (
                (disponibilidad.intervalosPorDia[selectedDia] || []).map((intervalo) => (
                  <div
                    key={intervalo.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#273758] font-extrabold text-xs shadow-2xs shrink-0">
                        <Clock className="w-5 h-5 text-[#5E8210]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-[#1E2B45]">
                            {intervalo.horaInicio} - {intervalo.horaFin}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            Disponible
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {intervalo.sedeNombre}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => handleRemoveInterval(selectedDia, intervalo.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Eliminar intervalo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl space-y-2">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">No hay intervalos asignados para el {selectedDia}</p>
                  <p className="text-[11px] text-slate-400">
                    Haz clic en &quot;Agregar Intervalo&quot; para habilitar franjas horarias en este día.
                  </p>
                </div>
              )}
            </div>

            {/* Legend info */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="flex items-center gap-1.5 font-bold">
                  <span className="w-3 h-3 rounded-full bg-[#ACD638]" /> Disponible para reserva
                </span>
                <span className="flex items-center gap-1.5 font-bold">
                  <span className="w-3 h-3 rounded-full bg-[#273758]" /> Clase agendada
                </span>
                <span className="flex items-center gap-1.5 font-bold">
                  <span className="w-3 h-3 rounded-full bg-amber-400" /> Descanso / Bloqueo
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">Descanso entre clases: {disponibilidad.descansoMinutos} min</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BLOQUEOS DE FECHAS & VACACIONES */}
      {activeTab === 'bloqueos' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-amber-600 tracking-wider block">
                AUSENCIAS Y DESCANSO
              </span>
              <h2 className="text-xl font-extrabold text-[#1E2B45]">Bloqueos de Fechas y Vacaciones</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Los días y rangos bloqueados impedirán automáticamente que los alumnos soliciten clases en dichas fechas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddBlockModal(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar Nuevo Bloqueo</span>
            </button>
          </div>

          <div className="space-y-3">
            {disponibilidad.bloqueos.map((bloqueo) => (
              <div
                key={bloqueo.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-bold">
                    <Palmtree className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#1E2B45]">{bloqueo.motivo}</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                        {bloqueo.tipo}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 block mt-0.5">
                      Desde: <strong>{bloqueo.fechaInicio}</strong> hasta <strong>{bloqueo.fechaFin}</strong>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveBlock(bloqueo.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer self-end sm:self-auto"
                  title="Eliminar bloqueo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: POLÍTICAS DE ANTICIPACIÓN Y DESCANSOS */}
      {activeTab === 'politicas' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="pb-4 border-b border-slate-100">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
              REGLAS DE OPERACIÓN
            </span>
            <h2 className="text-xl font-extrabold text-[#1E2B45]">Políticas de Reserva y Descansos</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Define los tiempos de buffer entre sesiones y las condiciones con las que los alumnos pueden agendar.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50/60 border border-slate-200 space-y-4">
              <div>
                <label className="text-xs font-extrabold text-[#1E2B45] block">
                  Descanso Obligatorio entre Clases (Buffer)
                </label>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tiempo automático que se reserva tras cada sesión para hidratación, recogida de pelotas y notas.
                </p>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0, 15, 30, 45].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => saveDisponibilidad({ ...disponibilidad, descansoMinutos: mins })}
                    className={`py-2 rounded-xl text-xs font-extrabold transition cursor-pointer border ${
                      disponibilidad.descansoMinutos === mins
                        ? 'bg-[#273758] text-white border-[#273758]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {mins === 0 ? 'Sin descanso' : `${mins} min`}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50/60 border border-slate-200 space-y-4">
              <div>
                <label className="text-xs font-extrabold text-[#1E2B45] block">
                  Aceptación de Solicitudes
                </label>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Elige si deseas confirmar personalmente cada reserva de alumno o permitir agenda automática.
                </p>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="radio"
                    name="manualApproval"
                    checked={disponibilidad.requiereAprobacionManual}
                    onChange={() => saveDisponibilidad({ ...disponibilidad, requiereAprobacionManual: true })}
                    className="accent-[#273758]"
                  />
                  <div>
                    <span className="text-xs font-extrabold text-[#1E2B45] block">Aprobación manual requerida (Recomendado)</span>
                    <span className="text-[10px] text-slate-500">Recibirás una solicitud y decidirás si aceptar o rechazar.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="radio"
                    name="manualApproval"
                    checked={!disponibilidad.requiereAprobacionManual}
                    onChange={() => saveDisponibilidad({ ...disponibilidad, requiereAprobacionManual: false })}
                    className="accent-[#273758]"
                  />
                  <div>
                    <span className="text-xs font-extrabold text-[#1E2B45] block">Confirmación automática instantánea</span>
                    <span className="text-[10px] text-slate-500">Se aprueba de inmediato si el horario está disponible.</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50/60 border border-slate-200 space-y-3">
              <label className="text-xs font-extrabold text-[#1E2B45] block">
                Tiempo Mínimo de Anticipación para Reservar
              </label>
              <select
                value={disponibilidad.anticipacionMinHoras}
                onChange={(e) => saveDisponibilidad({ ...disponibilidad, anticipacionMinHoras: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold bg-white"
              >
                <option value={2}>2 horas de anticipación</option>
                <option value={4}>4 horas de anticipación (Recomendado)</option>
                <option value={12}>12 horas de anticipación</option>
                <option value={24}>24 horas (1 día de anticipación)</option>
              </select>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50/60 border border-slate-200 space-y-3">
              <label className="text-xs font-extrabold text-[#1E2B45] block">
                Ventana Máxima de Anticipación Futura
              </label>
              <select
                value={disponibilidad.anticipacionMaxDias}
                onChange={(e) => saveDisponibilidad({ ...disponibilidad, anticipacionMaxDias: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold bg-white"
              >
                <option value={15}>Hasta 15 días en adelante</option>
                <option value={30}>Hasta 30 días en adelante (1 mes)</option>
                <option value={60}>Hasta 60 días en adelante (2 meses)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: VISTA PREVIA PARA JUGADORES */}
      {activeTab === 'vista_previa' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-[#5E8210] tracking-wider block">
                SIMULADOR DE VISTA DE ALUMNOS
              </span>
              <h2 className="text-xl font-extrabold text-[#1E2B45]">¿Cómo ven los Jugadores tus Horarios Libres?</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Así es exactamente como se le presentan tus slots reservables a los miembros del club en la aplicación de jugadores.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
              Modo Vista Previa Activo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-[#273758] text-white space-y-4">
              <span className="text-[10px] font-extrabold text-[#ACD638] uppercase tracking-wider block">
                Perfil Público del Coach
              </span>
              <div className="space-y-2">
                <h3 className="text-lg font-extrabold text-white">Disponibilidad en Tiempo Real</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Los jugadores solo pueden seleccionar horas dentro de los intervalos activos de tus días laborables.
                </p>
              </div>
              <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs text-slate-300">
                <p>• Días laborables: <strong>{disponibilidad.diasLaborables.join(', ')}</strong></p>
                <p>• Buffer entre clases: <strong>{disponibilidad.descansoMinutos} min</strong></p>
                <p>• Anticipación mínima: <strong>{disponibilidad.anticipacionMinHoras} horas</strong></p>
              </div>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-extrabold uppercase text-slate-400">
                Horarios Reservables para el Próximo Lunes (Simulación)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {['07:00 a. m.', '08:15 a. m.', '09:30 a. m.', '03:30 p. m.', '04:45 p. m.', '06:00 p. m.'].map((slot, i) => (
                  <div
                    key={i}
                    onClick={() => showToast(`Horario ${slot} seleccionado por el jugador (Simulación)`, 'info')}
                    className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100 transition cursor-pointer text-center space-y-1"
                  >
                    <span className="text-xs font-extrabold text-[#1E2B45] block">{slot}</span>
                    <span className="text-[10px] font-bold text-emerald-700 block">60 min · Cancha TCP</span>
                    <span className="text-[9px] text-slate-400 block">Disponible</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add New Interval */}
      {showAddIntervalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">Agregar Intervalo Horario</h3>
                <p className="text-xs text-slate-400">Día seleccionado: {selectedDia}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddIntervalModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddInterval} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    value={newIntervalStart}
                    onChange={(e) => setNewIntervalStart(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Hora Fin</label>
                  <input
                    type="time"
                    value={newIntervalEnd}
                    onChange={(e) => setNewIntervalEnd(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Instalación Deportiva</label>
                <select
                  value={newIntervalSede}
                  onChange={(e) => setNewIntervalSede(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium"
                >
                  {state.sedes.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} ({s.provincia})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddIntervalModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition cursor-pointer shadow-xs"
                >
                  Guardar Intervalo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Date Block / Vacation */}
      {showAddBlockModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">Bloquear Fechas / Ausencias</h3>
                <p className="text-xs text-slate-400">Impide reservas en este período</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddBlockModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddBlock} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Desde</label>
                  <input
                    type="date"
                    value={blockStartDate}
                    onChange={(e) => setBlockStartDate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Hasta</label>
                  <input
                    type="date"
                    value={blockEndDate}
                    onChange={(e) => setBlockEndDate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Tipo de Bloqueo</label>
                <select
                  value={blockTipo}
                  onChange={(e) => setBlockTipo(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium"
                >
                  <option value="Vacaciones">Vacaciones y Descanso</option>
                  <option value="Capacitación ITF">Capacitación / Congreso ITF</option>
                  <option value="Competición">Torneo / Competición</option>
                  <option value="Ausencia puntual">Ausencia puntual / Trámite</option>
                  <option value="Otro">Otro motivo</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Motivo o Descripción</label>
                <input
                  type="text"
                  value={blockMotivo}
                  onChange={(e) => setBlockMotivo(e.target.value)}
                  placeholder="Ej. Viaje familiar, Congreso ITF Nivel 3..."
                  required
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddBlockModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold transition cursor-pointer shadow-xs"
                >
                  Registrar Bloqueo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
