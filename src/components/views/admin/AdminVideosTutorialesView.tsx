import React, { useState, useMemo } from 'react';
import {
  Video,
  Play,
  Plus,
  Edit3,
  Trash2,
  Copy,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  Sliders,
  Eye,
  X,
  Shield,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  loadVideoTutorials,
  saveVideoTutorials,
  loadVideoSettings,
  saveVideoSettings,
  extractYouTubeId,
  VideoTutorialItem,
  VideoSettingsConfig,
} from '../../../services/videoTutorialsState';
import { VideoModal } from '../../modals/VideoModal';

const ESTABLECIDAS_UBICACIONES = [
  { id: 'app_inicio_header', nombre: 'Inicio (App Full)', app: 'App Full' },
  { id: 'app_reservas_header', nombre: 'Reservas (App Full)', app: 'App Full' },
  { id: 'app_clases_header', nombre: 'Clases e Instructores (App Full)', app: 'App Full' },
  { id: 'app_academia_header', nombre: 'Academia Digital (App Full)', app: 'App Full' },
  { id: 'app_ranking_header', nombre: 'Ranking (App Full)', app: 'App Full' },
  { id: 'app_coach_header', nombre: 'Tennis Coach (App Full)', app: 'App Full' },
  { id: 'admin_publicidad_informes', nombre: 'Centro de Informes Publicitarios (Super Admin)', app: 'Super Admin' },
  { id: 'admin_mantenimiento_header', nombre: 'Mantenimiento y Lluvia (Manager de Sede)', app: 'Manager de instalaciones' },
  { id: 'instructor_disponibilidad_header', nombre: 'Mi Disponibilidad (Manager de Instructores)', app: 'Manager de instructores' },
];

