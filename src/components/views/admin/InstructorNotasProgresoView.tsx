import React, { useState, useMemo } from 'react';
import {
  FileText,
  Lock,
  Globe,
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Archive,
  Trash2,
  Eye,
  X,
  Send,
  User,
  Shield,
  Tag,
  ArrowRight,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useInstructorAlumnosState,
  NotaProgreso,
  CategoriaNota,
} from '../../../services/instructorAlumnosState';

interface InstructorNotasProgresoViewProps {
  instructorId: string;
}

const CATEGORIAS_NOTAS: CategoriaNota[] = [
  'Observación técnica',
  'Progreso deportivo',
  'Dificultad identificada',
  'Objetivo de entrenamiento',
  'Recomendación',
  'Seguimiento de asistencia',
  'Preparación competitiva',
];

export const InstructorNotasProgresoView: React.FC<InstructorNotasProgresoViewProps> = ({
  instructorId,
}) => {
  const { state, showToast } = useApp();
  const {
    alumnos,
    notas,
    addNota,
    updateNota,
    toggleNotaVisibilidad,
    toggleArchiveNota,
    deleteNota,
    sesiones,
    evaluaciones,
    objetivos,
  } = useInstructorAlumnosState(instructorId);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAlumno, setFilterAlumno] = useState<string>('todos');
  const [filterCategoria, setFilterCategoria] = useState<string>('todas');
  const [filterVisibilidad, setFilterVisibilidad] = useState<'todas' | 'Privada' | 'Compartida'>('todas');
  const [showArchivadas, setShowArchivadas] = useState(false);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingNota, setEditingNota] = useState<NotaProgreso | null>(null);
  const [showStudentPreviewModal, setShowStudentPreviewModal] = useState(false);
  const [previewStudentId, setPreviewStudentId] = useState<string>(alumnos[0]?.id || '');

  // Form state
  const [formAlumnoId, setFormAlumnoId] = useState(alumnos[0]?.id || '');
  const [formTitulo, setFormTitulo] = useState('');
  const [formCategoria, setFormCategoria] = useState<CategoriaNota>('Observación técnica');
  const [formClaseId, setFormClaseId] = useState<string>('');
  const [formObservacion, setFormObservacion] = useState('');
  const [formRecomendacion, setFormRecomendacion] = useState('');
  const [formProximaAccion, setFormProximaAccion] = useState('');
  const [formVisibilidad, setFormVisibilidad] = useState<'Privada' | 'Compartida'>('Privada'); // Privada por defecto

  // Filtered Notes
  const filteredNotas = useMemo(() => {
    return notas
      .filter((n) => {
        const matchArchived = showArchivadas ? n.archivada : !n.archivada;
        const matchSearch =
          n.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.observacion.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.alumnoNombre.toLowerCase().includes(searchQuery.toLowerCase());
        const matchAlumno = filterAlumno === 'todos' || n.alumnoId === filterAlumno;
        const matchCategoria = filterCategoria === 'todas' || n.categoria === filterCategoria;
        const matchVisibilidad = filterVisibilidad === 'todas' || n.visibilidad === filterVisibilidad;

        return matchArchived && matchSearch && matchAlumno && matchCategoria && matchVisibilidad;
      })
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }, [notas, showArchivadas, searchQuery, filterAlumno, filterCategoria, filterVisibilidad]);

  // KPIs
  const kpis = useMemo(() => {
    const total = notas.filter((n) => !n.archivada).length;
    const privadas = notas.filter((n) => !n.archivada && n.visibilidad === 'Privada').length;
    const compartidas = notas.filter((n) => !n.archivada && n.visibilidad === 'Compartida').length;
    const archivadas = notas.filter((n) => n.archivada).length;
    return { total, privadas, compartidas, archivadas };
  }, [notas]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingNota(null);
    setFormAlumnoId(alumnos[0]?.id || '');
    setFormTitulo('');
    setFormCategoria('Observación técnica');
    setFormClaseId('');
    setFormObservacion('');
    setFormRecomendacion('');
    setFormProximaAccion('');
    setFormVisibilidad('Privada'); // Default is strictly private
    setShowAddModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (nota: NotaProgreso) => {
    setEditingNota(nota);
    setFormAlumnoId(nota.alumnoId);
    setFormTitulo(nota.titulo);
    setFormCategoria(nota.categoria);
    setFormClaseId(nota.claseId || '');
    setFormObservacion(nota.observacion);
    setFormRecomendacion(nota.recomendacion);
    setFormProximaAccion(nota.proximaAccion);
    setFormVisibilidad(nota.visibilidad);
    setShowAddModal(true);
  };

  // Save Note
  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const targetAlumno = alumnos.find((a) => a.id === formAlumnoId) || alumnos[0];
    if (!targetAlumno) {
      showToast('Selecciona un alumno', 'error');
      return;
    }
    if (!formTitulo.trim() || !formObservacion.trim()) {
      showToast('Completa el título y la observación', 'error');
      return;
    }

    if (editingNota) {
      updateNota(editingNota.id, {
        alumnoId: targetAlumno.id,
        alumnoNombre: targetAlumno.nombre,
        titulo: formTitulo.trim(),
        categoria: formCategoria,
        claseId: formClaseId || undefined,
        observacion: formObservacion.trim(),
        recomendacion: formRecomendacion.trim(),
        proximaAccion: formProximaAccion.trim(),
        visibilidad: formVisibilidad,
      });
      showToast('Nota de progreso actualizada', 'success');
    } else {
      addNota({
        alumnoId: targetAlumno.id,
        alumnoNombre: targetAlumno.nombre,
        fecha: new Date().toISOString().slice(0, 10),
        hora: new Date().toLocaleTimeString('es-PA', { hour: '2-digit', minute: '2-digit' }),
        instructorNombre: instructorId === 'inst_1' ? 'Carlos Méndez (Coach)' : 'María Fernández (Senior)',
        claseId: formClaseId || undefined,
        titulo: formTitulo.trim(),
        categoria: formCategoria,
        observacion: formObservacion.trim(),
        recomendacion: formRecomendacion.trim(),
        proximaAccion: formProximaAccion.trim(),
        visibilidad: formVisibilidad,
        archivada: false,
      });
      showToast(
        formVisibilidad === 'Compartida'
          ? 'Nota creada y compartida con el alumno'
          : 'Nota privada guardada confidencialmente en bitácora',
        'success'
      );
    }

    setShowAddModal(false);
  };

  // Student for Preview Simulation
  const previewStudent = useMemo(() => {
    return alumnos.find((a) => a.id === previewStudentId) || alumnos[0];
  }, [alumnos, previewStudentId]);

  // Shared notes only for this student
  const previewSharedNotes = useMemo(() => {
    if (!previewStudent) return [];
    return notas.filter(
      (n) => n.alumnoId === previewStudent.id && n.visibilidad === 'Compartida' && !n.archivada
    );
  }, [notas, previewStudent]);

  const previewStudentObjectives = useMemo(() => {
    if (!previewStudent) return [];
    return objetivos.filter((o) => o.alumnoId === previewStudent.id);
  }, [objetivos, previewStudent]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#273758] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
              BITÁCORA PEDAGÓGICA Y NOTAS DE PROGRESO
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
              ID: {instructorId}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
              Control Estricto de Privacidad
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5 flex items-center gap-2">
            <FileText className="w-7 h-7 text-[#5E8210]" />
            Notas de Progreso
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Línea de tiempo cronológica con anotaciones técnicas, recomendaciones y acuerdos compartidos o privados.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setShowStudentPreviewModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition cursor-pointer"
            title="Ver cómo lo visualiza el alumno en Mi Club"
          >
            <Smartphone className="w-4 h-4 text-[#5E8210]" />
            <span>Vista Alumno en Mi Club</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ACD638]" />
            <span>Crear Nueva Nota</span>
          </button>
        </div>
      </div>

      {/* 4 KPIs Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Notas Activas</span>
          <span className="text-2xl font-extrabold text-[#1E2B45] block tabular-nums">{kpis.total}</span>
          <span className="text-[11px] text-slate-500 block">En bitácora vigente</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
            <Lock className="w-3 h-3 text-slate-500" /> Notas Privadas
          </span>
          <span className="text-2xl font-extrabold text-[#273758] block tabular-nums">{kpis.privadas}</span>
          <span className="text-[11px] text-slate-500 block">Confidenciales del coach</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
            <Globe className="w-3 h-3 text-blue-600" /> Notas Compartidas
          </span>
          <span className="text-2xl font-extrabold text-blue-700 block tabular-nums">{kpis.compartidas}</span>
          <span className="text-[11px] text-blue-600 font-bold block">Visibles en Mi Club</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Notas Archivadas</span>
          <span className="text-2xl font-extrabold text-slate-400 block tabular-nums">{kpis.archivadas}</span>
          <button
            type="button"
            onClick={() => setShowArchivadas(!showArchivadas)}
            className="text-[11px] text-[#5E8210] font-bold hover:underline block"
          >
            {showArchivadas ? 'Ocultar archivadas' : 'Ver archivo histórico'}
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por título, contenido o alumno..."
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

          {/* Categoria Filter */}
          <div>
            <select
              value={filterCategoria}
              onChange={(e) => setFilterCategoria(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="todas">Categoría: Todas</option>
              {CATEGORIAS_NOTAS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Visibilidad Filter */}
          <div>
            <select
              value={filterVisibilidad}
              onChange={(e) => setFilterVisibilidad(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white text-slate-700 outline-none cursor-pointer"
            >
              <option value="todas">Visibilidad: Todas</option>
              <option value="Privada">Solo Privadas (Entrenador)</option>
              <option value="Compartida">Solo Compartidas con Alumno</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chronological Timeline */}
      <div className="space-y-4">
        {filteredNotas.length > 0 ? (
          filteredNotas.map((nota) => (
            <div
              key={nota.id}
              className={`bg-white rounded-3xl p-6 border shadow-xs transition space-y-4 ${
                nota.visibilidad === 'Compartida'
                  ? 'border-blue-200/90 bg-gradient-to-br from-white to-blue-50/20'
                  : 'border-slate-200/80'
              }`}
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                      nota.visibilidad === 'Compartida'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {nota.visibilidad === 'Compartida' ? <Globe className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-extrabold text-[#1E2B45]">{nota.titulo}</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                        {nota.categoria}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold flex items-center gap-1 ${
                          nota.visibilidad === 'Compartida'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {nota.visibilidad === 'Compartida' ? (
                          <>
                            <Globe className="w-3 h-3" /> Compartida con Alumno
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" /> Privada del Entrenador
                          </>
                        )}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      Alumno: <strong className="text-slate-700">{nota.alumnoNombre}</strong> · Fecha: {nota.fecha} (
                      {nota.hora}) · Por: {nota.instructorNombre}
                    </span>
                  </div>
                </div>

                {/* Quick Toggle Visibility & Actions */}
                <div className="flex items-center gap-2 self-start sm:self-auto text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      toggleNotaVisibilidad(nota.id);
                      showToast(
                        nota.visibilidad === 'Privada'
                          ? `Nota compartida con ${nota.alumnoNombre}`
                          : `Nota cambiada a confidencial / privada`,
                        'info'
                      );
                    }}
                    className={`px-3 py-1.5 rounded-xl border font-bold transition cursor-pointer ${
                      nota.visibilidad === 'Privada'
                        ? 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {nota.visibilidad === 'Privada' ? 'Compartir con Alumno' : 'Hacer Privada'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenEdit(nota)}
                    className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    title="Editar nota"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toggleArchiveNota(nota.id);
                      showToast(nota.archivada ? 'Nota restaurada' : 'Nota archivada', 'info');
                    }}
                    className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    title={nota.archivada ? 'Desarchivar' : 'Archivar'}
                  >
                    <Archive className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      deleteNota(nota.id);
                      showToast('Nota eliminada', 'info');
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Note Content */}
              <div className="space-y-3 text-xs">
                <div>
                  <span className="font-extrabold text-slate-400 uppercase text-[10px] block mb-0.5">
                    Observación Técnica / Diagnóstico
                  </span>
                  <p className="text-slate-700 text-xs leading-relaxed">{nota.observacion}</p>
                </div>

                {nota.recomendacion && (
                  <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-0.5">
                    <span className="font-extrabold text-[#1E2B45] text-[11px] block">
                      Recomendación del Entrenador:
                    </span>
                    <p className="text-slate-600 leading-relaxed text-[11px]">{nota.recomendacion}</p>
                  </div>
                )}

                {nota.proximaAccion && (
                  <div className="flex items-center gap-2 text-[11px] text-[#5E8210] font-bold">
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    <span>Próxima acción en pista: {nota.proximaAccion}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-3">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-extrabold text-[#1E2B45]">No hay notas con los filtros seleccionados</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Crea tu primera anotación pedagógica para comenzar a construir la bitácora deportiva del jugador.
            </p>
          </div>
        )}
      </div>

      {/* CREATE / EDIT NOTE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                {editingNota ? 'Editar Nota de Progreso' : 'Registrar Nueva Nota en Bitácora'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNote} className="space-y-4 text-xs">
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
                <label className="font-bold text-slate-700 block mb-1">Título de la Nota *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Corrección biomecánica en el punto de contacto del saque"
                  value={formTitulo}
                  onChange={(e) => setFormTitulo(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Categoría</label>
                  <select
                    value={formCategoria}
                    onChange={(e) => setFormCategoria(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  >
                    {CATEGORIAS_NOTAS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nivel de Visibilidad *</label>
                  <select
                    value={formVisibilidad}
                    onChange={(e) => setFormVisibilidad(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white font-extrabold outline-none"
                  >
                    <option value="Privada">Privada (Solo Entrenador)</option>
                    <option value="Compartida">Compartida con el Alumno</option>
                  </select>
                </div>
              </div>

              {/* Privacy Explanation Box */}
              <div
                className={`p-3 rounded-xl border text-[11px] leading-relaxed ${
                  formVisibilidad === 'Privada'
                    ? 'bg-slate-50 border-slate-200 text-slate-600'
                    : 'bg-blue-50 border-blue-200 text-blue-900'
                }`}
              >
                {formVisibilidad === 'Privada' ? (
                  <span className="flex items-start gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    Esta nota es <strong>estrictamente confidencial</strong>. Ningún alumno ni administrador de instalación
                    podrá verla.
                  </span>
                ) : (
                  <span className="flex items-start gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                    Esta nota estará <strong>visible para el alumno</strong> en su sección «Mi evolución con el entrenador»
                    en Mi Club.
                  </span>
                )}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Observación Técnica Detallada *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detalla lo observado durante la sesión..."
                  value={formObservacion}
                  onChange={(e) => setFormObservacion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 bg-white outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Recomendación Pedagógica</label>
                <input
                  type="text"
                  placeholder="Ej. Realizar 10 minutos de calentamiento de hombro con banda elástica"
                  value={formRecomendacion}
                  onChange={(e) => setFormRecomendacion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Próxima Acción Acordada</label>
                <input
                  type="text"
                  placeholder="Ej. Iniciar la próxima clase con simulación de tie-break"
                  value={formProximaAccion}
                  onChange={(e) => setFormProximaAccion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white font-extrabold shadow-sm"
                >
                  {editingNota ? 'Actualizar Nota' : 'Guardar Nota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STUDENT MI CLUB PREVIEW MODAL (Section 5 Requirement) */}
      {showStudentPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#121C30] rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-white/10 text-white space-y-5 animate-in zoom-in-95">
            {/* Mobile / App Simulation Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#ACD638]" />
                <div>
                  <h3 className="text-sm font-extrabold text-white">Vista Previa: Mi Club (App del Jugador)</h3>
                  <span className="text-[10px] text-slate-400">«Mi evolución con el entrenador»</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStudentPreviewModal(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student selector within preview */}
            <div className="flex items-center justify-between bg-white/5 p-2 rounded-2xl border border-white/10 text-xs">
              <span className="text-slate-400 text-[11px] pl-1">Alumno simulado:</span>
              <select
                value={previewStudentId}
                onChange={(e) => setPreviewStudentId(e.target.value)}
                className="bg-[#1E2B45] text-white font-bold rounded-xl px-2.5 py-1 outline-none cursor-pointer"
              >
                {alumnos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Simulation Notice */}
            <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-[11px] text-emerald-300 leading-relaxed">
              <strong>Demostración de privacidad:</strong> Aquí solo se muestran las notas y evaluaciones expresamente
              compartidas por el coach. Las <strong>{kpis.privadas} notas privadas</strong> se mantienen 100% ocultas.
            </div>

            {/* Student Dossier in Player App */}
            {previewStudent && (
              <div className="space-y-4 text-xs">
                {/* Profile Widget */}
                <div className="bg-[#1E2B45] p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-base font-extrabold text-white block">{previewStudent.nombre}</span>
                    <span className="text-[11px] text-[#ACD638] font-bold">Nivel: {previewStudent.nivelActual}</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#121C30] text-[10px] font-extrabold uppercase">
                    Activo
                  </span>
                </div>

                {/* Shared Objectives */}
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                    Mis Objetivos Deportivos
                  </h4>
                  {previewStudentObjectives.length > 0 ? (
                    previewStudentObjectives.map((obj) => (
                      <div key={obj.id} className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-white text-xs">{obj.nombre}</span>
                          <span className="text-[10px] text-[#ACD638] font-bold">{obj.progresoPorcentaje}%</span>
                        </div>
                        <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-[#ACD638] h-full rounded-full" style={{ width: `${obj.progresoPorcentaje}%` }} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 bg-white/5 rounded-xl text-slate-400 text-[11px]">
                      No tienes objetivos activos cargados aún.
                    </div>
                  )}
                </div>

                {/* Shared Notes List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                      Observaciones de mi Entrenador
                    </h4>
                    <span className="text-[10px] text-[#ACD638] font-bold">
                      {previewSharedNotes.length} compartidas
                    </span>
                  </div>

                  {previewSharedNotes.length > 0 ? (
                    previewSharedNotes.map((nota) => (
                      <div key={nota.id} className="p-3.5 bg-white/5 rounded-2xl border border-white/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-white text-xs">{nota.titulo}</span>
                          <span className="text-[10px] text-slate-400">{nota.fecha}</span>
                        </div>
                        <p className="text-slate-300 text-[11px] leading-relaxed">{nota.observacion}</p>
                        {nota.recomendacion && (
                          <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-[11px] text-emerald-300">
                            <strong>Recomendación:</strong> {nota.recomendacion}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-4 bg-white/5 rounded-2xl text-center text-slate-400 text-[11px]">
                      Tu entrenador aún no ha compartido notas públicas en este período.
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-white/10 text-right">
              <button
                type="button"
                onClick={() => setShowStudentPreviewModal(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-extrabold text-xs transition cursor-pointer"
              >
                Cerrar Previsualización
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
