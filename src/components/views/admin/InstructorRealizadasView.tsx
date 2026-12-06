import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  BookOpen,
  Users,
  Search,
  Edit3,
  Award,
  Target,
  FileText,
  Share2,
  Printer,
  Download,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  X,
  Copy,
  Check,
  Sparkles,
  Wrench,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { AdminModule } from '../../../types/tennis';
import {
  useInstructorAlumnosState,
  SesionEntrenamiento,
  TECNICAS_ENTRENAMIENTO,
  HABILIDADES_TECNICAS,
  CategoriaNota,
  isSessionTimeElapsed,
} from '../../../services/instructorAlumnosState';

interface InstructorRealizadasViewProps {
  instructorId: string;
  onNavigate?: (tab: AdminModule) => void;
}

const CATEGORIAS_NOTA: CategoriaNota[] = [
  'Observación técnica',
  'Progreso deportivo',
  'Dificultad identificada',
  'Objetivo de entrenamiento',
  'Recomendación',
  'Seguimiento de asistencia',
  'Preparación competitiva',
];

export const InstructorRealizadasView: React.FC<InstructorRealizadasViewProps> = ({
  instructorId,
  onNavigate,
}) => {
  const { currentUser, showToast } = useApp();
  const {
    alumnos,
    sesiones,
    evaluaciones,
    objetivos,
    updateSesion,
    addEvaluacion,
    addObjetivo,
    addNota,
  } = useInstructorAlumnosState(instructorId);

  const reviewerName = currentUser?.nombre || (instructorId === 'inst_1' ? 'Carlos Méndez' : 'María Fernández');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAlumno, setFilterAlumno] = useState('todos');
  const [filterInstalacion, setFilterInstalacion] = useState('todas');
  const [filterTipo, setFilterTipo] = useState('todos');
  const [filterVerificacion, setFilterVerificacion] = useState('todos');
  const [filterTecnica, setFilterTecnica] = useState('todas');
  const [filterFechaDesde, setFilterFechaDesde] = useState('');
  const [filterFechaHasta, setFilterFechaHasta] = useState('');

  // Modals
  const [dossierModal, setDossierModal] = useState<SesionEntrenamiento | null>(null);
  const [evalModal, setEvalModal] = useState<SesionEntrenamiento | null>(null);
  const [objModal, setObjModal] = useState<SesionEntrenamiento | null>(null);
  const [noteModal, setNoteModal] = useState<SesionEntrenamiento | null>(null);
  const [shareModal, setShareModal] = useState<SesionEntrenamiento | null>(null);

  // Dossier Form state
  const [docObjetivo, setDocObjetivo] = useState('');
  const [docEjercicios, setDocEjercicios] = useState('');
  const [docTecnicas, setDocTecnicas] = useState<string[]>([]);
  const [docMateriales, setDocMateriales] = useState('');
  const [docDificultades, setDocDificultades] = useState('');
  const [docResultados, setDocResultados] = useState('');
  const [docRecomendaciones, setDocRecomendaciones] = useState('');
  const [docObjProxima, setDocObjProxima] = useState('');
  const [docObs, setDocObs] = useState('');

  // Evaluation quick form
  const [evalTitulo, setEvalTitulo] = useState('');
  const [evalScores, setEvalScores] = useState<Record<string, number>>({
    Saque: 7,
    Derecha: 7,
    Revés: 7,
    Volea: 7,
    Precisión: 7,
    Consistencia: 7,
    Estrategia: 7,
  });
  const [evalFortalezas, setEvalFortalezas] = useState('');
  const [evalMejoras, setEvalMejoras] = useState('');
  const [evalRecomendaciones, setEvalRecomendaciones] = useState('');

  // Objective quick form
  const [objNombre, setObjNombre] = useState('');
  const [objHabilidad, setObjHabilidad] = useState<string>(HABILIDADES_TECNICAS[0]);
  const [objMeta, setObjMeta] = useState('');
  const [objFechaEst, setObjFechaEst] = useState('');
  const [objProgreso, setObjProgreso] = useState(20);
  const [objDesc, setObjDesc] = useState('');

  // Progress Note quick form (STRICT PRIVACY DEFAULT = 'Privada')
  const [notaTitulo, setNotaTitulo] = useState('');
  const [notaCategoria, setNotaCategoria] = useState<CategoriaNota>('Observación técnica');
  const [notaObs, setNotaObs] = useState('');
  const [notaRec, setNotaRec] = useState('');
  const [notaProx, setNotaProx] = useState('');
  const [notaVisibilidad, setNotaVisibilidad] = useState<'Privada' | 'Compartida'>('Privada');

  // 1. ONLY COMPLETED SESSIONS
  const completedSessions = useMemo(() => {
    return sesiones
      .filter((s) => s.estadoRealizacion === 'Realizada')
      .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`));
  }, [sesiones]);

  const elapsedUnconfirmedCount = useMemo(() => {
    return sesiones.filter(
      (s) =>
        (s.estadoRealizacion === 'Programada' || s.estadoRealizacion === 'Reprogramada') &&
        s.estadoReserva !== 'Cancelada' &&
        isSessionTimeElapsed(s.fecha, s.hora)
    ).length;
  }, [sesiones]);

  // 2. 7 KPIs
  const kpis = useMemo(() => {
    const total = completedSessions.length;
    const horas = Number(
      completedSessions.reduce((acc, s) => acc + s.duracionMin / 60, 0).toFixed(1)
    );
    const alumnosUnicos = new Set(completedSessions.map((s) => s.alumnoId)).size;
    const individuales = completedSessions.filter((s) => s.tipoClase === 'Individual').length;
    const grupales = completedSessions.filter(
      (s) => s.tipoClase === 'Grupal' || s.tipoClase === 'Pareja' || s.tipoClase === 'Clínica'
    ).length;
    const evalsCount = evaluaciones.length;
    const ingresosVerificados = completedSessions
      .filter((s) => s.estadoPago === 'Verificado')
      .reduce((acc, s) => acc + s.tarifa, 0);

    return {
      total,
      horas,
      alumnosUnicos,
      individuales,
      grupales,
      evalsCount,
      ingresosVerificados,
    };
  }, [completedSessions, evaluaciones]);

  const instalacionesList = useMemo(() => {
    return Array.from(new Set(completedSessions.map((s) => s.instalacion)));
  }, [completedSessions]);

  // Filtered completed sessions
  const filteredSessions = useMemo(() => {
    return completedSessions.filter((s) => {
      if (filterAlumno !== 'todos' && s.alumnoId !== filterAlumno) return false;
      if (filterInstalacion !== 'todas' && s.instalacion !== filterInstalacion) return false;
      if (filterTipo !== 'todos' && s.tipoClase !== filterTipo) return false;
      if (filterVerificacion !== 'todos') {
        if (filterVerificacion === 'compartido' && !s.resumenCompartido) return false;
        if (filterVerificacion !== 'compartido' && s.estadoVerificacion !== filterVerificacion) return false;
      }
      if (filterTecnica !== 'todas' && !s.tecnicasPracticadas.includes(filterTecnica)) return false;
      if (filterFechaDesde && s.fecha < filterFechaDesde) return false;
      if (filterFechaHasta && s.fecha > filterFechaHasta) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          s.alumnoNombre.toLowerCase().includes(q) ||
          s.objetivoSesion.toLowerCase().includes(q) ||
          s.ejerciciosRealizados.toLowerCase().includes(q) ||
          s.resultadosObservados.toLowerCase().includes(q) ||
          s.tecnicasPracticadas.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [
    completedSessions,
    filterAlumno,
    filterInstalacion,
    filterTipo,
    filterVerificacion,
    filterTecnica,
    filterFechaDesde,
    filterFechaHasta,
    searchQuery,
  ]);

  const getAlumnoAvatar = (alumnoId: string, nombre: string) => {
    const al = alumnos.find((a) => a.id === alumnoId);
    const seed = al?.fotoSeed || nombre;
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
  };

  // Open Dossier Editor
  const openDossier = (s: SesionEntrenamiento) => {
    setDossierModal(s);
    setDocObjetivo(s.objetivoSesion || '');
    setDocEjercicios(s.ejerciciosRealizados || '');
    setDocTecnicas(s.tecnicasPracticadas || []);
    setDocMateriales(s.materialesUtilizados || '');
    setDocDificultades(s.dificultadesIdentificadas || '');
    setDocResultados(s.resultadosObservados || '');
    setDocRecomendaciones(s.recomendacionesProxima || '');
    setDocObjProxima(s.objetivosProximaSesion || '');
    setDocObs(s.observaciones || '');
  };

  const handleSaveDossier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dossierModal) return;
    updateSesion(dossierModal.id, {
      objetivoSesion: docObjetivo.trim(),
      ejerciciosRealizados: docEjercicios.trim(),
      tecnicasPracticadas: docTecnicas,
      materialesUtilizados: docMateriales.trim(),
      dificultadesIdentificadas: docDificultades.trim(),
      resultadosObservados: docResultados.trim(),
      recomendacionesProxima: docRecomendaciones.trim(),
      objetivosProximaSesion: docObjProxima.trim(),
      observaciones: docObs.trim(),
    });
    showToast(`Expediente técnico actualizado para ${dossierModal.alumnoNombre}.`, 'success');
    setDossierModal(null);
  };

  // Create linked Evaluation
  const openCreateEval = (s: SesionEntrenamiento) => {
    setEvalModal(s);
    setEvalTitulo(`Evaluación post-clase — ${s.servicioNombre || s.tipoClase} (${s.fecha})`);
    setEvalScores({
      Saque: 7,
      Derecha: 7,
      Revés: 7,
      Volea: 7,
      Precisión: 7,
      Consistencia: 7,
      Estrategia: 7,
    });
    setEvalFortalezas(s.resultadosObservados || '');
    setEvalMejoras(s.dificultadesIdentificadas || '');
    setEvalRecomendaciones(s.recomendacionesProxima || '');
  };

  const handleSaveEval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalModal) return;
    addEvaluacion({
      alumnoId: evalModal.alumnoId,
      fecha: evalModal.fecha,
      evaluador: reviewerName,
      titulo: evalTitulo.trim() || `Evaluación ${evalModal.fecha}`,
      calificaciones: evalScores,
      observacionesPorHabilidad: {},
      evaluacionFisica: {
        agilidad: 7,
        coordinacion: 7,
        equilibrio: 7,
        resistenciaPractica: 7,
        velocidadDesplazamiento: 7,
        recuperacionEjercicios: 7,
        observacionesFisicas: 'Valoración registrada desde expediente de clase realizada.',
      },
      fortalezas: evalFortalezas
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      areasMejora: evalMejoras
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      recomendacionesGenerales: evalRecomendaciones.trim() || 'Continuar plan de entrenamiento.',
    });
    showToast(`Evaluación técnica guardada y vinculada a ${evalModal.alumnoNombre}.`, 'success');
    setEvalModal(null);
  };

  // Create linked Objective
  const openCreateObj = (s: SesionEntrenamiento) => {
    setObjModal(s);
    setObjNombre(s.objetivosProximaSesion || s.objetivoSesion || '');
    setObjHabilidad(HABILIDADES_TECNICAS[0]);
    setObjMeta('Ejecutar patrón técnico con 80% de consistencia en rally.');
    setObjFechaEst(new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10));
    setObjProgreso(25);
    setObjDesc(s.recomendacionesProxima || '');
  };

  const handleSaveObj = (e: React.FormEvent) => {
    e.preventDefault();
    if (!objModal) return;
    const alumno = alumnos.find((a) => a.id === objModal.alumnoId);
    addObjetivo({
      alumnoId: objModal.alumnoId,
      nombre: objNombre.trim(),
      descripcion: objDesc.trim() || `Objetivo derivado de la sesión del ${objModal.fecha}`,
      habilidadRelacionada: objHabilidad,
      nivelInicial: alumno?.nivelActual || objModal.nivelDeportivo || 'Intermedio',
      metaEsperada: objMeta.trim(),
      fechaInicio: objModal.fecha,
      fechaEstimada: objFechaEst || objModal.fecha,
      progresoPorcentaje: objProgreso,
      observaciones: `Creado desde clase realizada (${objModal.id})`,
      estado: 'En desarrollo',
    });
    showToast(`Objetivo deportivo registrado para ${objModal.alumnoNombre}.`, 'success');
    setObjModal(null);
  };

  // Create linked Progress Note (Strict Privacy Default)
  const openCreateNote = (s: SesionEntrenamiento) => {
    setNoteModal(s);
    setNotaTitulo(`Nota de clase — ${s.fecha}`);
    setNotaCategoria('Observación técnica');
    setNotaObs(s.resultadosObservados || s.dificultadesIdentificadas || '');
    setNotaRec(s.recomendacionesProxima || '');
    setNotaProx(s.objetivosProximaSesion || '');
    setNotaVisibilidad('Privada'); // Strict default: private to instructor
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteModal) return;
    addNota({
      alumnoId: noteModal.alumnoId,
      alumnoNombre: noteModal.alumnoNombre,
      fecha: noteModal.fecha,
      hora: noteModal.hora,
      instructorNombre: reviewerName,
      claseId: noteModal.id,
      titulo: notaTitulo.trim() || `Nota sesión ${noteModal.fecha}`,
      categoria: notaCategoria,
      observacion: notaObs.trim(),
      recomendacion: notaRec.trim(),
      proximaAccion: notaProx.trim(),
      visibilidad: notaVisibilidad,
      archivada: false,
    });
    showToast(
      notaVisibilidad === 'Privada'
        ? `Nota privada guardada en el expediente de ${noteModal.alumnoNombre}.`
        : `Nota compartida guardada para ${noteModal.alumnoNombre}.`,
      'success'
    );
    setNoteModal(null);
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Fecha',
      'Hora',
      'Alumno',
      'Tipo',
      'Instalacion',
      'Cancha',
      'DuracionMin',
      'EstadoVerificacion',
      'EstadoPago',
      'Tarifa',
      'Tecnicas',
      'Objetivo',
      'Resultados',
      'Recomendaciones',
    ];
    const rows = filteredSessions.map((s) => [
      s.id,
      s.fecha,
      s.hora,
      `"${s.alumnoNombre.replace(/"/g, '""')}"`,
      s.tipoClase,
      `"${s.instalacion.replace(/"/g, '""')}"`,
      `"${s.cancha.replace(/"/g, '""')}"`,
      s.duracionMin,
      `"${s.estadoVerificacion || ''}"`,
      s.estadoPago,
      s.tarifa.toFixed(2),
      `"${s.tecnicasPracticadas.join('; ')}"`,
      `"${(s.objetivoSesion || '').replace(/"/g, '""')}"`,
      `"${(s.resultadosObservados || '').replace(/"/g, '""')}"`,
      `"${(s.recomendacionesProxima || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `clases_realizadas_${instructorId}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Listado de clases realizadas exportado en CSV.', 'success');
  };

  const buildShareText = (s: SesionEntrenamiento) => {
    return [
      `RESUMEN DE ENTRENAMIENTO — TENIS CLUB PANAMÁ`,
      `Alumno: ${s.alumnoNombre}`,
      `Fecha: ${s.fecha} · ${s.hora} (${s.duracionMin} min)`,
      `Sede: ${s.instalacion} — ${s.cancha}`,
      ``,
      `Objetivo trabajado: ${s.objetivoSesion || 'Práctica técnica general'}`,
      `Técnicas practicadas: ${s.tecnicasPracticadas.join(', ') || 'Técnica base'}`,
      `Ejercicios realizados: ${s.ejerciciosRealizados || 'Según plan de sesión'}`,
      `Resultados observados: ${s.resultadosObservados || 'Evolución positiva en pista'}`,
      `Recomendaciones para la próxima sesión: ${s.recomendacionesProxima || 'Mantener consistencia'}`,
      s.objetivosProximaSesion ? `Objetivo siguiente clase: ${s.objetivosProximaSesion}` : '',
      ``,
      `Coach: ${reviewerName}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-[#5E8210] block mb-1">
            DOCUMENTACIÓN TÉCNICA POST-CLASE
          </span>
          <h2 className="text-xl font-extrabold text-[#1E2B45] tracking-tight">
            Clases Realizadas y Expedientes de Entrenamiento
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Centro de registro técnico, ejercicios ejecutados, evaluaciones, objetivos y resúmenes compartibles con el alumno.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#1E2B45] transition whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#273758]" />
            Exportar CSV
          </button>
          {onNavigate && elapsedUnconfirmedCount > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('inst_asistencia')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 text-xs font-bold transition whitespace-nowrap cursor-pointer"
            >
              <AlertCircle className="w-4 h-4" />
              <span>{elapsedUnconfirmedCount} por confirmar asistencia</span>
            </button>
          )}
        </div>
      </div>

      {/* 7 KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Clases realizadas</span>
          <span className="text-2xl font-black text-[#1E2B45] tabular-nums mt-1 block">{kpis.total}</span>
          <span className="text-[11px] text-slate-400">Expedientes activos</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Horas impartidas</span>
          <span className="text-2xl font-black text-[#273758] tabular-nums mt-1 block">{kpis.horas} h</span>
          <span className="text-[11px] text-slate-400">En pista ejecutadas</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Alumnos atendidos</span>
          <span className="text-2xl font-black text-[#1E2B45] tabular-nums mt-1 block">{kpis.alumnosUnicos}</span>
          <span className="text-[11px] text-slate-400">Jugadores únicos</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Individuales</span>
          <span className="text-2xl font-black text-[#1E2B45] tabular-nums mt-1 block">{kpis.individuales}</span>
          <span className="text-[11px] text-slate-400">Sesiones 1 a 1</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Grupales / Parejas</span>
          <span className="text-2xl font-black text-[#1E2B45] tabular-nums mt-1 block">{kpis.grupales}</span>
          <span className="text-[11px] text-slate-400">Sesiones colectivas</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 block">Evaluaciones</span>
          <span className="text-2xl font-black text-[#5E8210] tabular-nums mt-1 block">{kpis.evalsCount}</span>
          <span className="text-[11px] text-slate-400">Evaluaciones técnicas</span>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs col-span-2 md:col-span-1">
          <span className="text-[11px] font-bold text-emerald-700 block">Ingresos verificados</span>
          <span className="text-xl font-black text-emerald-700 tabular-nums mt-1 block">
            B/. {kpis.ingresosVerificados.toFixed(2)}
          </span>
          <span className="text-[10px] font-bold text-slate-400 block mt-0.5">
            Pagos aprobados asociados
          </span>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por alumno, objetivo, ejercicios, resultados o técnica..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#273758]"
            />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-semibold">Desde:</span>
            <input
              type="date"
              value={filterFechaDesde}
              onChange={(e) => setFilterFechaDesde(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
            />
            <span className="text-slate-500 font-semibold">Hasta:</span>
            <input
              type="date"
              value={filterFechaHasta}
              onChange={(e) => setFilterFechaHasta(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100">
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
            value={filterTecnica}
            onChange={(e) => setFilterTecnica(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
          >
            <option value="todas">Todas las técnicas</option>
            {TECNICAS_ENTRENAMIENTO.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={filterVerificacion}
            onChange={(e) => setFilterVerificacion(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
          >
            <option value="todos">Cualquier verificación</option>
            <option value="Confirmado por ambas partes">Confirmado bilateralmente</option>
            <option value="Confirmado únicamente por el instructor">Solo instructor</option>
            <option value="compartido">Con resumen compartido</option>
          </select>
        </div>
      </div>

      {/* TRAINING DOSSIERS LIST */}
      <div className="space-y-4">
        {filteredSessions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <BookOpen className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-600">
              No hay clases realizadas que coincidan con los filtros seleccionados.
            </p>
          </div>
        ) : (
          filteredSessions.map((s) => {
            const isBilateral = s.estadoVerificacion === 'Confirmado por ambas partes';
            const isInstructorOnly = s.estadoVerificacion === 'Confirmado únicamente por el instructor';

            return (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
              >
                {/* Top Row: Identity + Verification Distinction */}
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
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-extrabold ${
                            isBilateral
                              ? 'bg-emerald-100 text-emerald-800'
                              : isInstructorOnly
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {isBilateral ? (
                            <ShieldCheck className="w-3.5 h-3.5" />
                          ) : (
                            <ShieldAlert className="w-3.5 h-3.5" />
                          )}
                          {s.estadoVerificacion || 'Confirmado únicamente por el instructor'}
                        </span>
                        {s.resumenCompartido && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 text-[11px] font-bold">
                            <Share2 className="w-3 h-3" />
                            Resumen compartido
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {s.fecha} a las {s.hora} · {s.instalacion} ({s.cancha}) · Pago:{' '}
                        <strong className={s.estadoPago === 'Verificado' ? 'text-emerald-700' : 'text-amber-700'}>
                          {s.estadoPago} (B/. {s.tarifa.toFixed(2)})
                        </strong>
                      </p>
                    </div>
                  </div>

                  {/* Quick Technical Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openDossier(s)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition whitespace-nowrap cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Expediente Técnico
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateEval(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#ACD638]/25 hover:bg-[#ACD638]/40 text-[#49670b] text-xs font-extrabold transition whitespace-nowrap cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5" />
                      + Evaluación
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateObj(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
                    >
                      <Target className="w-3.5 h-3.5" />
                      + Objetivo
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateNote(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      + Nota
                    </button>
                    <button
                      type="button"
                      onClick={() => setShareModal(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold transition whitespace-nowrap cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Resumen / Imprimir
                    </button>
                  </div>
                </div>

                {/* Dossier Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="font-extrabold text-[#273758] block">Objetivo y Ejercicios</span>
                    <p className="text-slate-700">
                      <strong>Objetivo:</strong> {s.objetivoSesion || 'Sin registrar'}
                    </p>
                    <p className="text-slate-600">
                      <strong>Ejercicios:</strong> {s.ejerciciosRealizados || 'Pendiente de documentar'}
                    </p>
                    {s.materialesUtilizados && (
                      <p className="text-slate-500">
                        <strong>Materiales:</strong> {s.materialesUtilizados}
                      </p>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="font-extrabold text-[#273758] block">Evaluación en Pista</span>
                    <p className="text-slate-700">
                      <strong>Dificultades:</strong> {s.dificultadesIdentificadas || 'Ninguna reportada'}
                    </p>
                    <p className="text-slate-700">
                      <strong>Resultados:</strong> {s.resultadosObservados || 'Pendiente de completar'}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                    <span className="font-extrabold text-[#273758] block">Continuidad y Técnicas</span>
                    <p className="text-slate-700">
                      <strong>Recomendaciones:</strong> {s.recomendacionesProxima || 'Sin recomendaciones'}
                    </p>
                    {s.objetivosProximaSesion && (
                      <p className="text-slate-700">
                        <strong>Meta próxima clase:</strong> {s.objetivosProximaSesion}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {s.tecnicasPracticadas.map((tec) => (
                        <span
                          key={tec}
                          className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-bold text-[#273758]"
                        >
                          {tec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL 1: EDIT TECHNICAL DOSSIER */}
      {dossierModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDossier}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-black uppercase text-[#5E8210] tracking-wider">
                  EXPEDIENTE TÉCNICO DE CLASE REALIZADA
                </span>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  {dossierModal.alumnoNombre} · {dossierModal.fecha} ({dossierModal.hora})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDossierModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Objetivo trabajado en la sesión</label>
                <input
                  type="text"
                  value={docObjetivo}
                  onChange={(e) => setDocObjetivo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Técnicas practicadas</label>
                <div className="flex flex-wrap gap-1.5">
                  {TECNICAS_ENTRENAMIENTO.map((tec) => {
                    const active = docTecnicas.includes(tec);
                    return (
                      <button
                        key={tec}
                        type="button"
                        onClick={() =>
                          setDocTecnicas((prev) =>
                            prev.includes(tec) ? prev.filter((x) => x !== tec) : [...prev, tec]
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                          active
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
                <label className="font-bold text-slate-700 block mb-1">Ejercicios ejecutados</label>
                <textarea
                  rows={2}
                  value={docEjercicios}
                  onChange={(e) => setDocEjercicios(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Materiales utilizados</label>
                <input
                  type="text"
                  value={docMateriales}
                  onChange={(e) => setDocMateriales(e.target.value)}
                  placeholder="Ej. Canasta Wilson, conos, radar de velocidad, elásticos..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Dificultades detectadas</label>
                  <textarea
                    rows={2}
                    value={docDificultades}
                    onChange={(e) => setDocDificultades(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Resultados observados</label>
                  <textarea
                    rows={2}
                    value={docResultados}
                    onChange={(e) => setDocResultados(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Recomendaciones para la próxima sesión</label>
                  <textarea
                    rows={2}
                    value={docRecomendaciones}
                    onChange={(e) => setDocRecomendaciones(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Objetivos de la próxima sesión</label>
                  <textarea
                    rows={2}
                    value={docObjProxima}
                    onChange={(e) => setDocObjProxima(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Observaciones generales</label>
                <input
                  type="text"
                  value={docObs}
                  onChange={(e) => setDocObs(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDossierModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-extrabold cursor-pointer"
              >
                Guardar Expediente
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: CREATE LINKED TECHNICAL EVALUATION */}
      {evalModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEval}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Nueva Evaluación Técnica — {evalModal.alumnoNombre}
                </h3>
                <p className="text-xs text-slate-500">
                  Se guardará directamente en el módulo Seguimiento y Evaluaciones del alumno.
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

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título de la evaluación</label>
                <input
                  type="text"
                  required
                  value={evalTitulo}
                  onChange={(e) => setEvalTitulo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {Object.entries(evalScores).map(([hab, val]) => (
                  <div key={hab} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-[#1E2B45] text-[11px]">{hab}</span>
                      <span className="font-black text-[#5E8210] tabular-nums">{val}/10</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={val}
                      onChange={(e) =>
                        setEvalScores((prev) => ({ ...prev, [hab]: Number(e.target.value) }))
                      }
                      className="w-full accent-[#273758]"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Fortalezas (separadas por coma)</label>
                <input
                  type="text"
                  value={evalFortalezas}
                  onChange={(e) => setEvalFortalezas(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Áreas de mejora (separadas por coma)</label>
                <input
                  type="text"
                  value={evalMejoras}
                  onChange={(e) => setEvalMejoras(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Recomendaciones generales</label>
                <textarea
                  rows={2}
                  value={evalRecomendaciones}
                  onChange={(e) => setEvalRecomendaciones(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEvalModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#5E8210] text-white text-xs font-extrabold cursor-pointer"
              >
                Guardar Evaluación
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: CREATE LINKED SPORTS OBJECTIVE */}
      {objModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveObj}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Nuevo Objetivo Deportivo — {objModal.alumnoNombre}
                </h3>
                <p className="text-xs text-slate-500">
                  Vinculado al seguimiento deportivo del jugador.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setObjModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre del objetivo *</label>
                <input
                  type="text"
                  required
                  value={objNombre}
                  onChange={(e) => setObjNombre(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Habilidad relacionada</label>
                  <select
                    value={objHabilidad}
                    onChange={(e) => setObjHabilidad(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    {HABILIDADES_TECNICAS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fecha meta estimada</label>
                  <input
                    type="date"
                    value={objFechaEst}
                    onChange={(e) => setObjFechaEst(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Meta esperada</label>
                <input
                  type="text"
                  value={objMeta}
                  onChange={(e) => setObjMeta(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Progreso inicial ({objProgreso}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={objProgreso}
                  onChange={(e) => setObjProgreso(Number(e.target.value))}
                  className="w-full accent-[#273758]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={objDesc}
                  onChange={(e) => setObjDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setObjModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-extrabold cursor-pointer"
              >
                Crear Objetivo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: CREATE PROGRESS NOTE (STRICT PRIVACY CONTROL) */}
      {noteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveNote}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Nota de Progreso — {noteModal.alumnoNombre}
                </h3>
                <p className="text-xs text-slate-500">
                  Vinculada a clase realizada del {noteModal.fecha}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNoteModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Título *</label>
                  <input
                    type="text"
                    required
                    value={notaTitulo}
                    onChange={(e) => setNotaTitulo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Categoría</label>
                  <select
                    value={notaCategoria}
                    onChange={(e) => setNotaCategoria(e.target.value as CategoriaNota)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    {CATEGORIAS_NOTA.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Observación técnica *</label>
                <textarea
                  required
                  rows={2}
                  value={notaObs}
                  onChange={(e) => setNotaObs(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Recomendación</label>
                  <input
                    type="text"
                    value={notaRec}
                    onChange={(e) => setNotaRec(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Próxima acción</label>
                  <input
                    type="text"
                    value={notaProx}
                    onChange={(e) => setNotaProx(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              {/* Strict Privacy Toggle */}
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <span className="font-extrabold text-[#1E2B45] block">Control de privacidad</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setNotaVisibilidad('Privada')}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      notaVisibilidad === 'Privada'
                        ? 'bg-[#273758] text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Privada (Solo instructor)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotaVisibilidad('Compartida')}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      notaVisibilidad === 'Compartida'
                        ? 'bg-[#5E8210] text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    Compartida con alumno
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  {notaVisibilidad === 'Privada'
                    ? 'Por defecto las notas privadas nunca se incluyen en resúmenes compartidos ni son visibles para el alumno.'
                    : 'Esta nota será visible en los resúmenes compartidos con el alumno.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNoteModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-extrabold cursor-pointer"
              >
                Guardar Nota
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 5: SHAREABLE SUMMARY & PRINT */}
      {shareModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Resumen Compartible de Clase Realizada
                </h3>
                <p className="text-xs text-slate-500">
                  Excluye automáticamente notas privadas del instructor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
              {buildShareText(shareModal)}
            </pre>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(buildShareText(shareModal));
                  showToast('Resumen copiado al portapapeles.', 'info');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copiar
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir
              </button>
              <button
                type="button"
                onClick={() => {
                  updateSesion(shareModal.id, { resumenCompartido: true });
                  showToast(`Resumen marcado como compartido con ${shareModal.alumnoNombre} (DEMO).`, 'success');
                  setShareModal(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5E8210] hover:bg-[#4d6a0d] text-white text-xs font-extrabold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Compartir con Alumno (DEMO)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