export const AdminVideosTutorialesView: React.FC = () => {
  const { currentUser, showToast } = useApp();

  const [videos, setVideos] = useState<VideoTutorialItem[]>(() => loadVideoTutorials());
  const [settings, setSettings] = useState<VideoSettingsConfig>(() => loadVideoSettings());

  const [searchTerm, setSearchTerm] = useState('');
  const [filterApp, setFilterApp] = useState<string>('Todas');

  // Modal for Create/Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [currentVideo, setCurrentVideo] = useState<Partial<VideoTutorialItem>>({
    nombreInterno: '',
    tituloVisible: '',
    descripcion: '',
    youtubeUrl: '',
    textoBoton: 'Ver tutorial',
    aplicacionDestino: 'App Full',
    perfilDestinatario: 'jugador',
    modulo: 'General',
    pantalla: 'Inicio',
    ubicacionEspecifica: 'app_inicio_header',
    orden: 1,
    activo: true,
  });

  // Preview test modal
  const [previewYoutubeId, setPreviewYoutubeId] = useState<string>('');
  const [previewTitulo, setPreviewTitulo] = useState<string>('');
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  // Unconfigured locations
  const unconfiguredLocations = useMemo(() => {
    const configuredSet = new Set(videos.map((v) => v.ubicacionEspecifica));
    return ESTABLECIDAS_UBICACIONES.filter((loc) => !configuredSet.has(loc.id));
  }, [videos]);

  const filteredVideos = useMemo(() => {
    return videos.filter((v) => {
      const matchSearch =
        v.nombreInterno.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.tituloVisible.toLowerCase().includes(searchTerm.toLowerCase());
      const matchApp = filterApp === 'Todas' || v.aplicacionDestino === filterApp;
      return matchSearch && matchApp;
    });
  }, [videos, searchTerm, filterApp]);

  const handleSaveVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVideo.nombreInterno || !currentVideo.youtubeUrl) {
      showToast('Por favor ingrese el nombre interno y la URL de YouTube.', 'error');
      return;
    }

    const yId = extractYouTubeId(currentVideo.youtubeUrl);

    if (currentVideo.id) {
      // Edit
      const updated = videos.map((v) =>
        v.id === currentVideo.id
          ? ({
              ...(currentVideo as VideoTutorialItem),
              youtubeId: yId,
              actualizadaEn: new Date().toISOString().substring(0, 10),
            })
          : v
      );
      setVideos(updated);
      saveVideoTutorials(updated);
      showToast('Video tutorial actualizado exitosamente.', 'success');
    } else {
      // Create
      const newV: VideoTutorialItem = {
        ...(currentVideo as VideoTutorialItem),
        id: `vid_${Date.now()}`,
        youtubeId: yId,
        actualizadoEn: new Date().toISOString().substring(0, 10),
      };
      const updated = [newV, ...videos];
      setVideos(updated);
      saveVideoTutorials(updated);
      showToast('Video tutorial registrado correctamente.', 'success');
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    const updated = videos.filter((v) => v.id !== id);
    setVideos(updated);
    saveVideoTutorials(updated);
    showToast('Video eliminado del catálogo.', 'info');
  };

  const handleDuplicate = (v: VideoTutorialItem) => {
    const copy: VideoTutorialItem = {
      ...JSON.parse(JSON.stringify(v)),
      id: `vid_${Date.now()}`,
      nombreInterno: `${v.nombreInterno} (Copia)`,
    };
    const updated = [copy, ...videos];
    setVideos(updated);
    saveVideoTutorials(updated);
    showToast('Video duplicado correctamente.', 'success');
  };

  const handleToggleActive = (id: string) => {
    const updated = videos.map((v) => (v.id === id ? { ...v, activo: !v.activo } : v));
    setVideos(updated);
    saveVideoTutorials(updated);
    showToast('Estado de visibilidad actualizado.', 'success');
  };

  const handleSaveSettings = (nextSettings: VideoSettingsConfig) => {
    setSettings(nextSettings);
    saveVideoSettings(nextSettings);
    showToast('Configuración global de videos actualizada.', 'success');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-[#121C30] via-[#1E2B45] to-[#273758] rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-[#ACD638]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#121C30] font-extrabold text-[10px] tracking-wider uppercase">
                Super Admin Master
              </span>
              <span className="text-slate-300 text-xs font-bold">• Autogestión de Contenidos</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Videos y Tutoriales
            </h1>
            <p className="text-slate-300 text-xs md:text-sm max-w-2xl leading-relaxed">
              Administre centralmente los enlaces de YouTube para guías institucionales, comerciales y tutoriales en toda la plataforma Tennis Club sin modificar código.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCurrentVideo({
                  nombreInterno: '',
                  tituloVisible: '',
                  descripcion: '',
                  youtubeUrl: '',
                  textoBoton: 'Ver tutorial',
                  aplicacionDestino: 'App Full',
                  perfilDestinatario: 'jugador',
                  modulo: 'General',
                  pantalla: 'Inicio',
                  ubicacionEspecifica: 'app_inicio_header',
                  orden: 1,
                  activo: true,
                });
                setModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9bc231] text-[#121C30] text-xs font-extrabold shadow-lg transition flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Registrar Nuevo Video
            </button>
          </div>
        </div>
      </div>

      {/* Global Visibility Switches */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#ACD638]/20 text-[#121C30] flex items-center justify-center font-extrabold">
            <Video className="w-5 h-5 text-[#6c8d19]" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#121C30]">Control Maestro de Visibilidad de Videos</h3>
            <p className="text-xs text-slate-500">Activa o desactiva la renderización de botones de video en toda la PWA y Manager.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-xs font-extrabold text-[#121C30]">
            <input
              type="checkbox"
              checked={settings.masterHabilitado}
              onChange={(e) => handleSaveSettings({ ...settings, masterHabilitado: e.target.checked })}
              className="rounded text-[#ACD638] focus:ring-[#ACD638]"
            />
            <span>Master Global</span>
          </label>

          <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-xs font-extrabold text-[#121C30]">
            <input
              type="checkbox"
              checked={settings.appFullHabilitado}
              onChange={(e) => handleSaveSettings({ ...settings, appFullHabilitado: e.target.checked })}
              className="rounded text-[#ACD638] focus:ring-[#ACD638]"
            />
            <span>App Full</span>
          </label>

          <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-xs font-extrabold text-[#121C30]">
            <input
              type="checkbox"
              checked={settings.managerFullHabilitado}
              onChange={(e) => handleSaveSettings({ ...settings, managerFullHabilitado: e.target.checked })}
              className="rounded text-[#ACD638] focus:ring-[#ACD638]"
            />
            <span>Manager Full</span>
          </label>
        </div>
      </div>

      {/* Unconfigured Locations Alert (if any) */}
      {unconfiguredLocations.length > 0 && (
        <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-1">
            <span className="font-extrabold block">Ubicaciones oficiales sin video asignado:</span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {unconfiguredLocations.map((loc) => (
                <span key={loc.id} className="px-2 py-0.5 rounded bg-white border border-amber-300 font-mono text-[11px]">
                  {loc.nombre} ({loc.id})
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o título..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-[11px] font-extrabold text-slate-500">Aplicación:</span>
          <select
            value={filterApp}
            onChange={(e) => setFilterApp(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
          >
            <option value="Todas">Todas las aplicaciones</option>
            <option value="App Full">App Full</option>
            <option value="Super Admin">Super Admin</option>
            <option value="Manager de instalaciones">Manager de instalaciones</option>
            <option value="Manager de instructores">Manager de instructores</option>
          </select>
        </div>
      </div>

      {/* Videos Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                <th className="py-4 px-6">Video / Título</th>
                <th className="py-4 px-4">Destino</th>
                <th className="py-4 px-4">Ubicación Clave</th>
                <th className="py-4 px-4">Botón</th>
                <th className="py-4 px-4">Estado</th>
                <th className="py-4 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-bold text-[#121C30]">
              {filteredVideos.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/50 transition">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#121C30] flex items-center justify-center shrink-0 border border-slate-200">
                        <Video className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <span className="block font-extrabold text-sm text-[#121C30]">{v.tituloVisible}</span>
                        <span className="block text-[11px] font-normal text-slate-500">{v.nombreInterno}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-extrabold">
                      {v.aplicacionDestino}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <code className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-mono">
                      {v.ubicacionEspecifica}
                    </code>
                  </td>
                  <td className="py-4 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewYoutubeId(v.youtubeId);
                        setPreviewTitulo(v.tituloVisible);
                        setPreviewModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 hover:bg-[#ACD638] hover:text-[#121C30] text-slate-700 text-xs font-extrabold transition cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current text-indigo-600" />
                      <span>{v.textoBoton}</span>
                    </button>
                  </td>
                  <td className="py-4 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(v.id)}
                      className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase border cursor-pointer transition ${
                        v.activo
                          ? 'bg-emerald-500/10 text-emerald-700 border-emerald-200 hover:bg-emerald-500/20'
                          : 'bg-slate-500/10 text-slate-600 border-slate-200 hover:bg-slate-500/20'
                      }`}
                    >
                      {v.activo ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleDuplicate(v)}
                        title="Duplicar video"
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentVideo(v);
                          setModalOpen(true);
                        }}
                        title="Editar video"
                        className="p-2 rounded-xl bg-slate-100 hover:bg-[#ACD638] hover:text-[#121C30] text-slate-700 transition cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(v.id)}
                        title="Eliminar video"
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-extrabold text-[#ACD638] uppercase tracking-wider">Gestión Multimedia</span>
                <h3 className="text-lg font-extrabold text-[#121C30]">
                  {currentVideo.id ? 'Editar Video Tutorial' : 'Registrar Nuevo Video'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-[#121C30]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVideo} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#121C30]">Nombre interno:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Tutorial Reservas PWA"
                    value={currentVideo.nombreInterno || ''}
                    onChange={(e) => setCurrentVideo({ ...currentVideo, nombreInterno: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#121C30]">Título visible:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Cómo reservar tu cancha"
                    value={currentVideo.tituloVisible || ''}
                    onChange={(e) => setCurrentVideo({ ...currentVideo, tituloVisible: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">URL de YouTube (o youtu.be):</label>
                <input
                  type="url"
                  required
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={currentVideo.youtubeUrl || ''}
                  onChange={(e) => setCurrentVideo({ ...currentVideo, youtubeUrl: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#121C30]">Texto del Botón:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Ver tutorial, Cómo funciona"
                    value={currentVideo.textoBoton || ''}
                    onChange={(e) => setCurrentVideo({ ...currentVideo, textoBoton: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#121C30]">Aplicación de Destino:</label>
                  <select
                    value={currentVideo.aplicacionDestino || 'App Full'}
                    onChange={(e) => setCurrentVideo({ ...currentVideo, aplicacionDestino: e.target.value as any })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                  >
                    <option value="App Full">App Full</option>
                    <option value="Super Admin">Super Admin</option>
                    <option value="Manager de instalaciones">Manager de instalaciones</option>
                    <option value="Manager de instructores">Manager de instructores</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Ubicación Específica (Clave Única):</label>
                <select
                  value={currentVideo.ubicacionEspecifica || 'app_inicio_header'}
                  onChange={(e) => setCurrentVideo({ ...currentVideo, ubicacionEspecifica: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                >
                  {ESTABLECIDAS_UBICACIONES.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.nombre} ({loc.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Descripción opcional:</label>
                <textarea
                  rows={2}
                  placeholder="Resumen o guía rápida para el usuario..."
                  value={currentVideo.descripcion || ''}
                  onChange={(e) => setCurrentVideo({ ...currentVideo, descripcion: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9bc231] text-[#121C30] text-xs font-extrabold shadow-md transition cursor-pointer"
                >
                  Guardar Video Tutorial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      <VideoModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        titulo={previewTitulo}
        youtubeId={previewYoutubeId}
        descripcion="Vista previa de prueba administrativa del reproductor oficial de YouTube."
      />
    </div>
  );
};
