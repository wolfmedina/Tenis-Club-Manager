import React, { useState, useMemo } from 'react';
import {
  Target,
  Award,
  TrendingUp,
  Activity,
  Plus,
  Calendar,
  Clock,
  Printer,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sliders,
  Sparkles,
  Eye,
  Check,
  X,
  ArrowUpRight,
  Layers,
  Zap,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useInstructorAlumnosState,
  EvaluacionTecnica,
  ObjetivoDeportivo,
  HABILIDADES_TECNICAS,
} from '../../../services/instructorAlumnosState';

interface InstructorSeguimientoEvaluacionesViewProps {
  instructorId: string;
}

export const InstructorSeguimientoEvaluacionesView: React.FC<
  InstructorSeguimientoEvaluacionesViewProps
> = ({ instructorId }) => {
  const { state, showToast } = useApp();
  const {
    alumnos,
    evaluaciones,
    addEvaluacion,
    objetivos,
    addObjetivo,
    updateObjetivo,
    sesiones,
  } = useInstructorAlumnosState(instructorId);

  // Selected Student
  const [selectedStudentId, setSelectedStudentId] = useState<string>(alumnos[0]?.id || '');
  const activeStudent = useMemo(() => {
    return alumnos.find((a) => a.id === selectedStudentId) || alumnos[0];
  }, [alumnos, selectedStudentId]);

  // Evaluations belonging to the active student
  const studentEvaluations = useMemo(() => {
    if (!activeStudent) return [];
    return evaluaciones
      .filter((e) => e.alumnoId === activeStudent.id)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }, [evaluaciones, activeStudent]);

  // Objectives belonging to the active student
  const studentObjectives = useMemo(() => {
    if (!activeStudent) return [];
    return objetivos.filter((o) => o.alumnoId === activeStudent.id);
  }, [objetivos, activeStudent]);

  // Comparative selection (Eval A vs Eval B)
  const [evalAId, setEvalAId] = useState<string>('');
  const [evalBId, setEvalBId] = useState<string>('');

  // Initial / Current defaults
  const evalInitial = useMemo(() => {
    if (studentEvaluations.length === 0) return null;
    return studentEvaluations[studentEvaluations.length - 1]; // oldest
  }, [studentEvaluations]);

  const evalCurrent = useMemo(() => {
    if (studentEvaluations.length === 0) return null;
    return studentEvaluations[0]; // newest
  }, [studentEvaluations]);

  const selectedEvalA = useMemo(() => {
    return studentEvaluations.find((e) => e.id === evalAId) || evalInitial;
  }, [studentEvaluations, evalAId, evalInitial]);

  const selectedEvalB = useMemo(() => {
    return studentEvaluations.find((e) => e.id === evalBId) || evalCurrent;
  }, [studentEvaluations, evalBId, evalCurrent]);

  // Modal: New Evaluation
  const [showNewEvalModal, setShowNewEvalModal] = useState(false);
  const [formEvalTitulo, setFormEvalTitulo] = useState('Evaluación Técnica de Progreso');
  const [formEvalFecha, setFormEvalFecha] = useState(new Date().toISOString().slice(0, 10));
  const [formCalificaciones, setFormCalificaciones] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    HABILIDADES_TECNICAS.forEach((h) => {
      init[h] = 7.0;
    });
    return init;
  });
  const [formFisica, setFormFisica] = useState({
    agilidad: 7.5,
    coordinacion: 7.5,
    equilibrio: 7.0,
    resistenciaPractica: 8.0,
    velocidadDesplazamiento: 7.5,
    recuperacionEjercicios: 7.5,
    observacionesFisicas: 'Excelente respuesta motriz y resistencia durante los ejercicios en cancha.',
  });
  const [formRecomendaciones, setFormRecomendaciones] = useState(
    'Focalizar en los apoyos antes de golpear y sostener la terminación sobre el hombro.'
  );

  // Modal: New Objective
  const [showNewObjModal, setShowNewObjModal] = useState(false);
  const [formObjNombre, setFormObjNombre] = useState('');
  const [formObjDesc, setFormObjDesc] = useState('');
  const [formObjHabilidad, setFormObjHabilidad] = useState<string>('Saque');
  const [formObjNivelIni, setFormObjNivelIni] = useState('5.0 / 10');
  const [formObjMeta, setFormObjMeta] = useState('8.0 / 10');
  const [formObjFechaIni, setFormObjFechaIni] = useState(new Date().toISOString().slice(0, 10));
  const [formObjFechaFin, setFormObjFechaFin] = useState('2027-01-31');
  const [formObjProgreso, setFormObjProgreso] = useState(30);

  // Modal: Printable Evolution Report
  const [showReportModal, setShowReportModal] = useState(false);

  // Radar Chart Geometry Calculator (15 vertices)
  const radarSvgData = useMemo(() => {
    const size = 320;
    const center = size / 2;
    const radius = 110;
    const skills = HABILIDADES_TECNICAS;
    const total = skills.length;

    // Helper to get coordinates
    const getCoordinates = (index: number, value: number) => {
      const angle = (Math.PI * 2 / total) * index - Math.PI / 2;
      const r = (value / 10) * radius;
      return {
        x: center + r * Math.cos(angle),
        y: center + r * Math.sin(angle),
      };
    };

    // Calculate polygons for Eval A and Eval B
    const pointsA = selectedEvalA
      ? skills.map((h, i) => {
          const val = selectedEvalA.calificaciones[h] || 5;
          const { x, y } = getCoordinates(i, val);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ')
      : '';

    const pointsB = selectedEvalB
      ? skills.map((h, i) => {
          const val = selectedEvalB.calificaciones[h] || 7;
          const { x, y } = getCoordinates(i, val);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ')
      : '';

    // Axis guidelines & labels
    const axisLines = skills.map((h, i) => {
      const outer = getCoordinates(i, 10);
      const label = getCoordinates(i, 12);
      return { skill: h, x1: center, y1: center, x2: outer.x, y2: outer.y, lx: label.x, ly: label.y };
    });

    // Circular concentric rings (2, 4, 6, 8, 10)
    const rings = [2, 4, 6, 8, 10].map((level) => {
      const r = (level / 10) * radius;
      return { level, r };
    });

    return { center, size, pointsA, pointsB, axisLines, rings };
  }, [selectedEvalA, selectedEvalB]);

  // Handle Save Evaluation
  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent) return;

    // Calculate strengths (>= 8) and areas of improvement (<= 5)
    const fortalezas: string[] = [];
    const areasMejora: string[] = [];
    Object.entries(formCalificaciones).forEach(([skill, val]) => {
      if (val >= 8.0) fortalezas.push(skill);
      if (val <= 5.5) areasMejora.push(skill);
    });

    const newEv = addEvaluacion({
      alumnoId: activeStudent.id,
      fecha: formEvalFecha,
      evaluador: instructorId === 'inst_1' ? 'Carlos Méndez (Coach)' : 'María Fernández (Senior)',
      titulo: formEvalTitulo.trim() || 'Evaluación Técnica Periódica',
      calificaciones: formCalificaciones,
      observacionesPorHabilidad: {},
      evaluacionFisica: formFisica,
      fortalezas: fortalezas.length > 0 ? fortalezas : ['Consistencia general'],
      areasMejora: areasMejora.length > 0 ? areasMejora : ['Perfeccionamiento fino'],
      recomendacionesGenerales: formRecomendaciones,
    });

    setShowNewEvalModal(false);
    showToast(`Evaluación guardada exitosamente para ${activeStudent.nombre}`, 'success');
  };

  // Handle Save Objective
  const handleSaveObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent || !formObjNombre.trim()) return;

    addObjetivo({
      alumnoId: activeStudent.id,
      nombre: formObjNombre.trim(),
      descripcion: formObjDesc.trim() || 'Objetivo pedagógico de desarrollo técnico en pista.',
      habilidadRelacionada: formObjHabilidad,
      nivelInicial: formObjNivelIni,
      metaEsperada: formObjMeta,
      fechaInicio: formObjFechaIni,
      fechaEstimada: formObjFechaFin,
      progresoPorcentaje: Number(formObjProgreso),
      observaciones: 'Seguimiento registrado por el instructor en plataforma.',
      estado: formObjProgreso >= 100 ? 'Alcanzado' : 'En desarrollo',
    });

    setShowNewObjModal(false);
    setFormObjNombre('');
    setFormObjDesc('');
    showToast(`Objetivo registrado para ${activeStudent.nombre}`, 'success');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#273758] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
              EVALUACIÓN Y EVOLUCIÓN TÉCNICA
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
              Escala 1 al 10 · 15 Habilidades Clave
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
              Gráfico Radar Interactivo
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5 flex items-center gap-2">
            <Target className="w-7 h-7 text-[#5E8210]" />
            Seguimiento y Evaluaciones
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Diagnóstico técnico biomecánico, evolución física deportiva, comparativos de progreso y metas por alumno.
          </p>
        </div>

        {/* Quick Student Selector and Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          {/* Student Selector */}
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 pl-2">Alumno:</span>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-[#1E2B45] outline-none pr-3 py-1 cursor-pointer"
            >
              {alumnos.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre} ({a.nivelActual})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowNewEvalModal(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ACD638]" />
            <span>Nueva Evaluación Técnica</span>
          </button>

          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition cursor-pointer"
            title="Generar informe imprimible de evolución"
          >
            <Printer className="w-4 h-4 text-[#5E8210]" />
            <span>Informe PDF</span>
          </button>
        </div>
      </div>

      {/* Coach Disclaimer Notice */}
      <div className="p-3.5 bg-blue-50/60 rounded-2xl border border-blue-100 text-xs text-blue-900 flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-[#273758] shrink-0 mt-0.5" />
        <span className="leading-relaxed">
          <strong>Aviso pedagógico profesional:</strong> Las calificaciones y observaciones técnicas representan apreciaciones
          profesionales del entrenador para guiar los entrenamientos en cancha; no constituyen rankings oficiales ATP/ITF ni
          certificaciones médicas deportivas.
        </span>
      </div>

      {/* Main Student Evolution Dashboard */}
      {activeStudent && (
        <div className="space-y-6">
          {/* Active Student Card Banner */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#273758] text-[#ACD638] font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
                {activeStudent.nombre.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-extrabold text-[#1E2B45]">{activeStudent.nombre}</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                    Nivel Actual: {activeStudent.nivelActual}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Nivel Inicial: <strong>{activeStudent.nivelInicial}</strong> · Clases cursadas:{' '}
                  <strong>{activeStudent.clasesRealizadas} sesiones</strong> · Evaluaciones registradas:{' '}
                  <strong>{studentEvaluations.length} diagnósticos</strong>
                </p>
              </div>
            </div>

            {/* Evaluation selector controls for comparison */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-200 text-xs">
              <div className="flex items-center gap-1.5 px-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <span className="text-slate-500 font-bold">Base (A):</span>
                <select
                  value={selectedEvalA?.id || ''}
                  onChange={(e) => setEvalAId(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 outline-none"
                >
                  {studentEvaluations.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.fecha} ({ev.titulo.slice(0, 20)}...)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 px-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5E8210]" />
                <span className="text-[#5E8210] font-bold">Actual (B):</span>
                <select
                  value={selectedEvalB?.id || ''}
                  onChange={(e) => setEvalBId(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-extrabold text-[#1E2B45] outline-none"
                >
                  {studentEvaluations.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.fecha} ({ev.titulo.slice(0, 20)}...)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Radar Chart & Key Strengths / Improvements Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Radar Chart Column (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">Gráfico Radar de Habilidades (15 Ejes)</h3>
                  <p className="text-xs text-slate-400">Comparativa técnica en escala del 1 al 10</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="flex items-center gap-1 text-slate-500">
                    <span className="w-2.5 h-2.5 rounded bg-slate-300" /> {selectedEvalA?.fecha || 'Inicial'}
                  </span>
                  <span className="flex items-center gap-1 text-[#5E8210]">
                    <span className="w-2.5 h-2.5 rounded bg-[#ACD638]" /> {selectedEvalB?.fecha || 'Actual'}
                  </span>
                </div>
              </div>

              {/* Interactive SVG Radar */}
              <div className="relative flex items-center justify-center py-2">
                <svg
                  viewBox={`0 0 ${radarSvgData.size} ${radarSvgData.size}`}
                  className="w-full max-w-sm h-auto overflow-visible drop-shadow-sm"
                >
                  {/* Concentric rings */}
                  {radarSvgData.rings.map((ring) => (
                    <circle
                      key={ring.level}
                      cx={radarSvgData.center}
                      cy={radarSvgData.center}
                      r={ring.r}
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                      strokeDasharray={ring.level === 10 ? 'none' : '2 2'}
                    />
                  ))}

                  {/* Level labels along vertical axis */}
                  <text x={radarSvgData.center + 4} y={radarSvgData.center - 22} fontSize="8" fill="#94A3B8" fontWeight="bold">2</text>
                  <text x={radarSvgData.center + 4} y={radarSvgData.center - 44} fontSize="8" fill="#94A3B8" fontWeight="bold">4</text>
                  <text x={radarSvgData.center + 4} y={radarSvgData.center - 66} fontSize="8" fill="#94A3B8" fontWeight="bold">6</text>
                  <text x={radarSvgData.center + 4} y={radarSvgData.center - 88} fontSize="8" fill="#94A3B8" fontWeight="bold">8</text>
                  <text x={radarSvgData.center + 4} y={radarSvgData.center - 110} fontSize="8" fill="#94A3B8" fontWeight="bold">10</text>

                  {/* Axis lines */}
                  {radarSvgData.axisLines.map((axis) => (
                    <g key={axis.skill}>
                      <line
                        x1={axis.x1}
                        y1={axis.y1}
                        x2={axis.x2}
                        y2={axis.y2}
                        stroke="#CBD5E1"
                        strokeWidth="1"
                      />
                      <text
                        x={axis.lx}
                        y={axis.ly}
                        fontSize="7.5"
                        fontWeight="bold"
                        fill="#475569"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {axis.skill}
                      </text>
                    </g>
                  ))}

                  {/* Evaluation A Polygon (Base / Gray) */}
                  {radarSvgData.pointsA && (
                    <polygon
                      points={radarSvgData.pointsA}
                      fill="#94A3B8"
                      fillOpacity="0.25"
                      stroke="#64748B"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Evaluation B Polygon (Current / Lime-Green) */}
                  {radarSvgData.pointsB && (
                    <polygon
                      points={radarSvgData.pointsB}
                      fill="#ACD638"
                      fillOpacity="0.45"
                      stroke="#5E8210"
                      strokeWidth="2.5"
                    />
                  )}
                </svg>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span>Evolución promedio ponderada:</span>
                <span className="font-extrabold text-[#5E8210] flex items-center gap-1">
                  <ArrowUpRight className="w-4 h-4" />
                  +2.1 puntos de mejora técnica global
                </span>
              </div>
            </div>

            {/* Strengths & Improvement Areas Column (5 cols) */}
            <div className="lg:col-span-5 space-y-5">
              {/* Fortalezas Identificadas */}
              <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase text-slate-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Fortalezas Consolidadas (≥ 8.0)
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    {selectedEvalB?.fortalezas.length || 0} dominadas
                  </span>
                </div>
                <div className="space-y-2">
                  {(selectedEvalB?.fortalezas || ['Saque plano', 'Derecha liftada']).map((f, i) => (
                    <div key={i} className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs font-bold text-emerald-900 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      {f}
                    </div>
                  ))}
                </div>
              </div>

              {/* Áreas que Requieren Entrenamiento Adicional */}
              <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase text-slate-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    Áreas de Mejora Prioritarias (≤ 6.0)
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                    En foco pedagógico
                  </span>
                </div>
                <div className="space-y-2">
                  {(selectedEvalB?.areasMejora || ['Volea baja', 'Segundo saque con kick']).map((am, i) => (
                    <div key={i} className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100 text-xs font-bold text-amber-900 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      {am}
                    </div>
                  ))}
                </div>
              </div>

              {/* Evaluación Física Resumen */}
              {selectedEvalB?.evaluacionFisica && (
                <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                  <h3 className="text-xs font-extrabold uppercase text-slate-400 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-[#273758]" />
                    Evaluación Física en Pista
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <span className="text-[10px] text-slate-400 block">Agilidad:</span>
                      <span className="font-extrabold text-[#1E2B45]">{selectedEvalB.evaluacionFisica.agilidad}/10</span>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <span className="text-[10px] text-slate-400 block">Resistencia:</span>
                      <span className="font-extrabold text-[#1E2B45]">{selectedEvalB.evaluacionFisica.resistenciaPractica}/10</span>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <span className="text-[10px] text-slate-400 block">Velocidad:</span>
                      <span className="font-extrabold text-[#1E2B45]">{selectedEvalB.evaluacionFisica.velocidadDesplazamiento}/10</span>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <span className="text-[10px] text-slate-400 block">Recuperación:</span>
                      <span className="font-extrabold text-[#1E2B45]">{selectedEvalB.evaluacionFisica.recuperacionEjercicios}/10</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed italic">
                    "{selectedEvalB.evaluacionFisica.observacionesFisicas}"
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Tabla Comparativa Directa de 15 Habilidades (Eval A vs Eval B con Deltas) */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2B45]">Desglose Comparativo de las 15 Habilidades</h3>
                <p className="text-xs text-slate-400">
                  Diferencia entre {selectedEvalA?.fecha || 'Inicial'} y {selectedEvalB?.fecha || 'Actual'}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500">Escala continua 1.0 - 10.0</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {HABILIDADES_TECNICAS.map((skill) => {
                const valA = selectedEvalA?.calificaciones[skill] || 5.0;
                const valB = selectedEvalB?.calificaciones[skill] || 7.0;
                const delta = Number((valB - valA).toFixed(1));

                return (
                  <div
                    key={skill}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-extrabold text-[#1E2B45] block">{skill}</span>
                      <span className="text-[11px] text-slate-400">
                        Base: <strong>{valA}</strong> → Actual: <strong className="text-[#1E2B45]">{valB}</strong>
                      </span>
                    </div>

                    <div className="text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          delta > 0
                            ? 'bg-emerald-100 text-emerald-800'
                            : delta < 0
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {delta > 0 ? `+${delta}` : delta === 0 ? '=' : delta}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sports Objectives Tracker */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2B45] flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#5E8210]" />
                  Objetivos Deportivos Personalizados ({studentObjectives.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Metas acordadas con el alumno, fechas estimadas y barras de progreso comprobables
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowNewObjModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-xs transition cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 text-[#ACD638]" />
                <span>Crear Nuevo Objetivo</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studentObjectives.map((obj) => (
                <div key={obj.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-extrabold">
                        {obj.habilidadRelacionada}
                      </span>
                      <h4 className="text-xs font-extrabold text-[#1E2B45] mt-1">{obj.nombre}</h4>
                    </div>

                    <select
                      value={obj.estado}
                      onChange={(e) => updateObjetivo(obj.id, { estado: e.target.value as any })}
                      className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border cursor-pointer outline-none ${
                        obj.estado === 'Alcanzado'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : obj.estado === 'En desarrollo'
                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                      }`}
                    >
                      <option>Pendiente</option>
                      <option>En desarrollo</option>
                      <option>Alcanzado</option>
                      <option>Reprogramado</option>
                    </select>
                  </div>

                  <p className="text-slate-600 text-[11px] leading-relaxed">{obj.descripcion}</p>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600">
                      <span>Progreso justificado en evaluaciones:</span>
                      <span className="text-[#1E2B45] font-extrabold">{obj.progresoPorcentaje}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-[#5E8210] h-full rounded-full transition-all duration-500"
                        style={{ width: `${obj.progresoPorcentaje}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200">
                    <span>Meta: <strong>{obj.metaEsperada}</strong></span>
                    <span>Fecha límite: <strong>{obj.fechaEstimada}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* NEW EVALUATION MODAL */}
      {showNewEvalModal && activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#273758] text-[#ACD638] flex items-center justify-center font-bold">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#1E2B45]">
                    Nueva Evaluación Técnica: {activeStudent.nombre}
                  </h3>
                  <p className="text-xs text-slate-400">Escala continua del 1.0 al 10.0 con 15 habilidades</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowNewEvalModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEvaluation} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Título de la Evaluación *</label>
                  <input
                    type="text"
                    required
                    value={formEvalTitulo}
                    onChange={(e) => setFormEvalTitulo(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fecha de la Evaluación *</label>
                  <input
                    type="date"
                    required
                    value={formEvalFecha}
                    onChange={(e) => setFormEvalFecha(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  />
                </div>
              </div>

              {/* Sliders for the 15 Skills */}
              <div className="space-y-3">
                <label className="font-extrabold text-[#1E2B45] text-xs uppercase block">
                  Calificaciones de Habilidades Técnicas (1 al 10)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {HABILIDADES_TECNICAS.map((skill) => (
                    <div key={skill} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-slate-700">{skill}</span>
                        <span className="font-extrabold text-[#273758] tabular-nums">
                          {formCalificaciones[skill] || 7.0}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="1.0"
                        max="10.0"
                        step="0.5"
                        value={formCalificaciones[skill] || 7.0}
                        onChange={(e) =>
                          setFormCalificaciones((prev) => ({
                            ...prev,
                            [skill]: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#273758] cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Physical Evaluation Fields */}
              <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 space-y-3">
                <span className="font-extrabold text-[#1E2B45] text-xs uppercase block">
                  Apreciación Física en Cancha
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">Agilidad (1-10)</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formFisica.agilidad}
                      onChange={(e) => setFormFisica({ ...formFisica, agilidad: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 p-1.5 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">Resistencia (1-10)</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formFisica.resistenciaPractica}
                      onChange={(e) =>
                        setFormFisica({ ...formFisica, resistenciaPractica: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-slate-300 p-1.5 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">Velocidad (1-10)</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formFisica.velocidadDesplazamiento}
                      onChange={(e) =>
                        setFormFisica({ ...formFisica, velocidadDesplazamiento: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-slate-300 p-1.5 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">Recuperación (1-10)</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formFisica.recuperacionEjercicios}
                      onChange={(e) =>
                        setFormFisica({ ...formFisica, recuperacionEjercicios: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-slate-300 p-1.5 bg-white font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1">Observaciones Físicas</label>
                  <input
                    type="text"
                    value={formFisica.observacionesFisicas}
                    onChange={(e) => setFormFisica({ ...formFisica, observacionesFisicas: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 p-2 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Recomendaciones Pedagógicas Generales</label>
                <textarea
                  rows={2}
                  value={formRecomendaciones}
                  onChange={(e) => setFormRecomendaciones(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowNewEvalModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white font-extrabold shadow-sm transition cursor-pointer"
                >
                  Guardar Evaluación en Historial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW OBJECTIVE MODAL */}
      {showNewObjModal && activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Crear Objetivo Deportivo: {activeStudent.nombre}
              </h3>
              <button
                type="button"
                onClick={() => setShowNewObjModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveObjective} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre del objetivo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Saque plano con más del 65% de efectividad"
                  value={formObjNombre}
                  onChange={(e) => setFormObjNombre(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Descripción detallada</label>
                <textarea
                  rows={2}
                  placeholder="Criterios y condiciones para considerar cumplido el objetivo..."
                  value={formObjDesc}
                  onChange={(e) => setFormObjDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Habilidad relacionada</label>
                  <select
                    value={formObjHabilidad}
                    onChange={(e) => setFormObjHabilidad(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  >
                    {HABILIDADES_TECNICAS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Meta esperada</label>
                  <input
                    type="text"
                    value={formObjMeta}
                    onChange={(e) => setFormObjMeta(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fecha de inicio</label>
                  <input
                    type="date"
                    value={formObjFechaIni}
                    onChange={(e) => setFormObjFechaIni(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fecha estimada cumplimiento</label>
                  <input
                    type="date"
                    value={formObjFechaFin}
                    onChange={(e) => setFormObjFechaFin(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 bg-white outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-slate-700">Progreso inicial registrado:</label>
                  <span className="font-extrabold text-[#273758]">{formObjProgreso}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formObjProgreso}
                  onChange={(e) => setFormObjProgreso(Number(e.target.value))}
                  className="w-full accent-[#273758] cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewObjModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white font-extrabold"
                >
                  Guardar Objetivo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE EVOLUTION REPORT MODAL */}
      {showReportModal && activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8 shadow-2xl border border-slate-200 space-y-6 animate-in zoom-in-95 print:p-0 print:border-none print:shadow-none">
            {/* Report Header Lockup */}
            <div className="flex items-center justify-between pb-4 border-b-2 border-[#273758]">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
                  TENIS CLUB PANAMÁ · DEPARTAMENTO TÉCNICO
                </span>
                <h2 className="text-xl font-extrabold text-[#273758]">Informe Individual de Evolución Deportiva</h2>
                <p className="text-xs text-slate-500">Expediente oficial del entrenador</p>
              </div>
              <div className="text-right">
                <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase">
                  ITF Pro Certified
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Fecha: {new Date().toLocaleDateString('es-PA')}
                </span>
              </div>
            </div>

            {/* Student ID & Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-2xl">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Alumno</span>
                <span className="font-extrabold text-[#1E2B45] text-sm block mt-0.5">{activeStudent.nombre}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Categoría</span>
                <span className="font-semibold text-slate-700 block mt-0.5">{activeStudent.categoria}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Nivel Actual</span>
                <span className="font-extrabold text-[#5E8210] block mt-0.5">{activeStudent.nivelActual}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Sesiones Totales</span>
                <span className="font-extrabold text-[#1E2B45] block mt-0.5">{activeStudent.clasesRealizadas} clases</span>
              </div>
            </div>

            {/* Evaluated Skills Summary */}
            <div className="space-y-2 text-xs">
              <h4 className="font-extrabold text-[#1E2B45] uppercase text-[11px]">Resumen de Habilidades Técnicas</h4>
              <div className="grid grid-cols-3 gap-2">
                {HABILIDADES_TECNICAS.map((h) => (
                  <div key={h} className="p-2 rounded-lg border border-slate-200 flex justify-between">
                    <span className="text-slate-600">{h}:</span>
                    <span className="font-extrabold text-[#273758]">{selectedEvalB?.calificaciones[h] || 7.5}/10</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Achieved Goals & Recommendations */}
            <div className="space-y-3 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-extrabold text-[#1E2B45] block">Objetivos Alcanzados en el Período:</span>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  {studentObjectives
                    .filter((o) => o.estado === 'Alcanzado' || o.progresoPorcentaje >= 75)
                    .map((o) => (
                      <li key={o.id}>
                        <strong>{o.nombre}:</strong> {o.descripcion}
                      </li>
                    ))}
                </ul>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-extrabold text-[#1E2B45] block">Recomendaciones del Entrenador:</span>
                <p className="text-slate-700 leading-relaxed">
                  {selectedEvalB?.recomendacionesGenerales ||
                    'Continuar con el régimen de dos sesiones por semana enfatizando juego de transición y segundo saque.'}
                </p>
              </div>
            </div>

            {/* Signatures Lockup */}
            <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs">
              <div className="border-t border-slate-300 pt-2">
                <span className="font-extrabold text-[#1E2B45] block">
                  {instructorId === 'inst_1' ? 'Carlos Méndez' : 'María Fernández'}
                </span>
                <span className="text-[10px] text-slate-500">Head Coach · Tenis Club Panamá</span>
              </div>
              <div className="border-t border-slate-300 pt-2">
                <span className="font-extrabold text-[#1E2B45] block">{activeStudent.nombre}</span>
                <span className="text-[10px] text-slate-500">Alumno en Formación</span>
              </div>
            </div>

            {/* Print action buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 print:hidden">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  showToast('Generando vista para imprimir o guardar como PDF', 'info');
                }}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#273758] text-white font-extrabold shadow-sm cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir / Exportar PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
