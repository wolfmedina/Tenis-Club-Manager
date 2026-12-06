import React, { useState, useMemo } from 'react';
import {
  Megaphone,
  BarChart3,
  Plus,
  History,
  FileText,
  Smartphone,
  Bell,
  Layers,
  Send,
  Clock,
  Save,
  Copy,
  Archive,
  Edit3,
  Users,
  CheckCircle2,
  Eye,
  X,
  Paperclip,
  Link2,
  Image as ImageIcon,
  ShieldAlert,
  Play,
  Sliders,
  Sparkles,
  Bold,
  Italic,
  Heading2,
  List,
  Search,
  Lock,
  ExternalLink,
  Ban,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useComunicacionesState,
  resolveSegmentacion,
  TIPOS_COMUNICADO,
  CLASIFICACION_POR_TIPO,
  EMPTY_SEGMENTACION,
  type CanalComunicado,
  type ClasificacionComunicado,
  type Comunicado,
  type EstadoAutorizacionPush,
  type EstadoComunicado,
  type PlantillaComunicado,
  type PrioridadComunicado,
  type SegmentacionConfig,
  type TipoComunicado,
} from '../../../services/comunicacionesState';
import { FormattedComunicadoBody } from '../../modals/ComunicadoDetailModal';

type SubTab = 'dashboard' | 'composer' | 'historial' | 'plantillas' | 'web_push' | 'integracion';

const CURATED_IMAGES = [
  { label: 'Sin imagen', url: '' },
  { label: 'Canchas Club Panamá (Noche)', url: '/assets/photos/privadas/privada_01.webp' },
  { label: 'Complejo Costa del Este', url: '/assets/photos/privadas/privada_02.webp' },
  { label: 'Pistas de Arcilla', url: '/assets/photos/privadas/privada_03.webp' },
];

const CURATED_ATTACHMENTS = [
  { label: 'Sin archivo adjunto', value: '' },
  { label: 'Reglamento_Oficial_Torneo_2026.pdf (1.8 MB)', value: 'Reglamento_Oficial_Torneo_2026.pdf|application/pdf|1.8 MB' },
  { label: 'Guia_Uso_Manager_Instructores.pdf (1.2 MB)', value: 'Guia_Uso_Manager_Instructores.pdf|application/pdf|1.2 MB' },
  { label: 'Calendario_Mantenimiento_Sedes.xlsx (420 KB)', value: 'Calendario_Mantenimiento_Sedes.xlsx|application/vnd.ms-excel|420 KB' },
];

const PROVINCIAS_PANAMA = ['Panamá', 'Panamá Oeste', 'Chiriquí', 'Colón'];

