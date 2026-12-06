import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  BookOpen,
  Filter,
  Search,
  Plus,
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  Edit2,
  Eye,
  Check,
  X,
  FileText,
  DollarSign,
  UserCheck,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useInstructorAlumnosState,
  SesionEntrenamiento,
  HABILIDADES_TECNICAS,
} from '../../../services/instructorAlumnosState';

interface InstructorHistorialClasesViewProps {
  instructorId: string;
}

export const InstructorHistorialClasesView: React.FC<InstructorHistorialClasesViewProps> = ({
  instructorId,
}) => {
  const { state, showToast } = useApp();
  const {
    alumnos,
    sesiones,
    addSesion,
    updateSesion,
  } = useInstructorAlumnosState(instructorId);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPeriodo, setFilterPeriodo] = useState<string>('todos');
  const [filterAlumno, setFilterAlumno] = useState<string>('todos');
  const [filterInstalacion, setFilterInstalacion] = useState<string>('todas');
  const [filterTipoClase, setFilterTipoClase] = useState<string>('todos');
  const [filterRealizacion, setFilterRealizacion] = useState<string>('todos');

  // Modals
  const [selectedSesion, setSelectedSesion] = useState<SesionEntrenamiento | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states for creating/editing session
  const [formAlumnoId, setFormAlumnoId] = useState(alumnos[0]?.id || '');
  const [formFecha, setFormFecha] = useState(new Date().toISOString().slice(0, 10));
  const [formHora, setFormHora] = useState('16:00');
  const [formTipoClase, setFormTipoClase] = useState<SesionEntrenamiento['tipoClase']>('Individual');
  const [formInstalacion, setFormInstalacion] = useState('Sede Principal Tenis Club Panamá');
  const [formCancha, setFormCancha] = useState('Cancha 1 (Arcilla)');
  const [formDuracionMin, setFormDuracionMin] = useState(60);
  const [formObjetivo, setFormObjetivo] = useState('');
  const [formEjercicios, setFormEjercicios] = useState('');
  const [formTecnicas, setFormTecnicas] = useState<string[]>(['Saque', 'Derecha']);
  const [formDificultades, setFormDificultades] = useState('');
  const [formResultados, setFormResultados] = useState('');
  const [formRecomendaciones, setFormRecomendaciones] = useState('');
  const [formAsistencia, setFormAsistencia] = useState<SesionEntrenamiento['estadoAsistencia']>('Asistió');
  const [formRealizacion, setFormRealizacion] = useState<SesionEntrenamiento['estadoRealizacion']>('Realizada');
  const [formPago, setFormPago] = useState<SesionEntrenamiento['estadoPago']>('Verificado');
  const [formTarifa, setFormTarifa] = useState(35.0);
  const [formConfirmInstructor, setFormConfirmInstructor] = useState(true);
  const [formConfirmAlumno, setFormConfirmAlumno] = useState(true);
  const [formObservaciones, setFormObservaciones] = useState('');

  // 7 KPIs Row
  const kpis = useMemo(() => {
    const programadas = sesiones.filter((s) => s.estadoRealizacion === 'Programada').length;
    const realizadas = sesiones.filter((s) => s.estadoRealizacion === 'Realizada').length;
    const canceladas = sesiones.filter((s) => s.estadoRealizacion === 'Cancelada').length;
    const reprogramadas = sesiones.filter((s) => s.estadoRealizacion === 'Reprogramada').length;
    const pendientesConfirmacion = sesiones.filter(
      (s) => !s.confirmacionInstructor || !s.confirmacionAlumno
    ).length;

    const horasTotales = sesiones
      .filter((s) => s.estadoRealizacion === 'Realizada')
      .reduce((acc, s) => acc + s.duracionMin / 60, 0);

    const conAsistencia = sesiones.filter((s) => s.estadoAsistencia === 'Asistió').length;
    const totalEfectivas = realizadas + canceladas;
    const asistenciaPct = totalEfectivas > 0 ? Math.round((conAsistencia / totalEfectivas) * 100) : 100;

    return {
      programadas,
      realizadas,
      canceladas,
      reprogramadas,
      horasTotales: horasTotales.toFixed(1),
      asistenciaPct,
      pendientesConfirmacion,
    };
  }, [sesiones]);

  // Filtered Sessions
  const filteredSesiones = useMemo(() => {
    return sesiones.filter((s) => {
      const matchSearch =
        s.alumnoNombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.objetivoSesion.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.instalacion.toLowerCase().includes(searchQuery.toLowerCase());

      const matchAlumno = filterAlumno === 'todos' || s.alumnoId === filterAlumno;
      const matchInstalacion = filterInstalacion === 'todas' || s.instalacion === filterInstalacion;
      const matchTipo = filterTipoClase === 'todos' || s.tipoClase === filterTipoClase;
      const matchRealizacion = filterRealizacion === 'todos' || s.estadoRealizacion === filterRealizacion;

      return matchSearch && matchAlumno && matchInstalacion && matchTipo && matchRealizacion;
    });
  }, [sesiones, searchQuery, filterAlumno, filterInstalacion, filterTipoClase, filterRealizacion]);

  // Open Edit Modal
  const handleOpenEdit = (ses: SesionEntrenamiento) => {
    setSelectedSesion(ses);
    setIsEditing(true);
    setFormAlumnoId(ses.alumnoId);
    setFormFecha(ses.fecha);
    setFormHora(ses.hora);
    setFormTipoClase(ses.tipoClase);
    setFormInstalacion(ses.instalacion);
    setFormCancha(ses.cancha);
    setFormDuracionMin(ses.duracionMin);
    setFormObjetivo(ses.objetivoSesion);
    setFormEjercicios(ses.ejerciciosRealizados);
    setFormTecnicas(ses.tecnicasPracticadas);
    setFormDificultades(ses.dificultadesIdentificadas);
    setFormResultados(ses.resultadosObservados);
    setFormRecomendaciones(ses.recomendacionesProxima);
    setFormAsistencia(ses.estadoAsistencia);
    setFormRealizacion(ses.estadoRealizacion);
    setFormPago(ses.estadoPago);
    setFormTarifa(ses.tarifa);
    setFormConfirmInstructor(ses.confirmacionInstructor);
    setFormConfirmAlumno(ses.confirmacionAlumno);
    setFormObservaciones(ses.observaciones);
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setSelectedSesion(null);
    setIsEditing(false);
    setFormAlumnoId(alumnos[0]?.id || '');
    setFormFecha(new Date().toISOString().slice(0, 10));
    setFormHora('16:00');
    setFormTipoClase('Individual');
    setFormInstalacion('Sede Principal Tenis Club Panamá');
    setFormCancha('Cancha 1 (Arcilla)');
    setFormDuracionMin(60);
    setFormObjetivo('');
    setFormEjercicios('');
    setFormTecnicas(['Saque', 'Derecha']);
    setFormDificultades('');
    setFormResultados('');
    setFormRecomendaciones('');
    setFormAsistencia('Asistió');
    setFormRealizacion('Realizada');
    setFormPago('Verificado');
    setFormTarifa(35.0);
    setFormConfirmInstructor(true);
    setFormConfirmAlumno(true);
    setFormObservaciones('');
    setShowAddModal(true);
  };

  // Save changes
  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    const targetAlumno = alumnos.find((a) => a.id === formAlumnoId) || alumnos[0];
    if (!targetAlumno) {
      showToast('Selecciona un alumno válido', 'error');
      return;
    }

    if (selectedSesion && isEditing) {
      // Update existing
      updateSesion(selectedSesion.id, {
        alumnoId: targetAlumno.id,
        alumnoNombre: targetAlumno.nombre,
        fecha: formFecha,
        hora: formHora,
        tipoClase: formTipoClase,
        instalacion: formInstalacion,
        cancha: formCancha,
        duracionMin: formDuracionMin,
        objetivoSesion: formObjetivo,
        ejerciciosRealizados: formEjercicios,
        tecnicasPracticadas: formTecnicas,
        dificultadesIdentificadas: formDificultades,
        resultadosObservados: formResultados,
        recomendacionesProxima: formRecomendaciones,
        estadoAsistencia: formAsistencia,
        estadoRealizacion: formRealizacion,
        estadoPago: formPago,
        confirmacionInstructor: formConfirmInstructor,
        confirmacionAlumno: formConfirmAlumno,
        observaciones: formObservaciones,
      });
      showToast('Sesión de entrenamiento actualizada exitosamente', 'success');
      setSelectedSesion(null);
      setIsEditing(false);
    } else {
      // Add new
      addSesion({
        alumnoId: targetAlumno.id,
        alumnoNombre: targetAlumno.nombre,
        fecha: formFecha,
        hora: formHora,
        tipoClase: formTipoClase,
        instalacion: formInstalacion,
        cancha: formCancha,
        duracionMin: formDuracionMin,
        objetivoSesion: formObjetivo || 'Entrenamiento técnico de control y juego de pies',
        ejerciciosRealizados: formEjercicios || 'Ejercicios de calentamiento, drills cruzados y puntos dirigidos',
        tecnicasPracticadas: formTecnicas,
        dificultadesIdentificadas: formDificultades,
        resultadosObservados: formResultados || 'Cumplió los objetivos con buena disposición',
        recomendacionesProxima: formRecomendaciones,
        estadoAsistencia: formAsistencia,
        estadoRealizacion: formRealizacion,
        estadoPago: formPago,
        tarifa: formTarifa,
        confirmacionInstructor: formConfirmInstructor,
        confirmacionAlumno: formConfirmAlumno,
        observaciones: formObservaciones,
      });
      showToast('Nueva sesión de entrenamiento registrada en el historial', 'success');
      setShowAddModal(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#273758] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
              HISTORIAL CRONOLÓGICO DE SESIONES
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
              ID: {instructorId}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
              Control de Asistencia y Realización
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5 flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-[#5E8210]" />
            Historial de Clases
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Registro cronológico de todas las sesiones de entrenamiento, objetivos pedagógicos, confirmaciones y fichas de cancha.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-[#ACD638]" />
          <span>Registrar Sesión en Cancha</span>
        </button>
      </div>

      {/* 7 Operational KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Programadas</span>
          <span className="text-xl font-extrabold text-[#273758] block tabular-nums">{kpis.programadas}</span>
          <span className="text-[10px] text-slate-500">Por realizar</span>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Realizadas</span>
          <span className="text-xl font-extrabold text-emerald-700 block tabular-nums">{kpis.realizadas}</span>
          <span className="text-[10px] text-emerald-600 font-bold">Completadas</span>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Canceladas</span>
          <span className="text-xl font-extrabold text-rose-600 block tabular-nums">{kpis.canceladas}</span>
          <span className="text-[10px] text-rose-500">Avisadas a tiempo</span>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Reprogramadas</span>
          <span className="text-xl font-extrabold text-amber-600 block tabular-nums">{kpis.reprogramadas}</span>
          <span className="text-[10px] text-slate-500">Nueva fecha</span>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Horas Totales</span>
          <span className="text-xl font-extrabold text-[#1E2B45] block tabular-nums">{kpis.horasTotales}h</span>
          <span className="text-[10px] text-slate-500">En pista</span>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Asistencia %</span>
          <span className="text-xl font-extrabold text-emerald-700 block tabular-nums">{kpis.asistenciaPct}%</span>
          <span className="text-[10px] text-emerald-600 font-bold">Efectiva</span>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-1 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Por Confirmar</span>
          <span className="text-xl font-extrabold text-amber-600 block tabular-nums">
            {kpis.pendientesConfirmacion}
          </span>
          <span className="text-[10px] text-slate-500">Pendientes</span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por alumno u objetivo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white outline-none"
            />
          </div>

          {/* Alumno Filter */}
          <div>
            <select
              value={filterAlumno}
              onChange={(e) => setFilterAlumno(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="todos">Alumno: Todos</option>
              {alumnos.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Tipo de Clase */}
          <div>
            <select
              value={filterTipoClase}
              onChange={(e) => setFilterTipoClase(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="todos">Tipo: Todos</option>
              <option value="Individual">Individual</option>
              <option value="Pareja">Pareja</option>
              <option value="Grupal">Grupal</option>
              <option value="Competición">Competición</option>
              <option value="Junior">Junior</option>
            </select>
          </div>

          {/* Estado de Realización */}
          <div>
            <select
              value={filterRealizacion}
              onChange={(e) => setFilterRealizacion(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="todos">Realización: Todas</option>
              <option value="Realizada">Solo Realizadas</option>
              <option value="Programada">Solo Programadas</option>
              <option value="Cancelada">Solo Canceladas</option>
              <option value="Reprogramada">Solo Reprogramadas</option>
            </select>
          </div>

          {/* Sede */}
          <div>
            <select
              value={filterInstalacion}
              onChange={(e) => setFilterInstalacion(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="todas">Instalación: Todas</option>
              <option value="Sede Principal Tenis Club Panamá">Sede Principal TCP</option>
              <option value="Sede Club Balboa">Sede Club Balboa</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chronological Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200/80 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Fecha y Hora</th>
                <th className="px-4 py-3.5">Alumno</th>
                <th className="px-4 py-3.5">Tipo & Cancha</th>
                <th className="px-4 py-3.5">Objetivo de Sesión</th>
                <th className="px-3 py-3.5">Asistencia</th>
                <th className="px-3 py-3.5">Realización</th>
                <th className="px-3 py-3.5">Pago Directo</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSesiones.map((ses) => (
                <tr key={ses.id} className="hover:bg-slate-50/70 transition">
                  {/* Fecha y Hora */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="font-extrabold text-[#1E2B45] block">{ses.fecha}</span>
                    <span className="text-[11px] text-slate-400 font-semibold">{ses.hora} ({ses.duracionMin} min)</span>
                  </td>

                  {/* Alumno */}
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="font-extrabold text-[#1E2B45] block">{ses.alumnoNombre}</span>
                    <span className="text-[10px] text-slate-400">Tarifa: B/. {ses.tarifa.toFixed(2)}</span>
                  </td>

                  {/* Tipo & Cancha */}
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-bold">
                      {ses.tipoClase}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-1">{ses.cancha}</span>
                  </td>

                  {/* Objetivo */}
                  <td className="px-4 py-4 max-w-xs">
                    <span className="text-slate-700 font-medium block truncate" title={ses.objetivoSesion}>
                      {ses.objetivoSesion}
                    </span>
                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                      {ses.tecnicasPracticadas.slice(0, 2).map((t, i) => (
                        <span key={i} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-bold">
                          {t}
                        </span>
                      ))}
                      {ses.tecnicasPracticadas.length > 2 && (
                        <span className="text-[9px] text-slate-400">+{ses.tecnicasPracticadas.length - 2}</span>
                      )}
                    </div>
                  </td>

                  {/* Asistencia */}
                  <td className="px-3 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ses.estadoAsistencia === 'Asistió'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ses.estadoAsistencia === 'Ausente justificado'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {ses.estadoAsistencia}
                    </span>
                  </td>

                  {/* Realización */}
                  <td className="px-3 py-4 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold ${
                        ses.estadoRealizacion === 'Realizada'
                          ? 'bg-emerald-500 text-white shadow-2xs'
                          : ses.estadoRealizacion === 'Programada'
                          ? 'bg-[#273758] text-white'
                          : ses.estadoRealizacion === 'Cancelada'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ses.estadoRealizacion}
                    </span>
                  </td>

                  {/* Pago */}
                  <td className="px-3 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ses.estadoPago === 'Verificado'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : ses.estadoPago === 'Pendiente'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {ses.estadoPago}
                    </span>
                  </td>

                  {/* Acciones */}
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSesion(ses);
                          setIsEditing(false);
                        }}
                        className="p-1.5 rounded-lg text-slate-600 hover:text-[#273758] hover:bg-slate-100 transition cursor-pointer"
                        title="Ver expediente de la sesión"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(ses)}
                        className="p-1.5 rounded-lg text-slate-600 hover:text-[#273758] hover:bg-slate-100 transition cursor-pointer"
                        title="Editar contenido de la sesión"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SESSION DOSSIER & EDITOR MODAL */}
      {(selectedSesion || showAddModal) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#273758] text-[#ACD638] flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#1E2B45]">
                    {showAddModal
                      ? 'Registrar Nueva Sesión de Entrenamiento'
                      : isEditing
                      ? `Editar Sesión: ${selectedSesion?.alumnoNombre}`
                      : `Expediente de Sesión: ${selectedSesion?.alumnoNombre}`}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Ficha pedagógica de cancha con objetivos, ejercicios y confirmaciones
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedSesion(null);
                  setShowAddModal(false);
                  setIsEditing(false);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Read-Only Dossier Mode */}
            {!isEditing && !showAddModal && selectedSesion && (
              <div className="space-y-5 text-xs">
                {/* Meta Header */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Fecha y Hora</span>
                    <span className="font-extrabold text-[#1E2B45] block mt-0.5">
                      {selectedSesion.fecha} · {selectedSesion.hora}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Modalidad</span>
                    <span className="font-extrabold text-[#1E2B45] block mt-0.5">
                      {selectedSesion.tipoClase} ({selectedSesion.duracionMin} min)
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Cancha & Sede</span>
                    <span className="font-extrabold text-[#1E2B45] block mt-0.5 truncate">
                      {selectedSesion.cancha}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Tarifa Aplicada</span>
                    <span className="font-extrabold text-emerald-700 block mt-0.5">
                      B/. {selectedSesion.tarifa.toFixed(2)} ({selectedSesion.estadoPago})
                    </span>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="flex items-center gap-3 p-3 bg-slate-50/70 rounded-xl border border-slate-100 flex-wrap">
                  <span className="text-slate-500">Realización:</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#273758] text-white font-extrabold text-[10px]">
                    {selectedSesion.estadoRealizacion}
                  </span>
                  <span className="text-slate-500 ml-2">Asistencia:</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                    {selectedSesion.estadoAsistencia}
                  </span>
                  <span className="text-slate-500 ml-2">Confirmación Coach:</span>
                  <span className="font-extrabold text-emerald-600">
                    {selectedSesion.confirmacionInstructor ? 'Confirmada' : 'Pendiente'}
                  </span>
                  <span className="text-slate-500 ml-2">Confirmación Alumno:</span>
                  <span className="font-extrabold text-emerald-600">
                    {selectedSesion.confirmacionAlumno ? 'Confirmada' : 'Pendiente'}
                  </span>
                </div>

                {/* Main Content Blocks */}
                <div className="space-y-3">
                  <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1">
                    <span className="font-extrabold text-[#1E2B45] block">Objetivo de la Sesión</span>
                    <p className="text-slate-600 leading-relaxed">{selectedSesion.objetivoSesion}</p>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1">
                    <span className="font-extrabold text-[#1E2B45] block">Ejercicios y Drills Realizados</span>
                    <p className="text-slate-600 leading-relaxed">{selectedSesion.ejerciciosRealizados || 'No detallado'}</p>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
                    <span className="font-extrabold text-[#1E2B45] block">Técnicas Practicadas</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {selectedSesion.tecnicasPracticadas.map((t, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/60 space-y-1">
                      <span className="font-extrabold text-amber-900 block">Dificultades Identificadas</span>
                      <p className="text-slate-700 leading-relaxed">
                        {selectedSesion.dificultadesIdentificadas || 'Ninguna dificultad relevante.'}
                      </p>
                    </div>
                    <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/60 space-y-1">
                      <span className="font-extrabold text-emerald-900 block">Resultados Observados</span>
                      <p className="text-slate-700 leading-relaxed">
                        {selectedSesion.resultadosObservados || 'Progreso conforme a la planificación.'}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                    <span className="font-extrabold text-[#1E2B45] block">Recomendaciones para la Próxima Sesión</span>
                    <p className="text-slate-600 leading-relaxed">
                      {selectedSesion.recomendacionesProxima || 'Continuar con la secuencia técnica planificada.'}
                    </p>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(selectedSesion)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold transition cursor-pointer"
                  >
                    Editar Contenido
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSesion(null)}
                    className="px-5 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white font-extrabold transition cursor-pointer"
                  >
                    Cerrar Ficha
                  </button>
                </div>
              </div>
            )}

            {/* Edit / Create Form Mode */}
            {(isEditing || showAddModal) && (
              <form onSubmit={handleSaveSession} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Alumno *</label>
                    <select
                      value={formAlumnoId}
                      onChange={(e) => setFormAlumnoId(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                    >
                      {alumnos.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Fecha *</label>
                    <input
                      type="date"
                      required
                      value={formFecha}
                      onChange={(e) => setFormFecha(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                    >
                    </input>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Hora *</label>
                    <input
                      type="time"
                      required
                      value={formHora}
                      onChange={(e) => setFormHora(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Tipo de Clase</label>
                    <select
                      value={formTipoClase}
                      onChange={(e) => setFormTipoClase(e.target.value as any)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                    >
                      <option>Individual</option>
                      <option>Pareja</option>
                      <option>Grupal</option>
                      <option>Competición</option>
                      <option>Junior</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Cancha & Sede</label>
                    <input
                      type="text"
                      value={formCancha}
                      onChange={(e) => setFormCancha(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Duración (minutos)</label>
                    <select
                      value={formDuracionMin}
                      onChange={(e) => setFormDuracionMin(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                    >
                      <option value={60}>60 min</option>
                      <option value={90}>90 min</option>
                      <option value={120}>120 min</option>
                    </select>
                  </div>
                </div>

                {/* Realization, Attendance and Payment Status Separated */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Estado de Realización</label>
                    <select
                      value={formRealizacion}
                      onChange={(e) => setFormRealizacion(e.target.value as any)}
                      className="w-full rounded-xl border border-slate-300 p-2 bg-white font-extrabold outline-none"
                    >
                      <option>Realizada</option>
                      <option>Programada</option>
                      <option>Cancelada</option>
                      <option>Reprogramada</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Estado de Asistencia</label>
                    <select
                      value={formAsistencia}
                      onChange={(e) => setFormAsistencia(e.target.value as any)}
                      className="w-full rounded-xl border border-slate-300 p-2 bg-white font-bold outline-none"
                    >
                      <option>Asistió</option>
                      <option>Ausente justificado</option>
                      <option>Ausente sin aviso</option>
                      <option>Pendiente</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Estado de Pago Directo</label>
                    <select
                      value={formPago}
                      onChange={(e) => setFormPago(e.target.value as any)}
                      className="w-full rounded-xl border border-slate-300 p-2 bg-white font-bold outline-none"
                    >
                      <option>Verificado</option>
                      <option>Pendiente</option>
                      <option>En recepción</option>
                      <option>Exonerado</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Objetivo Pedagógico de la Sesión *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Consistencia en revés con slice y aproximación a la red"
                    value={formObjetivo}
                    onChange={(e) => setFormObjetivo(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Ejercicios y Drills Realizados</label>
                  <textarea
                    rows={2}
                    placeholder="Detalla los ejercicios en pista..."
                    value={formEjercicios}
                    onChange={(e) => setFormEjercicios(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Dificultades Identificadas</label>
                    <input
                      type="text"
                      placeholder="Ej. Falta de flexión de rodillas"
                      value={formDificultades}
                      onChange={(e) => setFormDificultades(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Resultados Observados</label>
                    <input
                      type="text"
                      placeholder="Ej. Mejoró profundidad en un 30%"
                      value={formResultados}
                      onChange={(e) => setFormResultados(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Recomendación para la Próxima Sesión</label>
                  <input
                    type="text"
                    placeholder="Ej. Trabajar saque con kick y primer golpe cruzado"
                    value={formRecomendaciones}
                    onChange={(e) => setFormRecomendaciones(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setShowAddModal(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white font-extrabold shadow-sm transition cursor-pointer"
                  >
                    Guardar Sesión
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
