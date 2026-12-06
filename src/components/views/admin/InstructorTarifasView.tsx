import React, { useState } from 'react';
import {
  Award,
  Plus,
  Edit2,
  Copy,
  Trash2,
  CheckCircle2,
  Eye,
  Clock,
  Users,
  DollarSign,
  Building2,
  ShieldCheck,
  Check,
  X,
  Search,
  Filter,
  Sparkles,
  ChevronRight,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useInstructorState,
  ServicioTarifa,
} from '../../../services/instructorState';

interface InstructorTarifasViewProps {
  instructorId: string;
}

export const InstructorTarifasView: React.FC<InstructorTarifasViewProps> = ({ instructorId }) => {
  const { state, showToast } = useApp();
  const {
    servicios,
    addServicio,
    updateServicio,
    duplicateServicio,
    toggleServicioStatus,
    deleteServicio,
  } = useInstructorState(instructorId);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalidad, setFilterModalidad] = useState<string>('Todas');
  const [filterEstado, setFilterEstado] = useState<'Todos' | 'Activos' | 'Inactivos'>('Todos');

  // Modals
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [previewService, setPreviewService] = useState<ServicioTarifa | null>(null);

  // Form State
  const [formNombre, setFormNombre] = useState('');
  const [formDescripcion, setFormDescripcion] = useState('');
  const [formPrecio, setFormPrecio] = useState(35);
  const [formDuracionMin, setFormDuracionMin] = useState<60 | 90 | 120>(60);
  const [formModalidad, setFormModalidad] = useState<ServicioTarifa['modalidad']>('Individual');
  const [formCupoMin, setFormCupoMin] = useState(1);
  const [formCupoMax, setFormCupoMax] = useState(1);
  const [formTipoCobro, setFormTipoCobro] = useState<'Por persona' | 'Por sesión completa'>('Por sesión completa');
  const [formNivel, setFormNivel] = useState<ServicioTarifa['nivel']>('Todos los niveles');
  const [formEdad, setFormEdad] = useState('Todas las edades');
  const [formSedes, setFormSedes] = useState<string[]>(['sede_tcp']);
  const [formIncluyeCancha, setFormIncluyeCancha] = useState(false);
  const [formCancelacion, setFormCancelacion] = useState('Cancelación sin penalización con al menos 12 horas de anticipación.');

  const openCreateModal = () => {
    setEditingServiceId(null);
    setFormNombre('');
    setFormDescripcion('');
    setFormPrecio(35);
    setFormDuracionMin(60);
    setFormModalidad('Individual');
    setFormCupoMin(1);
    setFormCupoMax(1);
    setFormTipoCobro('Por sesión completa');
    setFormNivel('Todos los niveles');
    setFormEdad('Todas las edades');
    setFormSedes(['sede_tcp']);
    setFormIncluyeCancha(false);
    setFormCancelacion('Cancelación sin penalización con al menos 12 horas de anticipación.');
    setShowServiceModal(true);
  };

  const openEditModal = (srv: ServicioTarifa) => {
    setEditingServiceId(srv.id);
    setFormNombre(srv.nombre);
    setFormDescripcion(srv.descripcion);
    setFormPrecio(srv.precio);
    setFormDuracionMin(srv.duracionMin);
    setFormModalidad(srv.modalidad);
    setFormCupoMin(srv.cupoMin);
    setFormCupoMax(srv.cupoMax);
    setFormTipoCobro(srv.tipoCobro);
    setFormNivel(srv.nivel);
    setFormEdad(srv.edadRecomendada);
    setFormSedes(srv.sedesDisponibles);
    setFormIncluyeCancha(srv.incluyeCancha);
    setFormCancelacion(srv.condicionesCancelacion);
    setShowServiceModal(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNombre.trim()) {
      showToast('Por favor introduce un nombre para el servicio', 'error');
      return;
    }
    if (formPrecio <= 0) {
      showToast('El precio debe ser mayor a 0', 'error');
      return;
    }

    if (editingServiceId) {
      updateServicio(editingServiceId, {
        nombre: formNombre.trim(),
        descripcion: formDescripcion.trim(),
        precio: Number(formPrecio),
        duracionMin: formDuracionMin,
        modalidad: formModalidad,
        cupoMin: Number(formCupoMin),
        cupoMax: Number(formCupoMax),
        tipoCobro: formTipoCobro,
        nivel: formNivel,
        edadRecomendada: formEdad.trim(),
        sedesDisponibles: formSedes,
        incluyeCancha: formIncluyeCancha,
        condicionesCancelacion: formCancelacion.trim(),
      });
      showToast(`Servicio "${formNombre}" actualizado`, 'success');
    } else {
      addServicio({
        nombre: formNombre.trim(),
        descripcion: formDescripcion.trim(),
        precio: Number(formPrecio),
        duracionMin: formDuracionMin,
        modalidad: formModalidad,
        cupoMin: Number(formCupoMin),
        cupoMax: Number(formCupoMax),
        tipoCobro: formTipoCobro,
        nivel: formNivel,
        edadRecomendada: formEdad.trim(),
        sedesDisponibles: formSedes,
        incluyeCancha: formIncluyeCancha,
        condicionesCancelacion: formCancelacion.trim(),
        activo: true,
      });
      showToast(`Nuevo servicio "${formNombre}" creado en el catálogo`, 'success');
    }

    setShowServiceModal(false);
  };

  const handleToggleSede = (sedeId: string) => {
    setFormSedes((prev) =>
      prev.includes(sedeId) ? prev.filter((id) => id !== sedeId) : [...prev, sedeId]
    );
  };

  // Filtered services
  const filteredServices = servicios.filter((s) => {
    const matchesSearch =
      s.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.descripcion.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesModalidad = filterModalidad === 'Todas' || s.modalidad === filterModalidad;
    const matchesEstado =
      filterEstado === 'Todos' ||
      (filterEstado === 'Activos' && s.activo) ||
      (filterEstado === 'Inactivos' && !s.activo);
    return matchesSearch && matchesModalidad && matchesEstado;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider">
              CATÁLOGO PROFESIONAL DE SERVICIOS
            </span>
            <span className="text-xs text-slate-400 font-medium">Tarifas Propias Configurables</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5">
            Mis Tarifas y Servicios de Enseñanza
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Crea y administra tus ofertas profesionales, modalidades de entrenamiento, precios por sesión o por persona y condiciones de cancelación.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer self-start md:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Servicio</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre o técnica..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#273758] outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar">
          <select
            value={filterModalidad}
            onChange={(e) => setFilterModalidad(e.target.value)}
            className="text-xs font-bold rounded-xl border border-slate-200 px-3 py-2 bg-slate-50"
          >
            <option value="Todas">Todas las modalidades</option>
            <option value="Individual">Individual</option>
            <option value="Pareja">Pareja</option>
            <option value="Grupal">Grupal</option>
            <option value="Competición">Competición</option>
            <option value="Junior">Junior</option>
          </select>

          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value as any)}
            className="text-xs font-bold rounded-xl border border-slate-200 px-3 py-2 bg-slate-50"
          >
            <option value="Todos">Todos los estados</option>
            <option value="Activos">Solo Activos</option>
            <option value="Inactivos">Solo Inactivos</option>
          </select>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredServices.map((servicio) => (
          <div
            key={servicio.id}
            className={`rounded-3xl border transition-all p-6 flex flex-col justify-between shadow-xs bg-white ${
              servicio.activo ? 'border-slate-200/90' : 'border-slate-200/60 opacity-60 bg-slate-50/50'
            }`}
          >
            <div>
              {/* Header Badges */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-[#273758] text-white text-[10px] font-extrabold uppercase">
                  {servicio.modalidad} · {servicio.duracionMin} min
                </span>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      servicio.activo ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {servicio.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>

              {/* Service Title & Pricing */}
              <h3 className="text-base font-extrabold text-[#1E2B45] leading-snug">{servicio.nombre}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                {servicio.descripcion}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums">
                    B/. {servicio.precio.toFixed(2)}
                  </span>
                  <span className="text-[11px] text-slate-400 ml-1 font-medium">
                    / {servicio.tipoCobro === 'Por persona' ? 'alumno' : 'sesión'}
                  </span>
                </div>
                {servicio.incluyeCancha ? (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                    Cancha incluida
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-slate-400">
                    + Alquiler de cancha
                  </span>
                )}
              </div>

              {/* Features summary */}
              <div className="mt-3 space-y-1.5 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    Cupos: <strong>{servicio.cupoMin} a {servicio.cupoMax} alumnos</strong> · Nivel: <strong>{servicio.nivel}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">
                    Sedes: {servicio.sedesDisponibles.length} sedes autorizadas
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => setPreviewService(servicio)}
                className="px-2.5 py-1.5 rounded-xl text-slate-600 hover:text-[#273758] hover:bg-slate-100 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                title="Vista previa del jugador"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Vista Previa</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => duplicateServicio(servicio.id)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  title="Duplicar servicio"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(servicio)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-[#273758] hover:bg-slate-100 transition cursor-pointer"
                  title="Editar servicio"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleServicioStatus(servicio.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                    servicio.activo
                      ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                  }`}
                >
                  {servicio.activo ? 'Desactivar' : 'Activar'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Create or Edit Service */}
      {showServiceModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  {editingServiceId ? 'Editar Servicio Profesional' : 'Nuevo Servicio de Enseñanza'}
                </h3>
                <p className="text-xs text-slate-400">Configura la tarifa y las condiciones pedagógicas</p>
              </div>
              <button
                type="button"
                onClick={() => setShowServiceModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Nombre del Servicio *</label>
                <input
                  type="text"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  placeholder="Ej. Clínica de Saque & Volea, Clase Individual..."
                  required
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Descripción para el Jugador</label>
                <textarea
                  rows={2}
                  value={formDescripcion}
                  onChange={(e) => setFormDescripcion(e.target.value)}
                  placeholder="Explica los objetivos, metodología y qué incluye esta clase..."
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Precio (B/.) *</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formPrecio}
                    onChange={(e) => setFormPrecio(Number(e.target.value))}
                    required
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Tipo de Cobro</label>
                  <select
                    value={formTipoCobro}
                    onChange={(e) => setFormTipoCobro(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium"
                  >
                    <option value="Por sesión completa">Por sesión completa</option>
                    <option value="Por persona">Por persona / cupo</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Duración</label>
                  <select
                    value={formDuracionMin}
                    onChange={(e) => setFormDuracionMin(Number(e.target.value) as any)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium"
                  >
                    <option value={60}>60 minutos (1 hora)</option>
                    <option value={90}>90 minutos (1.5 h)</option>
                    <option value={120}>120 minutos (2 h)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Modalidad</label>
                  <select
                    value={formModalidad}
                    onChange={(e) => setFormModalidad(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium"
                  >
                    <option value="Individual">Individual</option>
                    <option value="Pareja">Pareja / Dúo</option>
                    <option value="Grupal">Grupal</option>
                    <option value="Competición">Competición</option>
                    <option value="Junior">Junior</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Cupo Mín / Máx</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={formCupoMin}
                      onChange={(e) => setFormCupoMin(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 p-2 text-xs font-bold text-center"
                    />
                    <span className="text-slate-400 text-xs">a</span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={formCupoMax}
                      onChange={(e) => setFormCupoMax(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 p-2 text-xs font-bold text-center"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Nivel Recomendado</label>
                  <select
                    value={formNivel}
                    onChange={(e) => setFormNivel(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium"
                  >
                    <option value="Todos los niveles">Todos los niveles</option>
                    <option value="Iniciación">Iniciación</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Avanzado">Avanzado</option>
                    <option value="Competición">Competición</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Instalaciones Deportivas Autorizadas</label>
                <div className="grid grid-cols-2 gap-2">
                  {state.sedes.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={formSedes.includes(s.id)}
                        onChange={() => handleToggleSede(s.id)}
                        className="accent-[#273758]"
                      />
                      <span className="truncate">{s.nombre}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <input
                  type="checkbox"
                  id="incCancha"
                  checked={formIncluyeCancha}
                  onChange={(e) => setFormIncluyeCancha(e.target.checked)}
                  className="accent-[#273758] w-4 h-4"
                />
                <label htmlFor="incCancha" className="text-xs font-bold text-[#1E2B45] cursor-pointer">
                  El precio incluye el costo del alquiler de la cancha
                </label>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Condiciones de Cancelación</label>
                <input
                  type="text"
                  value={formCancelacion}
                  onChange={(e) => setFormCancelacion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition cursor-pointer shadow-xs"
                >
                  {editingServiceId ? 'Guardar Cambios' : 'Crear Servicio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Player Booking Card Preview */}
      {previewService && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold text-[#5E8210] uppercase tracking-wider block">
                  VISTA PREVIA PARA EL JUGADOR
                </span>
                <h3 className="text-base font-extrabold text-[#1E2B45]">Ficha de Reserva en la App</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewService(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Player Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#182642] to-[#121C30] text-white shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#121C30] text-[10px] font-extrabold uppercase">
                  {previewService.modalidad}
                </span>
                <span className="text-xs text-slate-300 font-bold">{previewService.duracionMin} minutos</span>
              </div>

              <div>
                <h4 className="text-lg font-extrabold text-white">{previewService.nombre}</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {previewService.descripcion}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-extrabold text-[#ACD638] tabular-nums">
                    B/. {previewService.precio.toFixed(2)}
                  </span>
                  <span className="text-xs text-slate-300 ml-1">
                    {previewService.tipoCobro === 'Por persona' ? '/ jugador' : '/ sesión'}
                  </span>
                </div>
                <span className="text-[10px] text-slate-300">
                  {previewService.incluyeCancha ? '✓ Cancha incluida' : 'Cancha aparte'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  showToast('Simulación de reserva por alumno completada', 'success');
                  setPreviewService(null);
                }}
                className="w-full py-3 rounded-xl bg-[#ACD638] hover:bg-[#bce44a] text-[#121C30] text-xs font-extrabold transition shadow-md cursor-pointer text-center"
              >
                Reservar con este Instructor
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 space-y-1">
              <p>• Cupo permitido: <strong>{previewService.cupoMin} a {previewService.cupoMax} personas</strong></p>
              <p>• Cancelación: {previewService.condicionesCancelacion}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