export const AdminComunicacionesView: React.FC = () => {
  const { state, currentUser, showToast } = useApp();
  const {
    directory,
    comunicados,
    plantillas,
    dispositivos,
    preferencias,
    createOrUpdateComunicado,
    duplicateComunicado,
    archiveComunicado,
    cancelScheduledComunicado,
    simulatePublishArrival,
    updatePlantilla,
    setDispositivoAutorizacionDemo,
    updateUserPreferencia,
  } = useComunicacionesState(state);

  // Strict Permission Guard (§10)
  if (currentUser.rol !== 'superadmin') {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center max-w-xl mx-auto my-8 space-y-3">
        <Lock className="w-10 h-10 text-rose-600 mx-auto" />
        <h2 className="text-lg font-extrabold text-[#1E2B45]">
          Acceso exclusivo del Super Admin
        </h2>
        <p className="text-xs text-slate-600">
          Solamente la administración general (Super Manager) puede crear, segmentar y publicar comunicados. Los instructores y administradores de instalaciones reciben sus mensajes desde la campana de notificaciones superior.
        </p>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState<SubTab>('dashboard');

  // Dashboard Filters
  const [dashPeriodo, setDashPeriodo] = useState<'todo' | 'hoy' | '7dias' | '30dias'>('todo');
  const [dashSegmento, setDashSegmento] = useState<'todos' | 'jugador' | 'instructor' | 'instalacion'>('todos');

  // History Filters
  const [histTab, setHistTab] = useState<'Todos' | EstadoComunicado>('Todos');
  const [histSearch, setHistSearch] = useState('');
  const [histPrioridad, setHistPrioridad] = useState<string>('todas');

  // Composer State
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [titulo, setTitulo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [tipoComunicado, setTipoComunicado] = useState<TipoComunicado>('Avisos institucionales');
  const [clasificacion, setClasificacion] = useState<ClasificacionComunicado>('Administrativo / Operativo');
  const [prioridad, setPrioridad] = useState<PrioridadComunicado>('Normal');
  const [canal, setCanal] = useState<CanalComunicado>('ambos');
  const [imagenUrl, setImagenUrl] = useState('');
  const [archivoPreset, setArchivoPreset] = useState('');
  const [enlaceTipo, setEnlaceTipo] = useState<'Interno' | 'Externo'>('Interno');
  const [enlaceUrl, setEnlaceUrl] = useState('');
  const [ctaTexto, setCtaTexto] = useState('');
  const [fechaPub, setFechaPub] = useState(new Date().toISOString().slice(0, 10));
  const [horaPub, setHoraPub] = useState('09:00');
  const [fechaVenc, setFechaVenc] = useState('');
  const [segmentacion, setSegmentacion] = useState<SegmentacionConfig>(EMPTY_SEGMENTACION);
  const [userSearchText, setUserSearchText] = useState('');

  // Modals
  const [recipientsModal, setRecipientsModal] = useState<Comunicado | null>(null);
  const [previewRecipientsModalOpen, setPreviewRecipientsModalOpen] = useState(false);
  const [statsModal, setStatsModal] = useState<Comunicado | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<PlantillaComunicado | null>(null);
  const [tplTitleDraft, setTplTitleDraft] = useState('');
  const [tplMsgDraft, setTplMsgDraft] = useState('');
  const [tplCtaDraft, setTplCtaDraft] = useState('');
  const [tplClasifDraft, setTplClasifDraft] = useState<ClasificacionComunicado>('Administrativo / Operativo');

  // Visual Web Push Emulator Banner (DEMO)
  const [emulatedPush, setEmulatedPush] = useState<Comunicado | null>(null);

  // Manager <-> PWA Integration Local Preview Profile
  const [previewProfileId, setPreviewProfileId] = useState<string>('u_maria');

  // 1. Live Segmentation Calculation in Composer
  const liveSegResult = useMemo(() => {
    return resolveSegmentacion(segmentacion, directory, clasificacion, preferencias);
  }, [segmentacion, directory, clasificacion, preferencias]);

  // 2. Dashboard Metrics & Charts Calculation
  const dashboardData = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const msPerDay = 86400000;
    const nowTime = Date.now();

    const matchesPeriod = (fecha: string) => {
      if (dashPeriodo === 'todo') return true;
      if (dashPeriodo === 'hoy') return fecha === todayStr;
      const diffDays = Math.floor((nowTime - new Date(`${fecha}T12:00:00`).getTime()) / msPerDay);
      if (dashPeriodo === '7dias') return diffDays <= 7;
      if (dashPeriodo === '30dias') return diffDays <= 30;
      return true;
    };

    const matchesSeg = (c: Comunicado) => {
      if (dashSegmento === 'todos') return true;
      return c.destinatariosSnapshot.some((d) => d.tipoUsuario === dashSegmento);
    };

    const scoped = comunicados.filter((c) => matchesPeriod(c.fechaPublicacion) && matchesSeg(c));
    const publicados = scoped.filter((c) => c.estado === 'Publicado');
    const programados = scoped.filter((c) => c.estado === 'Programado');
    const borradores = scoped.filter((c) => c.estado === 'Borrador');

    const uniqueRecipientsSet = new Set<string>();
    let internasLeidas = 0;
    let internasPendientes = 0;
    const byUserType = { jugador: 0, instructor: 0, instalacion: 0 };

    publicados.forEach((c) => {
      c.destinatariosSnapshot.forEach((d) => {
        if (dashSegmento === 'todos' || d.tipoUsuario === dashSegmento) {
          uniqueRecipientsSet.add(d.usuarioId);
        }
      });

      const entregas = Object.values(c.entregasInternas || {});
      entregas.forEach((e) => {
        if (dashSegmento !== 'todos' && e.tipoUsuario !== dashSegmento) return;
        if (e.leido) internasLeidas += 1;
        else internasPendientes += 1;
      });

      const hasJug = c.destinatariosSnapshot.some((d) => d.tipoUsuario === 'jugador');
      const hasInst = c.destinatariosSnapshot.some((d) => d.tipoUsuario === 'instructor');
      const hasSede = c.destinatariosSnapshot.some((d) => d.tipoUsuario === 'instalacion');
      if (hasJug) byUserType.jugador += 1;
      if (hasInst) byUserType.instructor += 1;
      if (hasSede) byUserType.instalacion += 1;
    });

    const totalEntregas = internasLeidas + internasPendientes;
    const tasaLectura = totalEntregas > 0 ? Math.round((internasLeidas / totalEntregas) * 100) : 0;

    return {
      publicadosCount: publicados.length,
      programadosCount: programados.length,
      borradoresCount: borradores.length,
      destinatariosUnicos: uniqueRecipientsSet.size,
      internasLeidas,
      internasPendientes,
      tasaLectura,
      byUserType,
      publicadosList: publicados,
    };
  }, [comunicados, dashPeriodo, dashSegmento]);

  // 3. History Filtered List
  const filteredHistory = useMemo(() => {
    return comunicados
      .filter((c) => {
        if (histTab !== 'Todos' && c.estado !== histTab) return false;
        if (histPrioridad !== 'todas' && c.prioridad !== histPrioridad) return false;
        if (histSearch.trim()) {
          const q = histSearch.toLowerCase();
          const hit =
            c.titulo.toLowerCase().includes(q) ||
            c.tipoComunicado.toLowerCase().includes(q) ||
            c.segmentoResumen.toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) =>
        `${b.fechaPublicacion} ${b.horaPublicacion}`.localeCompare(
          `${a.fechaPublicacion} ${a.horaPublicacion}`
        )
      );
  }, [comunicados, histTab, histPrioridad, histSearch]);

  // Helpers
  const resetComposer = () => {
    setEditingId(undefined);
    setTitulo('');
    setMensaje('');
    setTipoComunicado('Avisos institucionales');
    setClasificacion('Administrativo / Operativo');
    setPrioridad('Normal');
    setCanal('ambos');
    setImagenUrl('');
    setArchivoPreset('');
    setEnlaceTipo('Interno');
    setEnlaceUrl('');
    setCtaTexto('');
    setFechaPub(new Date().toISOString().slice(0, 10));
    setHoraPub('09:00');
    setFechaVenc('');
    setSegmentacion(EMPTY_SEGMENTACION);
  };

  const loadComunicadoIntoComposer = (c: Comunicado) => {
    setEditingId(c.comunicadoId);
    setTitulo(c.titulo);
    setMensaje(c.mensaje);
    setTipoComunicado(c.tipoComunicado);
    setClasificacion(c.clasificacion);
    setPrioridad(c.prioridad);
    setCanal(c.canal);
    setImagenUrl(c.imagenUrl || '');
    setArchivoPreset(
      c.archivoAdjunto
        ? `${c.archivoAdjunto.nombre}|${c.archivoAdjunto.tipo}|${c.archivoAdjunto.tamano}`
        : ''
    );
    setEnlaceTipo(c.enlace?.tipo || 'Interno');
    setEnlaceUrl(c.enlace?.url || '');
    setCtaTexto(c.ctaTexto || '');
    setFechaPub(c.fechaPublicacion);
    setHoraPub(c.horaPublicacion);
    setFechaVenc(c.fechaVencimiento || '');
    setSegmentacion(c.segmentacion);
    setActiveTab('composer');
  };

  const applyTemplateToComposer = (tpl: PlantillaComunicado) => {
    setEditingId(undefined);
    setTitulo(tpl.tituloBase);
    setMensaje(tpl.mensajeBase);
    setTipoComunicado(tpl.tipoComunicado);
    setClasificacion(tpl.clasificacion);
    setPrioridad(tpl.prioridadSugerida);
    setCtaTexto(tpl.ctaBase || '');
    setActiveTab('composer');
    showToast(`Plantilla "${tpl.nombre}" cargada en el redactor.`, 'info');
  };

  const insertFormatToken = (tokenType: 'bold' | 'italic' | 'heading' | 'list') => {
    if (tokenType === 'bold') setMensaje((m) => `${m}${m ? ' ' : ''}**texto destacado**`);
    else if (tokenType === 'italic') setMensaje((m) => `${m}${m ? ' ' : ''}_texto en cursiva_`);
    else if (tokenType === 'heading') setMensaje((m) => `${m}${m ? '\n' : ''}## Subtítulo de sección\n`);
    else if (tokenType === 'list') setMensaje((m) => `${m}${m ? '\n' : ''}- Punto informativo\n`);
  };

  const handleSaveComunicado = (targetEstado: EstadoComunicado) => {
    if (!titulo.trim() || !mensaje.trim()) {
      showToast('Debes completar el título y el mensaje del comunicado.', 'error');
      return;
    }
    if (targetEstado !== 'Borrador' && liveSegResult.destinatarios.length === 0) {
      showToast('Selecciona al menos un segmento con destinatarios válidos antes de publicar o programar.', 'error');
      return;
    }

    let parsedAttachment: Comunicado['archivoAdjunto'] | undefined;
    if (archivoPreset && (canal === 'interna' || canal === 'ambos')) {
      const [nombre, tipo, tamano] = archivoPreset.split('|');
      if (nombre) parsedAttachment = { nombre, tipo: tipo || 'application/pdf', tamano: tamano || '1 MB' };
    }

    const saved = createOrUpdateComunicado(
      {
        titulo: titulo.trim(),
        mensaje: mensaje.trim(),
        tipoComunicado,
        clasificacion,
        prioridad,
        canal,
        imagenUrl: imagenUrl.trim() || undefined,
        archivoAdjunto: parsedAttachment,
        enlace: enlaceUrl.trim() ? { url: enlaceUrl.trim(), tipo: enlaceTipo } : undefined,
        ctaTexto: ctaTexto.trim() || undefined,
        segmentacion,
        estado: targetEstado,
        fechaPublicacion: fechaPub || new Date().toISOString().slice(0, 10),
        horaPublicacion: horaPub || '09:00',
        fechaVencimiento: fechaVenc || undefined,
        creadoPorId: currentUser.id,
        creadoPorNombre: currentUser.nombre,
      },
      editingId
    );

    showToast(
      targetEstado === 'Publicado'
        ? `Comunicado publicado para ${saved.destinatariosIds.length} destinatarios únicos.`
        : targetEstado === 'Programado'
          ? `Comunicado programado para el ${saved.fechaPublicacion} a las ${saved.horaPublicacion}.`
          : 'Borrador guardado en el historial de comunicaciones.',
      'success'
    );
    resetComposer();
    setActiveTab('historial');
  };

  // Filtered community directory for specific user picker
  const filteredSpecificUsers = useMemo(() => {
    const q = userSearchText.trim().toLowerCase();
    return directory.filter(
      (u) => !q || u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.provincia.toLowerCase().includes(q)
    );
  }, [directory, userSearchText]);

  // Local profile preview data (§11)
  const previewInboxForProfile = useMemo(() => {
    return comunicados
      .filter((c) => c.estado === 'Publicado' && (c.canal === 'interna' || c.canal === 'ambos'))
      .filter((c) => Boolean(c.entregasInternas[previewProfileId]))
      .sort((a, b) =>
        `${b.fechaPublicacion} ${b.horaPublicacion}`.localeCompare(
          `${a.fechaPublicacion} ${a.horaPublicacion}`
        )
      );
  }, [comunicados, previewProfileId]);

  const previewUserMeta = directory.find((d) => d.usuarioId === previewProfileId);

  return (
    <div className="space-y-6">
      {/* MODULE HEADER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#5E8210] mb-1">
            Exclusivo Super Admin · Canales internos y Web Push nativo
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E2B45] tracking-tight">
            Centro de Comunicaciones
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Emisión segmentada de avisos institucionales, deportivos y comerciales para jugadores (PWA), instructores e instalaciones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              resetComposer();
              setActiveTab('composer');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Comunicado</span>
          </button>
        </div>
      </div>

      {/* MAIN SUB-NAVIGATION */}
      <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-xs flex items-center gap-1 overflow-x-auto no-scrollbar">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
          { id: 'composer', label: editingId ? 'Editar Comunicado' : 'Crear Comunicado', icon: Megaphone },
          { id: 'historial', label: `Historial (${comunicados.length})`, icon: History },
          { id: 'plantillas', label: `Plantillas (${plantillas.length})`, icon: FileText },
          { id: 'web_push', label: 'Web Push Nativo (DEMO)', icon: Bell },
          { id: 'integracion', label: 'Vista Previa Manager & PWA', icon: Smartphone },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as SubTab)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#273758] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#1E2B45]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: DASHBOARD DE COMUNICACIONES                                    */}
      {/* ===================================================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-500">Período:</span>
              {(['todo', 'hoy', '7dias', '30dias'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setDashPeriodo(p)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap cursor-pointer ${
                    dashPeriodo === p
                      ? 'bg-[#273758] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p === 'todo' ? 'Todo' : p === 'hoy' ? 'Hoy' : p === '7dias' ? 'Últimos 7 días' : 'Últimos 30 días'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-slate-500">Segmento:</span>
              <select
                value={dashSegmento}
                onChange={(e) => setDashSegmento(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-[#1E2B45]"
              >
                <option value="todos">Todos los tipos de usuario</option>
                <option value="jugador">Jugadores (PWA)</option>
                <option value="instructor">Instructores (Manager)</option>
                <option value="instalacion">Instalaciones (Manager)</option>
              </select>
            </div>
          </div>

          {/* 8 KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-bold text-slate-500 block">Comunicados publicados</span>
              <span className="text-2xl font-black text-[#1E2B45] tabular-nums mt-1 block">
                {dashboardData.publicadosCount}
              </span>
              <span className="text-[11px] text-slate-400">En canales autorizados</span>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-bold text-slate-500 block">Comunicados programados</span>
              <span className="text-2xl font-black text-indigo-700 tabular-nums mt-1 block">
                {dashboardData.programadosCount}
              </span>
              <span className="text-[11px] text-slate-400">Pendientes de emisión</span>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-bold text-slate-500 block">Borradores</span>
              <span className="text-2xl font-black text-slate-700 tabular-nums mt-1 block">
                {dashboardData.borradoresCount}
              </span>
              <span className="text-[11px] text-slate-400">En edición interna</span>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-bold text-slate-500 block">Destinatarios únicos</span>
              <span className="text-2xl font-black text-[#273758] tabular-nums mt-1 block">
                {dashboardData.destinatariosUnicos}
              </span>
              <span className="text-[11px] text-slate-400">Deduplicados por ID</span>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-bold text-emerald-700 block">Notificaciones internas leídas</span>
              <span className="text-2xl font-black text-emerald-700 tabular-nums mt-1 block">
                {dashboardData.internasLeidas}
              </span>
              <span className="text-[11px] text-slate-400">Confirmadas en bandeja interna</span>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-bold text-amber-700 block">Pendientes de lectura</span>
              <span className="text-2xl font-black text-amber-700 tabular-nums mt-1 block">
                {dashboardData.internasPendientes}
              </span>
              <span className="text-[11px] text-slate-400">Sin abrir en Manager / PWA</span>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-bold text-slate-500 block">Tasa de lectura interna</span>
              <span className="text-2xl font-black text-[#5E8210] tabular-nums mt-1 block">
                {dashboardData.tasaLectura}%
              </span>
              <span className="text-[11px] text-slate-400">Solo canal interno (real)</span>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-bold text-slate-500 block">Web Push nativo</span>
              <span className="text-sm font-extrabold text-[#1E2B45] mt-1.5 block">
                Sin lectura rastreada
              </span>
              <span className="text-[11px] text-slate-400">No se inventan confirmaciones push</span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Comunicaciones por tipo de usuario */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2B45]">
                  Comunicaciones por tipo de usuario
                </h3>
                <p className="text-xs text-slate-500">
                  Alcance de comunicados publicados según perfil de comunidad.
                </p>
              </div>
              <div className="space-y-3.5">
                {[
                  { label: 'Jugadores (App PWA)', count: dashboardData.byUserType.jugador, color: 'bg-[#273758]' },
                  { label: 'Instructores (Manager)', count: dashboardData.byUserType.instructor, color: 'bg-[#5E8210]' },
                  { label: 'Instalaciones (Manager)', count: dashboardData.byUserType.instalacion, color: 'bg-sky-600' },
                ].map((row) => {
                  const maxVal = Math.max(
                    1,
                    dashboardData.byUserType.jugador,
                    dashboardData.byUserType.instructor,
                    dashboardData.byUserType.instalacion
                  );
                  const pct = Math.round((row.count / maxVal) * 100);
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#1E2B45]">{row.label}</span>
                        <span className="font-black text-slate-700 tabular-nums">{row.count} comunicados</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chart 2: Tasa de lectura interna por comunicado */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2B45]">
                  Tasa de lectura interna por comunicado publicado
                </h3>
                <p className="text-xs text-slate-500">
                  Seguimiento de apertura exclusivamente dentro de la bandeja interna del Manager y PWA.
                </p>
              </div>
              {dashboardData.publicadosList.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  No hay comunicados publicados en el filtro actual.
                </p>
              ) : (
                <div className="space-y-3">
                  {dashboardData.publicadosList.slice(0, 5).map((c) => {
                    const ents = Object.values(c.entregasInternas || {});
                    const read = ents.filter((e) => e.leido).length;
                    const rate = ents.length > 0 ? Math.round((read / ents.length) * 100) : 0;
                    return (
                      <div key={c.comunicadoId} className="space-y-1">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="font-bold text-[#1E2B45] truncate">{c.titulo}</span>
                          <span className="font-black text-[#5E8210] tabular-nums shrink-0">
                            {read}/{ents.length} ({rate}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full rounded-full bg-[#ACD638]" style={{ width: `${rate}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: CREACIÓN DE COMUNICADOS + VISTA PREVIA DUAL                    */}
      {/* ===================================================================== */}
      {activeTab === 'composer' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT: COMPOSER FORM */}
          <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-[#1E2B45]">
                  {editingId ? 'Editar Comunicado' : 'Redactar Nuevo Comunicado'}
                </h2>
                <p className="text-xs text-slate-500">
                  Solo canales autorizados: Notificación interna y Web Push nativo.
                </p>
              </div>
              <select
                value=""
                onChange={(e) => {
                  const found = plantillas.find((p) => p.plantillaId === e.target.value);
                  if (found) applyTemplateToComposer(found);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-[#1E2B45]"
              >
                <option value="">Cargar plantilla editable...</option>
                {plantillas.map((p) => (
                  <option key={p.plantillaId} value={p.plantillaId}>
                    {p.nombre} ({p.clasificacion === 'Comercial / Promocional' ? 'Comercial' : 'Admin'})
                  </option>
                ))}
              </select>
            </div>

            {/* Título & Clasificación */}
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título del comunicado *</label>
                <input
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ej. Actualización de horarios y convocatoria oficial de diciembre"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#273758]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tipo de comunicado</label>
                  <select
                    value={tipoComunicado}
                    onChange={(e) => {
                      const nextTipo = e.target.value as TipoComunicado;
                      setTipoComunicado(nextTipo);
                      setClasificacion(CLASIFICACION_POR_TIPO[nextTipo]);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold"
                  >
                    {TIPOS_COMUNICADO.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Prioridad</label>
                  <select
                    value={prioridad}
                    onChange={(e) => setPrioridad(e.target.value as PrioridadComunicado)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Importante">Importante</option>
                    <option value="Urgente">Urgente</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Naturaleza (Preferencias)</label>
                  <select
                    value={clasificacion}
                    onChange={(e) => setClasificacion(e.target.value as ClasificacionComunicado)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold"
                  >
                    <option value="Administrativo / Operativo">Administrativo / Operativo</option>
                    <option value="Comercial / Promocional">Comercial / Promocional</option>
                  </select>
                </div>
              </div>

              {/* Rich Text Editor */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700">Mensaje y Editor de Texto *</label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => insertFormatToken('bold')}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      title="Negrita"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatToken('italic')}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      title="Cursiva"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatToken('heading')}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      title="Subtítulo"
                    >
                      <Heading2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatToken('list')}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      title="Lista"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={5}
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  placeholder="Redacta el comunicado. Puedes usar **negrita**, _cursiva_, ## subtítulos y - viñetas."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed focus:outline-none focus:border-[#273758]"
                />
              </div>

              {/* Channel Selector (Only 2 Authorized Channels) */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Canal de publicación autorizado *</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'interna', label: 'Solo Notificación Interna' },
                    { id: 'web_push', label: 'Solo Web Push Nativo' },
                    { id: 'ambos', label: 'Ambos Canales' },
                  ].map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setCanal(ch.id as CanalComunicado)}
                      className={`px-3 py-2 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                        canal === ch.id
                          ? 'bg-[#273758] border-[#273758] text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Media, Attachment, Link & CTA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Imagen opcional</label>
                  <select
                    value={imagenUrl}
                    onChange={(e) => setImagenUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    {CURATED_IMAGES.map((img) => (
                      <option key={img.label} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Adjunto opcional (solo interno)
                  </label>
                  <select
                    disabled={canal === 'web_push'}
                    value={archivoPreset}
                    onChange={(e) => setArchivoPreset(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 disabled:opacity-50"
                  >
                    {CURATED_ATTACHMENTS.map((att) => (
                      <option key={att.label} value={att.value}>
                        {att.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Enlace (interno o externo)</label>
                  <div className="flex gap-1.5">
                    <select
                      value={enlaceTipo}
                      onChange={(e) => setEnlaceTipo(e.target.value as 'Interno' | 'Externo')}
                      className="px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                    >
                      <option value="Interno">Interno</option>
                      <option value="Externo">Externo</option>
                    </select>
                    <input
                      type="text"
                      value={enlaceUrl}
                      onChange={(e) => setEnlaceUrl(e.target.value)}
                      placeholder={enlaceTipo === 'Interno' ? '#torneos o #calendario' : 'https://tenisclub.pa/...'}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Botón de llamada a la acción (opcional)</label>
                  <input
                    type="text"
                    value={ctaTexto}
                    onChange={(e) => setCtaTexto(e.target.value)}
                    placeholder="Ej. Ver detalles / Inscribirme"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              {/* Publish & Expiration Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fecha de publicación</label>
                  <input
                    type="date"
                    value={fechaPub}
                    onChange={(e) => setFechaPub(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hora de publicación</label>
                  <input
                    type="time"
                    value={horaPub}
                    onChange={(e) => setHoraPub(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fecha de vencimiento (opc.)</label>
                  <input
                    type="date"
                    value={fechaVenc}
                    onChange={(e) => setFechaVenc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
            </div>

            {/* SEGMENTATION BUILDER (ALL 15 COMBINABLE CRITERIA + DEDUP COUNTER) */}
            <div className="pt-4 border-t border-slate-100 space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">
                    Segmentación de Destinatarios (Combinable y Deduplicada)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Combina audiencias sin duplicar notificaciones si una persona pertenece a varios segmentos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewRecipientsModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#ACD638]/25 hover:bg-[#ACD638]/40 text-[#49670b] font-extrabold whitespace-nowrap cursor-pointer"
                >
                  {liveSegResult.destinatarios.length} destinatarios únicos
                </button>
              </div>

              {/* Audience Checkboxes (12 primary groups) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {(
                  [
                    ['todaComunidad', 'Toda la comunidad'],
                    ['todosJugadores', 'Todos los jugadores'],
                    ['jugadoresGratuitos', 'Jugadores gratuitos'],
                    ['jugadoresPremium', 'Jugadores Premium'],
                    ['jugadoresVencidos', 'Jugadores suscripción vencida'],
                    ['todosInstructores', 'Todos los instructores'],
                    ['instructoresActivos', 'Instructores activos'],
                    ['instructoresPendientes', 'Instructores pendientes aprobación'],
                    ['todasInstalaciones', 'Todas las instalaciones'],
                    ['instalacionesActivas', 'Instalaciones activas'],
                    ['instalacionesPendientes', 'Instalaciones pendientes afiliación'],
                    ['instalacionesVencidas', 'Instalaciones suscripción vencida'],
                  ] as [keyof SegmentacionConfig, string][]
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border cursor-pointer transition ${
                      segmentacion[key]
                        ? 'bg-[#273758]/5 border-[#273758] font-bold text-[#1E2B45]'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(segmentacion[key])}
                      onChange={(e) =>
                        setSegmentacion((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                    />
                    <span className="truncate">{label}</span>
                  </label>
                ))}
              </div>

              {/* Filter by Province & Facility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="font-bold text-[#1E2B45] block">Usuarios por provincia</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PROVINCIAS_PANAMA.map((prov) => {
                      const active = segmentacion.provincias.includes(prov);
                      return (
                        <button
                          key={prov}
                          type="button"
                          onClick={() =>
                            setSegmentacion((prev) => ({
                              ...prev,
                              provincias: active
                                ? prev.provincias.filter((p) => p !== prov)
                                : [...prev.provincias, prov],
                            }))
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            active
                              ? 'bg-[#273758] text-white'
                              : 'bg-white border border-slate-200 text-slate-600'
                          }`}
                        >
                          {prov}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="font-bold text-[#1E2B45] block">Usuarios por instalación</span>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {state.sedes.map((sede) => {
                      const active = segmentacion.sedeIds.includes(sede.id);
                      return (
                        <button
                          key={sede.id}
                          type="button"
                          onClick={() =>
                            setSegmentacion((prev) => ({
                              ...prev,
                              sedeIds: active
                                ? prev.sedeIds.filter((id) => id !== sede.id)
                                : [...prev.sedeIds, sede.id],
                            }))
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            active
                              ? 'bg-[#273758] text-white'
                              : 'bg-white border border-slate-200 text-slate-600'
                          }`}
                        >
                          {sede.nombre}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Specific Users Picker */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1E2B45]">Usuarios específicos ({segmentacion.usuariosEspecificosIds.length})</span>
                  <input
                    type="text"
                    value={userSearchText}
                    onChange={(e) => setUserSearchText(e.target.value)}
                    placeholder="Filtrar persona..."
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] w-44"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
                  {filteredSpecificUsers.map((u) => {
                    const checked = segmentacion.usuariosEspecificosIds.includes(u.usuarioId);
                    return (
                      <label
                        key={u.usuarioId}
                        className="flex items-center gap-2 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSegmentacion((prev) => ({
                              ...prev,
                              usuariosEspecificosIds: e.target.checked
                                ? [...prev.usuariosEspecificosIds, u.usuarioId]
                                : prev.usuariosEspecificosIds.filter((id) => id !== u.usuarioId),
                            }))
                          }
                        />
                        <span className="truncate font-semibold text-[#1E2B45]">{u.nombre}</span>
                        <span className="text-slate-400 shrink-0">({u.tipoUsuario})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Deduplication & Preference Summary Box */}
              <div className="p-3 rounded-xl bg-slate-100/80 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700">
                <span>
                  Destinatarios finales: <strong className="text-[#1E2B45] tabular-nums">{liveSegResult.destinatarios.length}</strong> · Duplicados evitados:{' '}
                  <strong className="tabular-nums">{liveSegResult.duplicadosEvitados}</strong> · Omitidos por preferencias comerciales:{' '}
                  <strong className="tabular-nums">{liveSegResult.omitidosPorPreferencias}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewRecipientsModalOpen(true)}
                  className="font-extrabold text-[#273758] hover:underline cursor-pointer"
                >
                  Inspeccionar destinatarios
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap justify-end gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetComposer}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancelar edición
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSaveComunicado('Borrador')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-extrabold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Guardar Borrador
              </button>
              <button
                type="button"
                onClick={() => handleSaveComunicado('Programado')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                Programar Publicación
              </button>
              <button
                type="button"
                onClick={() => handleSaveComunicado('Publicado')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5E8210] hover:bg-[#4d6a0d] text-white text-xs font-extrabold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Publicar Ahora
              </button>
            </div>
          </div>

          {/* RIGHT: INDEPENDENT LIVE PREVIEWS PER CHANNEL (§3) */}
          <div className="xl:col-span-5 space-y-5">
            {/* PREVIEW 1: INTERNAL NOTIFICATION (MANAGER & PWA) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <span className="text-[11px] font-bold text-[#5E8210] block">
                    Vista Previa Canal 1
                  </span>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">
                    Notificación Interna (Manager y PWA)
                  </h3>
                </div>
                <span className="text-xs font-bold text-slate-500">
                  {canal === 'web_push' ? 'Canal desactivado' : 'Activo'}
                </span>
              </div>

              {canal === 'web_push' ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
                  Este comunicado está configurado solo para Web Push nativo. Activa "Interna" o "Ambos" para entregar también en la bandeja interna.
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/40 p-4 space-y-3">
                  <div className="text-[11px] text-slate-500 flex items-center gap-2">
                    <span className="font-bold text-[#273758]">{tipoComunicado}</span>
                    <span>·</span>
                    <span className="font-bold">{prioridad}</span>
                    <span>·</span>
                    <span className="tabular-nums">{fechaPub}</span>
                  </div>
                  <h4 className="text-sm font-extrabold text-[#1E2B45]">
                    {titulo || 'Título del comunicado aparecerá aquí'}
                  </h4>
                  {imagenUrl && (
                    <img
                      src={imagenUrl}
                      alt="Vista previa comunicado"
                      referrerPolicy="no-referrer"
                      className="w-full h-36 object-cover rounded-lg border border-slate-200"
                    />
                  )}
                  <FormattedComunicadoBody
                    text={mensaje || 'El contenido formateado del comunicado se previsualizará aquí.'}
                  />
                  {archivoPreset && (
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center gap-2 text-xs text-[#1E2B45] font-bold">
                      <Paperclip className="w-3.5 h-3.5 text-[#273758]" />
                      <span className="truncate">{archivoPreset.split('|')[0]}</span>
                    </div>
                  )}
                  {(ctaTexto || enlaceUrl) && (
                    <div className="pt-1 flex items-center justify-between gap-2">
                      {enlaceUrl && (
                        <span className="text-[11px] text-slate-500 truncate">
                          Enlace ({enlaceTipo}): {enlaceUrl}
                        </span>
                      )}
                      {ctaTexto && (
                        <span className="px-3 py-1.5 rounded-lg bg-[#273758] text-white text-xs font-extrabold shrink-0">
                          {ctaTexto}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* PREVIEW 2: WEB PUSH NATIVE PREVIEW (§3 & §7) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <span className="text-[11px] font-bold text-indigo-700 block">
                    Vista Previa Canal 2
                  </span>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">
                    Notificación Web Push Nativa (Dispositivo)
                  </h3>
                </div>
                <span className="text-xs font-bold text-slate-500">
                  {canal === 'interna' ? 'Canal desactivado' : 'Activo'}
                </span>
              </div>

              {canal === 'interna' ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
                  Este comunicado se entregará únicamente dentro de la aplicación sin notificación push del navegador.
                </div>
              ) : (
                <div className="rounded-2xl bg-[#121C30] text-white p-4 shadow-md space-y-2 border border-white/10">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span className="font-bold text-[#ACD638]">Tenis Club Panamá · Web Push</span>
                    <span>ahora</span>
                  </div>
                  <p className="text-xs font-extrabold text-white leading-snug">
                    {titulo || 'Título de la notificación push'}
                  </p>
                  <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                    {(mensaje || 'Resumen breve visible en pantalla bloqueada o escritorio.').replace(/[#*_]/g, '')}
                  </p>
                  {ctaTexto && (
                    <div className="pt-1 flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded bg-white/10 text-[10px] font-bold text-[#ACD638]">
                        {ctaTexto}
                      </span>
                    </div>
                  )}
                </div>
              )}
              <p className="text-[11px] text-slate-400">
                Emulación visual DEMO. Solo la recibirán dispositivos cuya autorización simulada sea "Autorizado (DEMO)".
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: HISTORIAL DE COMUNICACIONES (5 TABS + DEMO TIME SIMULATION)    */}
      {/* ===================================================================== */}
      {activeTab === 'historial' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* 5 Exact Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto">
                {(['Todos', 'Publicado', 'Programado', 'Borrador', 'Archivado'] as const).map((st) => {
                  const label =
                    st === 'Todos'
                      ? 'Todos'
                      : st === 'Publicado'
                        ? 'Publicados'
                        : st === 'Programado'
                          ? 'Programados'
                          : st === 'Borrador'
                            ? 'Borradores'
                            : 'Archivados';
                  const count =
                    st === 'Todos'
                      ? comunicados.length
                      : comunicados.filter((c) => c.estado === st).length;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setHistTab(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition whitespace-nowrap cursor-pointer ${
                        histTab === st
                          ? 'bg-[#273758] text-white'
                          : 'text-slate-600 hover:text-[#1E2B45]'
                      }`}
                    >
                      {label} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={histSearch}
                    onChange={(e) => setHistSearch(e.target.value)}
                    placeholder="Buscar comunicado..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <select
                  value={histPrioridad}
                  onChange={(e) => setHistPrioridad(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700"
                >
                  <option value="todas">Toda prioridad</option>
                  <option value="Normal">Normal</option>
                  <option value="Importante">Importante</option>
                  <option value="Urgente">Urgente</option>
                </select>
              </div>
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              No hay comunicados en esta pestaña con los filtros actuales.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((c) => {
                const entregas = Object.values(c.entregasInternas || {});
                const leidos = entregas.filter((e) => e.leido).length;
                const tasa = entregas.length > 0 ? Math.round((leidos / entregas.length) * 100) : 0;

                return (
                  <div
                    key={c.comunicadoId}
                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span
                          className={`font-extrabold ${
                            c.estado === 'Publicado'
                              ? 'text-emerald-700'
                              : c.estado === 'Programado'
                                ? 'text-indigo-700'
                                : c.estado === 'Borrador'
                                  ? 'text-amber-700'
                                  : 'text-slate-500'
                          }`}
                        >
                          {c.estado}
                        </span>
                        <span>·</span>
                        <span>{c.tipoComunicado}</span>
                        <span>·</span>
                        <span
                          className={
                            c.prioridad === 'Urgente' ? 'text-rose-600 font-bold' : 'font-semibold'
                          }
                        >
                          Prioridad {c.prioridad}
                        </span>
                        <span>·</span>
                        <span>
                          Canal: {c.canal === 'ambos' ? 'Interna + Web Push' : c.canal === 'interna' ? 'Interna' : 'Web Push'}
                        </span>
                      </div>

                      <h3 className="text-sm font-extrabold text-[#1E2B45] truncate">
                        {c.titulo}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
                        <span>Segmento: <strong className="text-slate-700">{c.segmentoResumen}</strong></span>
                        <span>Destinatarios únicos: <strong className="text-[#1E2B45]">{c.destinatariosIds.length}</strong></span>
                        <span>Fecha pub.: {c.fechaPublicacion} {c.horaPublicacion}</span>
                        {c.estado === 'Publicado' && (c.canal === 'interna' || c.canal === 'ambos') && (
                          <span className="text-[#5E8210] font-bold">
                            Lectura interna: {leidos}/{entregas.length} ({tasa}%)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {(c.estado === 'Borrador' || c.estado === 'Programado') && (
                        <button
                          type="button"
                          onClick={() => loadComunicadoIntoComposer(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Editar
                        </button>
                      )}

                      {c.estado === 'Programado' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              simulatePublishArrival(c.comunicadoId);
                              showToast(`Publicación simulada ejecutada: "${c.titulo}" ya está Publicado.`, 'success');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#5E8210] hover:bg-[#4d6a0d] text-white text-xs font-extrabold cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            Simular llegada fecha (DEMO)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              cancelScheduledComunicado(c.comunicadoId);
                              showToast('Publicación programada cancelada (movida a Borradores).', 'info');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Cancelar programación
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          duplicateComunicado(c.comunicadoId);
                          showToast('Comunicado duplicado en Borradores.', 'info');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Duplicar
                      </button>

                      <button
                        type="button"
                        onClick={() => setRecipientsModal(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Destinatarios
                      </button>

                      {c.estado === 'Publicado' && (
                        <button
                          type="button"
                          onClick={() => setStatsModal(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold cursor-pointer"
                        >
                          <BarChart3 className="w-3.5 h-3.5" />
                          Lectura interna
                        </button>
                      )}

                      {c.estado !== 'Archivado' && (
                        <button
                          type="button"
                          onClick={() => {
                            archiveComunicado(c.comunicadoId);
                            showToast('Comunicado movido a Archivados.', 'info');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          Archivar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: 10 PLANTILLAS EDITABLES                                        */}
      {/* ===================================================================== */}
      {activeTab === 'plantillas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plantillas.map((tpl) => (
            <div
              key={tpl.plantillaId}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#5E8210]">{tpl.tipoComunicado}</span>
                  <span
                    className={`font-extrabold ${
                      tpl.clasificacion === 'Comercial / Promocional'
                        ? 'text-amber-700'
                        : 'text-[#273758]'
                    }`}
                  >
                    {tpl.clasificacion}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-[#1E2B45]">{tpl.nombre}</h3>
                <p className="text-xs font-bold text-slate-700">{tpl.tituloBase}</p>
                <p className="text-xs text-slate-500 line-clamp-3">
                  {tpl.mensajeBase.replace(/[#*_]/g, '')}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setEditingTemplate(tpl);
                    setTplTitleDraft(tpl.tituloBase);
                    setTplMsgDraft(tpl.mensajeBase);
                    setTplCtaDraft(tpl.ctaBase || '');
                    setTplClasifDraft(tpl.clasificacion);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Editar plantilla
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplateToComposer(tpl)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Usar en redactor
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: WEB PUSH NATIVO (ARQUITECTURA Y EMULACIÓN DEMO)                */}
      {/* ===================================================================== */}
      {activeTab === 'web_push' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-extrabold text-[#1E2B45]">
                  Arquitectura Web Push Nativa (Service Worker + Push API + VAPID)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Preparada para despliegue en producción sin intermediarios comerciales (sin Firebase ni OneSignal). En esta etapa DEMO no se generan claves VAPID, no se solicitan permisos reales del navegador ni se ejecutan envíos reales.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const sample = comunicados.find((c) => c.estado === 'Publicado') || comunicados[0];
                  if (sample) setEmulatedPush(sample);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shrink-0 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                Emular recepción Web Push en pantalla
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-extrabold text-[#1E2B45] block">1. Autorización voluntaria</span>
                <p className="text-slate-600">
                  El usuario elige voluntariamente activar Web Push. Si lo rechaza o no lo autoriza, continúa recibiendo todos sus comunicados en la bandeja interna.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-extrabold text-[#1E2B45] block">2. Suscripciones por dispositivo</span>
                <p className="text-slate-600">
                  Estructura lista para almacenar endpoint nativo del navegador, plataforma (PWA vs Manager) y estado de consentimiento sin claves VAPID activas aún.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-extrabold text-[#1E2B45] block">3. Respeto de preferencias</span>
                <p className="text-slate-600">
                  Diferencia avisos administrativos/operativos de promociones comerciales para respetar las preferencias configuradas por cada usuario.
                </p>
              </div>
            </div>
          </div>

          {/* Device Subscriptions & Simulated Permission Control */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#1E2B45]">
              Dispositivos y Preferencias de Notificación (Simulación DEMO)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-3 font-bold">Usuario y Rol</th>
                    <th className="py-2.5 px-3 font-bold">Plataforma / Navegador</th>
                    <th className="py-2.5 px-3 font-bold">Autorización Push (DEMO)</th>
                    <th className="py-2.5 pl-3 font-bold">Preferencias por categoría</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dispositivos.map((dev) => {
                    const pref = preferencias[dev.usuarioId] || {
                      usuarioId: dev.usuarioId,
                      recibeInternas: true,
                      autorizaWebPushDemo: dev.estadoAutorizacion,
                      recibeAdministrativos: true,
                      recibeDeportivos: true,
                      recibePromociones: true,
                    };

                    return (
                      <tr key={dev.dispositivoId}>
                        <td className="py-3 pr-3">
                          <span className="font-extrabold text-[#1E2B45] block">{dev.usuarioNombre}</span>
                          <span className="text-[11px] text-slate-500">{dev.rolLabel}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-bold text-slate-700 block">{dev.plataformaApp}</span>
                          <span className="text-[11px] text-slate-400">{dev.navegador}</span>
                        </td>
                        <td className="py-3 px-3">
                          <select
                            value={dev.estadoAutorizacion}
                            onChange={(e) => {
                              setDispositivoAutorizacionDemo(
                                dev.dispositivoId,
                                e.target.value as EstadoAutorizacionPush
                              );
                              showToast(
                                `Estado Web Push DEMO actualizado para ${dev.usuarioNombre}: ${e.target.value}`,
                                'info'
                              );
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-bold text-[#1E2B45]"
                          >
                            <option value="No solicitado">No solicitado</option>
                            <option value="Autorizado (DEMO)">Autorizado (DEMO)</option>
                            <option value="Rechazado (DEMO)">Rechazado (DEMO)</option>
                          </select>
                        </td>
                        <td className="py-3 pl-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={pref.recibeAdministrativos}
                                onChange={(e) =>
                                  updateUserPreferencia(dev.usuarioId, {
                                    recibeAdministrativos: e.target.checked,
                                  })
                                }
                              />
                              <span>Admin</span>
                            </label>
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={pref.recibeDeportivos}
                                onChange={(e) =>
                                  updateUserPreferencia(dev.usuarioId, {
                                    recibeDeportivos: e.target.checked,
                                  })
                                }
                              />
                              <span>Deportivos</span>
                            </label>
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={pref.recibePromociones}
                                onChange={(e) =>
                                  updateUserPreferencia(dev.usuarioId, {
                                    recibePromociones: e.target.checked,
                                  })
                                }
                              />
                              <span>Promociones</span>
                            </label>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 6: INTEGRACIÓN MANAGER <-> PWA (VISTA PREVIA LOCAL POR PERFIL)    */}
      {/* ===================================================================== */}
      {activeTab === 'integracion' && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900">
            <strong>Alcance de integración en esta demostración:</strong> Las estructuras de datos están homologadas con identificadores únicos para <strong>Tennis Club Manager Full</strong> y <strong>Tennis Club App Full (PWA)</strong>, pero ambos proyectos operan localmente de forma independiente sin sincronización en tiempo real todavía.
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Local Profile Inbox Preview */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">
                    Vista Previa Local de Recepción por Perfil
                  </h3>
                  <p className="text-xs text-slate-500">
                    Verifica qué comunicados recibe cada tipo de usuario (Jugador Gratuito, Premium, Instructor o Instalación).
                  </p>
                </div>
                <select
                  value={previewProfileId}
                  onChange={(e) => setPreviewProfileId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-extrabold text-[#1E2B45]"
                >
                  <option value="u_maria">PWA — Jugadora Gratuita (María García)</option>
                  <option value="u_carlos">PWA — Jugador Premium (Julio Solórzano)</option>
                  <option value="u_instructor">Manager — Instructor (Carlos Méndez)</option>
                  <option value="u_admin">Manager — Admin Instalación (Tenis Club Panamá)</option>
                </select>
              </div>

              {previewUserMeta && (
                <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                  <span>Plataforma: <strong className="text-[#1E2B45]">{previewUserMeta.origenPlataforma}</strong></span>
                  <span>·</span>
                  <span>Provincia: <strong>{previewUserMeta.provincia}</strong></span>
                  <span>·</span>
                  <span>
                    Promociones comerciales:{' '}
                    <strong>{previewUserMeta.aceptaPromociones ? 'Aceptadas' : 'Omitidas'}</strong>
                  </span>
                </div>
              )}

              <div className="space-y-3">
                {previewInboxForProfile.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">
                    Este perfil no tiene comunicados publicados en su bandeja local actualmente.
                  </p>
                ) : (
                  previewInboxForProfile.map((c) => {
                    const ent = c.entregasInternas[previewProfileId];
                    return (
                      <div key={c.comunicadoId} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span>{c.tipoComunicado} · Prioridad {c.prioridad}</span>
                          <span className={ent?.leido ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                            {ent?.leido ? 'Leído' : 'Pendiente de lectura'}
                          </span>
                        </div>
                        <h4 className="text-sm font-extrabold text-[#1E2B45]">{c.titulo}</h4>
                        <FormattedComunicadoBody text={c.mensaje} />
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Schema Alignment Summary */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#1E2B45]">
                Esquema de Identificadores Compatibles (Manager ↔ PWA)
              </h3>
              <p className="text-xs text-slate-500">
                Contrato compartido para persistencia e intercambio entre plataformas:
              </p>
              <div className="space-y-2 text-xs">
                {[
                  ['comunicadoId', 'Identificador único del comunicado emitido'],
                  ['usuarioId', 'Identificador único unificado (jugador, instructor, admin)'],
                  ['destinatarioId', 'Clave deduplicada del registro de destinatario'],
                  ['entregasInternas[usuarioId]', 'Estado de lectura (leido, fechaLectura, archivadoPorUsuario)'],
                  ['preferencias[usuarioId]', 'Preferencias granulares + autorización Web Push'],
                  ['dispositivoId', 'Registro de suscripción Web Push por navegador/PWA'],
                ].map(([k, desc]) => (
                  <div key={k} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-mono font-bold text-[#273758] block">{k}</span>
                    <span className="text-slate-600 text-[11px]">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* FLOATING EMULATED WEB PUSH TOAST (DEMO VISUAL ONLY)                   */}
      {/* ===================================================================== */}
      {emulatedPush && (
        <div className="fixed top-20 right-5 z-50 w-80 sm:w-96 rounded-2xl bg-[#121C30] text-white p-4 shadow-2xl border border-white/15 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <span className="font-bold text-[#ACD638]">Emulación Web Push (DEMO)</span>
            <button
              type="button"
              onClick={() => setEmulatedPush(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs font-extrabold">{emulatedPush.titulo}</p>
          <p className="text-[11px] text-slate-300 line-clamp-2">
            {emulatedPush.mensaje.replace(/[#*_]/g, '')}
          </p>
        </div>
      )}

      {/* MODAL: INSPECT LIVE SEGMENTATION RECIPIENTS */}
      {previewRecipientsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[80vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Destinatarios Únicos Seleccionados ({liveSegResult.destinatarios.length})
                </h3>
                <p className="text-xs text-slate-500">
                  {liveSegResult.duplicadosEvitados} duplicados evitados · {liveSegResult.omitidosPorPreferencias} omitidos por preferencias comerciales.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewRecipientsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {liveSegResult.destinatarios.map((d) => (
                <div
                  key={d.usuarioId}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-[#1E2B45] block">{d.nombre}</span>
                    <span className="text-[11px] text-slate-500">{d.email} · {d.provincia}</span>
                  </div>
                  <span className="font-bold text-[#273758]">{d.tipoUsuario}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CONSULTAR DESTINATARIOS DE UN COMUNICADO */}
      {recipientsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[80vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Destinatarios ({recipientsModal.destinatariosSnapshot.length})
                </h3>
                <p className="text-xs text-slate-500 truncate">{recipientsModal.titulo}</p>
              </div>
              <button
                type="button"
                onClick={() => setRecipientsModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {recipientsModal.destinatariosSnapshot.map((d) => (
                <div
                  key={d.usuarioId}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-[#1E2B45]">{d.nombre}</span>
                  <span className="text-slate-500">{d.tipoUsuario} · {d.provincia}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: INTERNAL READ STATISTICS */}
      {statsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[80vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Estadísticas de Lectura Interna
                </h3>
                <p className="text-xs text-slate-500 truncate">{statsModal.titulo}</p>
              </div>
              <button
                type="button"
                onClick={() => setStatsModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {statsModal.canal === 'web_push' ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                Este comunicado fue enviado únicamente por el canal Web Push nativo. No se registran ni inventan confirmaciones de lectura de Web Push en este prototipo.
              </div>
            ) : (
              <div className="space-y-2">
                {Object.values(statsModal.entregasInternas || {}).map((e) => (
                  <div
                    key={e.usuarioId}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#1E2B45] block">{e.nombre}</span>
                      <span className="text-[11px] text-slate-500">{e.tipoUsuario}</span>
                    </div>
                    <span
                      className={`font-extrabold tabular-nums ${
                        e.leido ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {e.leido ? `Leído (${e.fechaLectura || 'Sí'})` : 'Pendiente de lectura'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: EDIT TEMPLATE */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Editar Plantilla: {editingTemplate.nombre}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Clasificación</label>
                <select
                  value={tplClasifDraft}
                  onChange={(e) => setTplClasifDraft(e.target.value as ClasificacionComunicado)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold"
                >
                  <option value="Administrativo / Operativo">Administrativo / Operativo</option>
                  <option value="Comercial / Promocional">Comercial / Promocional</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título base</label>
                <input
                  type="text"
                  value={tplTitleDraft}
                  onChange={(e) => setTplTitleDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Mensaje base</label>
                <textarea
                  rows={4}
                  value={tplMsgDraft}
                  onChange={(e) => setTplMsgDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Texto de botón CTA</label>
                <input
                  type="text"
                  value={tplCtaDraft}
                  onChange={(e) => setTplCtaDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  updatePlantilla(editingTemplate.plantillaId, {
                    tituloBase: tplTitleDraft.trim(),
                    mensajeBase: tplMsgDraft.trim(),
                    ctaBase: tplCtaDraft.trim() || undefined,
                    clasificacion: tplClasifDraft,
                  });
                  showToast(`Plantilla "${editingTemplate.nombre}" actualizada.`, 'success');
                  setEditingTemplate(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#273758] text-white text-xs font-extrabold cursor-pointer"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
