import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Plus,
  LayoutGrid,
  List,
  Phone,
  Mail,
  Calendar,
  Clock,
  Award,
  ChevronRight,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Building2,
  X,
  Target,
  FileText,
  UserCheck,
  Send,
  Sparkles,
  Shield,
  Activity,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useInstructorAlumnosState,
  AlumnoCRM,
} from '../../../services/instructorAlumnosState';

interface InstructorAlumnosViewProps {
  instructorId: string;
}

export const InstructorAlumnosView: React.FC<InstructorAlumnosViewProps> = ({ instructorId }) => {
  const { state, showToast } = useApp();
  const {
    alumnos,
    addAlumno,
    updateAlumno,
    sesiones,
    evaluaciones,
    objetivos,
    notas,
  } = useInstructorAlumnosState(instructorId);

  // View mode
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Filters and search
  const [searchQuery, setSearchQuery] = useState('');
  const [filterNivel, setFilterNivel] = useState<string>('Todos');
  const [filterEstado, setFilterEstado] = useState<string>('Todos');
  const [filterInstalacion, setFilterInstalacion] = useState<string>('Todas');
  const [filterFrecuencia, setFilterFrecuencia] = useState<string>('Todas');

  // Selected student for dossier modal
  const [selectedStudent, setSelectedStudent] = useState<AlumnoCRM | null>(null);

  // New Student Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newNombre, setNewNombre] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newTelefono, setNewTelefono] = useState('+507 ');
  const [newNivel, setNewNivel] = useState<AlumnoCRM['nivelActual']>('Intermedio');
  const [newCategoria, setNewCategoria] = useState('Adultos Masc. Cat C');
  const [newFrecuencia, setNewFrecuencia] = useState<AlumnoCRM['frecuenciaEntrenamiento']>('2x por semana');
  const [newInstalacion, setNewInstalacion] = useState('Sede Principal Tenis Club Panamá');
  const [newObjetivo, setNewObjetivo] = useState('Mejora técnica de fondo y consistencia');

  // WhatsApp Demo modal state
  const [whatsAppModalStudent, setWhatsAppModalStudent] = useState<AlumnoCRM | null>(null);

  // Computed KPIs
  const kpis = useMemo(() => {
    const total = alumnos.length;
    const activos = alumnos.filter((a) => a.estado === 'Activo').length;
    const inactivos = alumnos.filter((a) => a.estado === 'Inactivo').length;
    const nuevos = alumnos.filter((a) => a.tipo === 'Nuevo').length;
    const recurrentes = alumnos.filter((a) => a.tipo === 'Recurrente').length;
    return { total, activos, inactivos, nuevos, recurrentes };
  }, [alumnos]);

  // Filtered Alumnos list
  const filteredAlumnos = useMemo(() => {
    return alumnos.filter((alumno) => {
      const matchSearch =
        alumno.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alumno.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alumno.telefono.includes(searchQuery);

      const matchNivel = filterNivel === 'Todos' || alumno.nivelActual === filterNivel;
      const matchEstado = filterEstado === 'Todos' || alumno.estado === filterEstado;
      const matchInstalacion =
        filterInstalacion === 'Todas' || alumno.instalacionHabitual === filterInstalacion;
      const matchFrecuencia =
        filterFrecuencia === 'Todas' || alumno.frecuenciaEntrenamiento === filterFrecuencia;

      return matchSearch && matchNivel && matchEstado && matchInstalacion && matchFrecuencia;
    });
  }, [alumnos, searchQuery, filterNivel, filterEstado, filterInstalacion, filterFrecuencia]);

  // Handle register student
  const handleRegisterStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNombre.trim()) {
      showToast('Por favor ingresa el nombre del alumno', 'error');
      return;
    }

    // Check duplicate
    const exists = alumnos.some(
      (a) => a.nombre.toLowerCase() === newNombre.trim().toLowerCase()
    );
    if (exists) {
      showToast('Ya existe un alumno registrado con ese nombre', 'error');
      return;
    }

    addAlumno({
      nombre: newNombre.trim(),
      email: newEmail.trim() || `${newNombre.toLowerCase().replace(/\s+/g, '.')}@email.com`,
      telefono: newTelefono.trim() || '+507 6000-0000',
      fotoSeed: newNombre.trim().toLowerCase().slice(0, 5),
      nivelInicial: newNivel,
      nivelActual: newNivel,
      categoria: newCategoria,
      fechaIncorporacion: new Date().toISOString().slice(0, 10),
      clasesRealizadas: 0,
      fechaUltimaClase: 'Sin registro previo',
      proximaClase: 'Por programar',
      frecuenciaEntrenamiento: newFrecuencia,
      instalacionHabitual: newInstalacion,
      estado: 'Activo',
      tipo: 'Nuevo',
      asistenciaPct: 100,
      objetivosPrincipales: [newObjetivo.trim() || 'Desarrollo integral de fundamentos'],
      observacionesGenerales: 'Alumno incorporado en modo demostrativo para seguimiento profesional.',
    });

    setShowAddModal(false);
    setNewNombre('');
    setNewEmail('');
    setNewTelefono('+507 ');
    showToast(`Alumno ${newNombre} incorporado exitosamente al CRM`, 'success');
  };

  // Student dossier derived information
  const studentSesiones = useMemo(() => {
    if (!selectedStudent) return [];
    return sesiones.filter((s) => s.alumnoId === selectedStudent.id);
  }, [selectedStudent, sesiones]);

  const studentEvaluaciones = useMemo(() => {
    if (!selectedStudent) return [];
    return evaluaciones.filter((e) => e.alumnoId === selectedStudent.id);
  }, [selectedStudent, evaluaciones]);

  const studentObjetivos = useMemo(() => {
    if (!selectedStudent) return [];
    return objetivos.filter((o) => o.alumnoId === selectedStudent.id);
  }, [selectedStudent, objetivos]);

  const studentNotas = useMemo(() => {
    if (!selectedStudent) return [];
    return notas.filter((n) => n.alumnoId === selectedStudent.id);
  }, [selectedStudent, notas]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#273758] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
              CRM DEPORTIVO DEL INSTRUCTOR
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
              ID: {instructorId}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
              Expedientes y Seguimiento Exclusivo
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5 flex items-center gap-2">
            <Users className="w-7 h-7 text-[#5E8210]" />
            Mis Alumnos
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Gestión integral de jugadores asignados, expedientes autorizados, historial y comunicación directa.
          </p>
        </div>

        {/* Action Button & View Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-lg transition cursor-pointer ${
                viewMode === 'cards' ? 'bg-white text-[#273758] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Vista en tarjetas"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-[#273758] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Vista en tabla"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ACD638]" />
            <span>Registrar Nuevo Alumno</span>
          </button>
        </div>
      </div>

      {/* 5 KPIs Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Alumnos</span>
          <span className="text-2xl font-extrabold text-[#1E2B45] block tabular-nums">{kpis.total}</span>
          <span className="text-[11px] text-slate-500 block">En cartera del coach</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Alumnos Activos</span>
          <span className="text-2xl font-extrabold text-emerald-700 block tabular-nums">{kpis.activos}</span>
          <span className="text-[11px] text-emerald-600 font-bold block">
            {kpis.total > 0 ? Math.round((kpis.activos / kpis.total) * 100) : 0}% en entrenamiento
          </span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Alumnos Nuevos</span>
          <span className="text-2xl font-extrabold text-[#5E8210] block tabular-nums">{kpis.nuevos}</span>
          <span className="text-[11px] text-slate-500 block">Primer ciclo formativo</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Alumnos Recurrentes</span>
          <span className="text-2xl font-extrabold text-[#273758] block tabular-nums">{kpis.recurrentes}</span>
          <span className="text-[11px] text-slate-500 block">Fidelidad comprobada</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Alumnos Inactivos</span>
          <span className="text-2xl font-extrabold text-slate-500 block tabular-nums">{kpis.inactivos}</span>
          <span className="text-[11px] text-amber-600 font-bold block">En pausa / reactivables</span>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="relative lg:col-span-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, email o teléfono..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-[#273758] outline-none"
            />
          </div>

          {/* Nivel Filter */}
          <div>
            <select
              value={filterNivel}
              onChange={(e) => setFilterNivel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="Todos">Nivel deportivo: Todos</option>
              <option value="Iniciación">Iniciación</option>
              <option value="Principiante">Principiante</option>
              <option value="Intermedio">Intermedio</option>
              <option value="Avanzado">Avanzado</option>
              <option value="Competición">Competición</option>
            </select>
          </div>

          {/* Estado Filter */}
          <div>
            <select
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="Todos">Estado: Todos</option>
              <option value="Activo">Solo Activos</option>
              <option value="Inactivo">Solo Inactivos</option>
              <option value="Pausado">Solo Pausados</option>
            </select>
          </div>

          {/* Frecuencia Filter */}
          <div>
            <select
              value={filterFrecuencia}
              onChange={(e) => setFilterFrecuencia(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="Todas">Frecuencia: Todas</option>
              <option value="1x por semana">1x por semana</option>
              <option value="2x por semana">2x por semana</option>
              <option value="3x por semana">3x por semana</option>
              <option value="Intensivo (4x+)">Intensivo (4x+)</option>
              <option value="Ocasional">Ocasional</option>
            </select>
          </div>

          {/* Instalación Filter */}
          <div>
            <select
              value={filterInstalacion}
              onChange={(e) => setFilterInstalacion(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="Todas">Instalación: Todas</option>
              <option value="Sede Principal Tenis Club Panamá">Sede Principal Tenis Club</option>
              <option value="Sede Club Balboa">Sede Club Balboa</option>
            </select>
          </div>
        </div>

        {/* Active Filters tags */}
        {(searchQuery || filterNivel !== 'Todos' || filterEstado !== 'Todos' || filterFrecuencia !== 'Todas' || filterInstalacion !== 'Todas') && (
          <div className="flex items-center gap-2 pt-1 border-t border-slate-100 flex-wrap text-xs text-slate-500">
            <span className="font-bold">Filtros aplicados:</span>
            {searchQuery && <span className="bg-slate-100 px-2.5 py-0.5 rounded-lg font-medium">Búsqueda: "{searchQuery}"</span>}
            {filterNivel !== 'Todos' && <span className="bg-slate-100 px-2.5 py-0.5 rounded-lg font-medium">Nivel: {filterNivel}</span>}
            {filterEstado !== 'Todos' && <span className="bg-slate-100 px-2.5 py-0.5 rounded-lg font-medium">Estado: {filterEstado}</span>}
            {filterFrecuencia !== 'Todas' && <span className="bg-slate-100 px-2.5 py-0.5 rounded-lg font-medium">Frecuencia: {filterFrecuencia}</span>}
            {filterInstalacion !== 'Todas' && <span className="bg-slate-100 px-2.5 py-0.5 rounded-lg font-medium">Sede: {filterInstalacion}</span>}
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterNivel('Todos');
                setFilterEstado('Todos');
                setFilterFrecuencia('Todas');
                setFilterInstalacion('Todas');
              }}
              className="text-rose-600 font-extrabold hover:underline ml-1 cursor-pointer"
            >
              Restablecer filtros
            </button>
          </div>
        )}
      </div>

      {/* VIEW: CARDS MODE */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAlumnos.map((alumno) => (
            <div
              key={alumno.id}
              className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:border-[#273758]/50 hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div>
                {/* Card Top Lockup */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#273758] text-[#ACD638] font-extrabold text-lg flex items-center justify-center shrink-0 shadow-xs">
                      {alumno.nombre.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1E2B45] leading-tight hover:text-[#273758] transition">
                        {alumno.nombre}
                      </h3>
                      <span className="text-xs text-slate-500 block mt-0.5">{alumno.categoria}</span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                      alumno.estado === 'Activo'
                        ? 'bg-emerald-100 text-emerald-800'
                        : alumno.estado === 'Pausado'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {alumno.estado}
                  </span>
                </div>

                {/* Level and Frequency Badges */}
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center gap-1">
                    <Award className="w-3 h-3 text-[#5E8210]" />
                    {alumno.nivelActual}
                  </span>
                  <span className="px-2.5 py-1 rounded-xl bg-blue-50 text-blue-800 text-[10px] font-bold">
                    {alumno.frecuenciaEntrenamiento}
                  </span>
                  <span className="px-2 py-1 rounded-xl bg-slate-50 text-slate-500 text-[10px] font-medium">
                    {alumno.tipo}
                  </span>
                </div>

                {/* Training Stats Grid */}
                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Clases Realizadas</span>
                    <span className="text-sm font-extrabold text-[#1E2B45] block mt-0.5">
                      {alumno.clasesRealizadas} <span className="text-[10px] font-normal text-slate-500">sesiones</span>
                    </span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Asistencia</span>
                    <span className="text-sm font-extrabold text-emerald-700 block mt-0.5">
                      {alumno.asistenciaPct}%
                    </span>
                  </div>
                </div>

                {/* Last Class & Next Class info */}
                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[11px]">Última clase:</span>
                    <span className="font-semibold text-slate-700">{alumno.fechaUltimaClase}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[11px]">Próxima sesión:</span>
                    <span className="font-extrabold text-[#5E8210]">{alumno.proximaClase}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setWhatsAppModalStudent(alumno)}
                  className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                  title="Contactar vía WhatsApp directo"
                >
                  <Send className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedStudent(alumno)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-xs transition cursor-pointer"
                >
                  <span>Abrir Expediente</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW: TABLE MODE */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Alumno</th>
                  <th className="px-4 py-3.5">Nivel Deportivo</th>
                  <th className="px-4 py-3.5">Clases Hechas</th>
                  <th className="px-4 py-3.5">Última Clase</th>
                  <th className="px-4 py-3.5">Próxima Clase</th>
                  <th className="px-4 py-3.5">Frecuencia</th>
                  <th className="px-4 py-3.5">Estado</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAlumnos.map((alumno) => (
                  <tr key={alumno.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#273758] text-[#ACD638] font-extrabold text-sm flex items-center justify-center shrink-0">
                          {alumno.nombre.charAt(0)}
                        </div>
                        <div>
                          <span className="font-extrabold text-[#1E2B45] block">{alumno.nombre}</span>
                          <span className="text-[11px] text-slate-500">{alumno.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-extrabold text-[#1E2B45] block">{alumno.nivelActual}</span>
                      <span className="text-[10px] text-slate-400">Inicial: {alumno.nivelInicial}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-extrabold text-[#1E2B45]">{alumno.clasesRealizadas}</span>
                      <span className="text-[11px] text-emerald-600 block">{alumno.asistenciaPct}% asist.</span>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{alumno.fechaUltimaClase}</td>
                    <td className="px-4 py-4 font-extrabold text-[#5E8210]">{alumno.proximaClase}</td>
                    <td className="px-4 py-4 text-slate-600">{alumno.frecuenciaEntrenamiento}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          alumno.estado === 'Activo'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {alumno.estado}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setWhatsAppModalStudent(alumno)}
                          className="p-1.5 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition cursor-pointer"
                          title="WhatsApp directo"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(alumno)}
                          className="px-3 py-1.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white font-extrabold text-xs transition cursor-pointer"
                        >
                          Expediente
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STUDENT EXPEDIENTE INDIVIDUAL MODAL */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#273758] text-[#ACD638] font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
                  {selectedStudent.nombre.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-xl font-extrabold text-[#1E2B45]">{selectedStudent.nombre}</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                      {selectedStudent.estado}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[10px] font-bold">
                      {selectedStudent.tipo}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedStudent.categoria} · Incorporado: {selectedStudent.fechaIncorporacion} · Sede:{' '}
                    {selectedStudent.instalacionHabitual}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    const newEstado = selectedStudent.estado === 'Activo' ? 'Inactivo' : 'Activo';
                    updateAlumno(selectedStudent.id, { estado: newEstado });
                    setSelectedStudent((prev) => (prev ? { ...prev, estado: newEstado } : null));
                    showToast(`Estado de ${selectedStudent.nombre} actualizado a ${newEstado}`, 'info');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  {selectedStudent.estado === 'Activo' ? 'Pausar / Inactivar' : 'Activar Alumno'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Dossier Grid Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Nivel Inicial vs Actual</span>
                <span className="font-extrabold text-[#1E2B45] text-sm block mt-1">
                  {selectedStudent.nivelInicial} → <span className="text-[#5E8210]">{selectedStudent.nivelActual}</span>
                </span>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Clases Realizadas</span>
                <span className="font-extrabold text-[#1E2B45] text-sm block mt-1">
                  {selectedStudent.clasesRealizadas} sesiones
                </span>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Tasa de Asistencia</span>
                <span className="font-extrabold text-emerald-700 text-sm block mt-1">
                  {selectedStudent.asistenciaPct}% puntual
                </span>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Próxima Clase</span>
                <span className="font-extrabold text-[#273758] text-sm block mt-1">
                  {selectedStudent.proximaClase}
                </span>
              </div>
            </div>

            {/* Contact Details & Direct WhatsApp */}
            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <span className="font-extrabold text-[#1E2B45] block">Información de Contacto Autorizada</span>
                <span className="text-slate-600 block">
                  Email: <strong>{selectedStudent.email}</strong> · Teléfono: <strong>{selectedStudent.telefono}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setWhatsAppModalStudent(selectedStudent)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-xs transition cursor-pointer self-start sm:self-auto"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Mensaje WhatsApp Directo</span>
              </button>
            </div>

            {/* Objetivos Deportivos del Alumno */}
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase text-slate-400 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[#5E8210]" />
                Objetivos Deportivos Registrados
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {studentObjetivos.length > 0 ? (
                  studentObjetivos.map((obj) => (
                    <div key={obj.id} className="p-3.5 rounded-2xl border border-slate-200 bg-white space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[#1E2B45]">{obj.nombre}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            obj.estado === 'Alcanzado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {obj.estado} ({obj.progresoPorcentaje}%)
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">{obj.descripcion}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500">
                    No hay objetivos específicos cargados para este alumno.
                  </div>
                )}
              </div>
            </div>

            {/* Historial de Clases Recientes */}
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#273758]" />
                Historial de Sesiones en Cancha
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {studentSesiones.length > 0 ? (
                  studentSesiones.map((ses) => (
                    <div
                      key={ses.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[#1E2B45]">
                            {ses.fecha} ({ses.hora})
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-bold">
                            {ses.tipoClase}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 block mt-0.5">{ses.objetivoSesion}</span>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                        {ses.estadoRealizacion}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500">
                    Sin sesiones registradas previamente.
                  </div>
                )}
              </div>
            </div>

            {/* Notas y Observaciones de Evolución */}
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase text-slate-400 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#5E8210]" />
                Notas de Progreso y Bitácora Deportiva
              </h3>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {studentNotas.map((nota) => (
                  <div key={nota.id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#1E2B45]">{nota.titulo}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          nota.visibilidad === 'Compartida'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {nota.visibilidad}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed text-[11px]">{nota.observacion}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="px-5 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
              >
                Cerrar Expediente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW STUDENT REGISTRATION MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#273758] text-[#ACD638] flex items-center justify-center font-bold">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#1E2B45]">Registrar Alumno en CRM</h3>
                  <p className="text-xs text-slate-400">Modo Demostración - Tenis Club Panamá</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterStudent} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre completo del alumno *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Roberto Alvarado"
                  value={newNombre}
                  onChange={(e) => setNewNombre(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#273758] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Correo electrónico</label>
                  <input
                    type="email"
                    placeholder="roberto.a@email.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-slate-50 focus:bg-white outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Teléfono móvil</label>
                  <input
                    type="text"
                    placeholder="+507 6200-9911"
                    value={newTelefono}
                    onChange={(e) => setNewTelefono(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-slate-50 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nivel deportivo inicial</label>
                  <select
                    value={newNivel}
                    onChange={(e) => setNewNivel(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  >
                    <option>Iniciación</option>
                    <option>Principiante</option>
                    <option>Intermedio</option>
                    <option>Avanzado</option>
                    <option>Competición</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Frecuencia prevista</label>
                  <select
                    value={newFrecuencia}
                    onChange={(e) => setNewFrecuencia(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  >
                    <option>1x por semana</option>
                    <option>2x por semana</option>
                    <option>3x por semana</option>
                    <option>Intensivo (4x+)</option>
                    <option>Ocasional</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Instalación habitual</label>
                <select
                  value={newInstalacion}
                  onChange={(e) => setNewInstalacion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                >
                  <option>Sede Principal Tenis Club Panamá</option>
                  <option>Sede Club Balboa</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Objetivo deportivo inicial</label>
                <input
                  type="text"
                  placeholder="Ej. Mejorar técnica de saque y peloteo cruzado"
                  value={newObjetivo}
                  onChange={(e) => setNewObjetivo(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white font-extrabold shadow-sm transition cursor-pointer"
                >
                  Guardar Alumno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WHATSAPP DIRECT DEMO MODAL */}
      {whatsAppModalStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">WhatsApp Directo (Demo)</h3>
                  <p className="text-xs text-slate-400">Contacto profesional con el alumno</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWhatsAppModalStudent(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs text-slate-700 space-y-2">
              <span className="font-extrabold text-emerald-900 block">
                Destinatario: {whatsAppModalStudent.nombre} ({whatsAppModalStudent.telefono})
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                "Hola {whatsAppModalStudent.nombre.split(' ')[0]}, te escribe tu entrenador de Tenis Club Panamá. Te
                contacto para coordinar los detalles de tu próxima sesión de entrenamiento en la sede. ¡Nos vemos en cancha!"
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setWhatsAppModalStudent(null);
                  showToast(`Mensaje preparado para ${whatsAppModalStudent.nombre} vía WhatsApp`, 'success');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
              >
                Abrir en WhatsApp Web / App
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
