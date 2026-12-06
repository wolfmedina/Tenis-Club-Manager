import React, { useState, useMemo } from 'react';
import {
  Sliders,
  Shield,
  Sparkles,
  Search,
  Filter,
  Plus,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Wrench,
  Calendar,
  Clock,
  TrendingUp,
  Award,
  Users,
  Building2,
  DollarSign,
  Layers,
  FileText,
  BookOpen,
  Globe,
  Wallet,
  Play,
  RotateCcw,
  Check,
  X,
  ChevronRight,
  HelpCircle,
  GraduationCap,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  loadFeaturesCatalog,
  saveFeaturesCatalog,
  loadPromotionCampaigns,
  savePromotionCampaigns,
  loadAuditLogs,
  saveAuditLogs,
  simulateUserAccess,
  FeatureDefinition,
  FeatureState,
  PromotionCampaign,
  AccessAuditLog,
} from '../../../services/funcionalidadesState';

export const AdminFuncionalidadesAccesosView: React.FC = () => {
  const { currentUser, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'catalogo' | 'matriz' | 'promociones' | 'simulador' | 'auditoria'>('catalogo');
  const [features, setFeatures] = useState<FeatureDefinition[]>(loadFeaturesCatalog());
  const [promos, setPromos] = useState<PromotionCampaign[]>(loadPromotionCampaigns());
  const [auditLogs, setAuditLogs] = useState<AccessAuditLog[]>(loadAuditLogs());

  // Search & Filters for Catalog
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('Todas');
  const [filterState, setFilterState] = useState<string>('Todas');

  // Edit Feature Modal
  const [editingFeature, setEditingFeature] = useState<FeatureDefinition | null>(null);
  const [editStateModalOpen, setEditStateModalOpen] = useState(false);

  // New/Edit Promo Modal
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [currentPromo, setCurrentPromo] = useState<Partial<PromotionCampaign>>({
    nombre: '',
    descripcion: '',
    funcionalidadesIds: [],
    perfilesBeneficiarios: ['jugador'],
    segmento: 'Todos los gratuitos',
    fechaInicio: '2026-12-01 00:00',
    fechaFin: '2026-12-31 23:59',
    zonaHoraria: 'Panamá (UTC-5)',
    mensajeComercial: '',
    patrocinador: '',
    estado: 'Activa',
    prioridad: 'Alta',
    notificacionInterna: true,
  });

  // Simulator state
  const [simRole, setSimRole] = useState<'jugador' | 'instructor' | 'admin' | 'superadmin'>('jugador');
  const [simPlan, setSimPlan] = useState<'Gratuito' | 'Premium' | 'Instructor Pro' | 'Admin Sede'>('Gratuito');
  const [simFeatureId, setSimFeatureId] = useState<string>('academia_digital');
  const [simDate, setSimDate] = useState<string>('2026-12-15 14:00');

  // Indicators calculation
  const stats = useMemo(() => {
    const total = features.length;
    const gratuitas = features.filter((f) => f.estado === 'GRATUITO').length;
    const premium = features.filter((f) => f.estado === 'PREMIUM').length;
    const promocionales = features.filter((f) => f.estado === 'PROMOCIONAL').length;
    const mantenimiento = features.filter((f) => f.estado === 'MANTENIMIENTO').length;
    const ocultas = features.filter((f) => f.estado === 'OCULTO').length;
    const promosActivas = promos.filter((p) => p.estado === 'Activa').length;
    const promosProximas = promos.filter((p) => p.estado === 'Programada').length;
    return { total, gratuitas, premium, promocionales, mantenimiento, ocultas, promosActivas, promosProximas };
  }, [features, promos]);

  // Filtered features list
  const filteredFeatures = useMemo(() => {
    return features.filter((f) => {
      const matchSearch = f.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || f.descripcion.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = filterCategory === 'Todas' || f.categoria === filterCategory;
      const matchState = filterState === 'Todas' || f.estado === filterState;
      return matchSearch && matchCategory && matchState;
    });
  }, [features, searchTerm, filterCategory, filterState]);

  const handleSaveFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFeature) return;

    const updated = features.map((f) => (f.id === editingFeature.id ? editingFeature : f));
    setFeatures(updated);
    saveFeaturesCatalog(updated);

    // Log audit
    const newLog: AccessAuditLog = {
      id: `audit_${Date.now()}`,
      adminId: currentUser.id,
      adminNombre: currentUser.nombre,
      fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
      funcionalidadId: editingFeature.id,
      configuracionAnterior: 'Configuración previa registrada en catálogo',
      configuracionNueva: `Estado: ${editingFeature.estado}, Acceso: ${editingFeature.nivelAcceso}`,
      motivo: 'Actualización administrativa de funcionalidad',
      fechaVigencia: 'Permanente',
    };
    const newLogs = [newLog, ...auditLogs];
    setAuditLogs(newLogs);
    saveAuditLogs(newLogs);

    setEditStateModalOpen(false);
    showToast(`Funcionalidad "${editingFeature.nombre}" actualizada correctamente.`, 'success');
  };

  const handleSavePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPromo.nombre || !currentPromo.funcionalidadesIds?.length) {
      showToast('Debe ingresar un nombre y seleccionar al menos una funcionalidad.', 'error');
      return;
    }

    if (currentPromo.id) {
      // Edit existing
      const updated = promos.map((p) => (p.id === currentPromo.id ? (currentPromo as PromotionCampaign) : p));
      setPromos(updated);
      savePromotionCampaigns(updated);
      showToast('Promoción actualizada exitosamente.', 'success');
    } else {
      // Create new
      const newP: PromotionCampaign = {
        ...(currentPromo as PromotionCampaign),
        id: `promo_${Date.now()}`,
        estadisticas: {
          beneficiariosAutorizados: 520,
          usuariosUtilizaron: 0,
          frecuenciaUso: 0.0,
          promocionesActivasCount: 1,
          conversionesPremium: 0,
        },
      };
      const updated = [newP, ...promos];
      setPromos(updated);
      savePromotionCampaigns(updated);
      showToast('Promoción creada y activada correctamente.', 'success');
    }
    setPromoModalOpen(false);
  };

  const getStateBadgeClass = (st: FeatureState) => {
    switch (st) {
      case 'GRATUITO':
        return 'bg-emerald-500/10 text-emerald-700 border-emerald-200';
      case 'PREMIUM':
        return 'bg-amber-500/10 text-amber-700 border-amber-200';
      case 'PROMOCIONAL':
        return 'bg-purple-500/10 text-purple-700 border-purple-200';
      case 'MANTENIMIENTO':
        return 'bg-rose-500/10 text-rose-700 border-rose-200';
      case 'OCULTO':
        return 'bg-slate-500/10 text-slate-700 border-slate-200';
    }
  };

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Calendar': return <Calendar className="w-5 h-5 text-indigo-600" />;
      case 'GraduationCap': return <GraduationCap className="w-5 h-5 text-blue-600" />;
      case 'Trophy': return <Trophy className="w-5 h-5 text-amber-600" />;
      case 'BookOpen': return <BookOpen className="w-5 h-5 text-emerald-600" />;
      case 'Award': return <Award className="w-5 h-5 text-purple-600" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-yellow-600" />;
      case 'Globe': return <Globe className="w-5 h-5 text-cyan-600" />;
      case 'Wallet': return <Wallet className="w-5 h-5 text-emerald-700" />;
      case 'Clock': return <Clock className="w-5 h-5 text-orange-600" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5 text-blue-700" />;
      case 'FileText': return <FileText className="w-5 h-5 text-slate-600" />;
      case 'Sliders': return <Sliders className="w-5 h-5 text-indigo-700" />;
      case 'Users': return <Users className="w-5 h-5 text-violet-600" />;
      case 'Shield': return <Shield className="w-5 h-5 text-rose-600" />;
      default: return <Layers className="w-5 h-5 text-slate-700" />;
    }
  };

  const simulationResult = useMemo(() => {
    return simulateUserAccess(simRole, simPlan, simFeatureId, simDate);
  }, [simRole, simPlan, simFeatureId, simDate]);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-[#121C30] via-[#1E2B45] to-[#273758] rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-[#ACD638]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#121C30] font-extrabold text-[10px] tracking-wider uppercase">
                Super Admin Master
              </span>
              <span className="text-slate-300 text-xs font-bold">• Control Dinámico Centralizado</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Funcionalidades y Accesos
            </h1>
            <p className="text-slate-300 text-xs md:text-sm max-w-2xl leading-relaxed">
              Administre dinámicamente la disponibilidad, estados, planes comerciales, promociones temporales y matriz de permisos de Tennis Club App Full sin alterar el código fuente.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCurrentPromo({
                  nombre: '',
                  descripcion: '',
                  funcionalidadesIds: [],
                  perfilesBeneficiarios: ['jugador'],
                  segmento: 'Todos los gratuitos',
                  fechaInicio: '2026-12-01 00:00',
                  fechaFin: '2026-12-31 23:59',
                  zonaHoraria: 'Panamá (UTC-5)',
                  mensajeComercial: '',
                  patrocinador: '',
                  estado: 'Activa',
                  prioridad: 'Alta',
                  notificacionInterna: true,
                });
                setPromoModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9bc231] text-[#121C30] text-xs font-extrabold shadow-lg transition flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nueva Promoción
            </button>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
          <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Total</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-xl font-extrabold text-[#121C30]">{stats.total}</span>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
          <span className="text-[10px] font-extrabold uppercase text-emerald-600 tracking-wider">Gratuitas</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-xl font-extrabold text-emerald-700">{stats.gratuitas}</span>
            <Unlock className="w-4 h-4 text-emerald-500" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
          <span className="text-[10px] font-extrabold uppercase text-amber-600 tracking-wider">Premium</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-xl font-extrabold text-amber-700">{stats.premium}</span>
            <Lock className="w-4 h-4 text-amber-500" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
          <span className="text-[10px] font-extrabold uppercase text-purple-600 tracking-wider">Promocionales</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-xl font-extrabold text-purple-700">{stats.promocionales}</span>
            <Sparkles className="w-4 h-4 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
          <span className="text-[10px] font-extrabold uppercase text-rose-600 tracking-wider">Mantenimiento</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-xl font-extrabold text-rose-700">{stats.mantenimiento}</span>
            <Wrench className="w-4 h-4 text-rose-500" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
          <span className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">Ocultas</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-xl font-extrabold text-slate-700">{stats.ocultas}</span>
            <EyeOff className="w-4 h-4 text-slate-400" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
          <span className="text-[10px] font-extrabold uppercase text-cyan-600 tracking-wider">Promos Activas</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-xl font-extrabold text-cyan-700">{stats.promosActivas}</span>
            <CheckCircle2 className="w-4 h-4 text-cyan-500" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
          <span className="text-[10px] font-extrabold uppercase text-blue-600 tracking-wider">Programadas</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-xl font-extrabold text-blue-700">{stats.promosProximas}</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'catalogo', label: 'Catálogo y Estados', icon: Layers },
          { id: 'matriz', label: 'Matriz de Accesos', icon: Shield },
          { id: 'promociones', label: 'Promociones de Acceso', icon: Sparkles },
          { id: 'simulador', label: 'Simulador de Accesos', icon: Play },
          { id: 'auditoria', label: 'Estadísticas e Historial', icon: TrendingUp },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs font-extrabold transition shrink-0 cursor-pointer ${
                isActive
                  ? 'border-[#ACD638] text-[#121C30] bg-white rounded-t-xl shadow-xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#ACD638]' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: CATÁLOGO Y ESTADOS */}
      {activeTab === 'catalogo' && (
        <div className="space-y-6">
          {/* Search and Filters Bar */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar funcionalidad..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold text-slate-500">Categoría:</span>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                >
                  <option value="Todas">Todas las categorías</option>
                  <option value="Reservas y Clases">Reservas y Clases</option>
                  <option value="Deportivo y Ranking">Deportivo y Ranking</option>
                  <option value="Academia y Coach">Academia y Coach</option>
                  <option value="Comunidad y Torneos">Comunidad y Torneos</option>
                  <option value="Comercio y Perfil">Comercio y Perfil</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold text-slate-500">Estado:</span>
                <select
                  value={filterState}
                  onChange={(e) => setFilterState(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                >
                  <option value="Todas">Todos los estados</option>
                  <option value="GRATUITO">Gratuito</option>
                  <option value="PREMIUM">Premium</option>
                  <option value="PROMOCIONAL">Promocional</option>
                  <option value="MANTENIMIENTO">Mantenimiento</option>
                  <option value="OCULTO">Oculto</option>
                </select>
              </div>
            </div>
          </div>

          {/* Features Table / Grid */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                    <th className="py-4 px-6">Funcionalidad</th>
                    <th className="py-4 px-4">Categoría</th>
                    <th className="py-4 px-4">Ruta App</th>
                    <th className="py-4 px-4">Estado Actual</th>
                    <th className="py-4 px-4">Nivel Acceso</th>
                    <th className="py-4 px-4">Perfiles Autorizados</th>
                    <th className="py-4 px-6 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-bold text-[#121C30]">
                  {filteredFeatures.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200 shadow-2xs">
                            {renderIcon(f.icono)}
                          </div>
                          <div>
                            <span className="block font-extrabold text-sm text-[#121C30]">{f.nombre}</span>
                            <span className="block text-[11px] font-normal text-slate-500 max-w-xs truncate">{f.descripcion}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-extrabold">
                          {f.categoria}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <code className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-mono">
                          {f.ruta}
                        </code>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${getStateBadgeClass(f.estado)}`}>
                          {f.estado}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-700">{f.nivelAcceso}</td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1">
                          {f.perfilesAutorizados.map((p) => (
                            <span key={p} className="px-2 py-0.5 rounded bg-[#121C30]/5 text-[#121C30] text-[10px] font-extrabold capitalize">
                              {p}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFeature({ ...f });
                            setEditStateModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#ACD638] hover:text-[#121C30] text-slate-700 font-extrabold text-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Configurar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MATRIZ DE ACCESOS */}
      {activeTab === 'matriz' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#121C30]">Matriz de Permisos y Perfiles</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Evaluación centralizada de accesos por perfil. Las promociones y suscripciones comerciales operan independientemente de los permisos administrativos.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 text-xs font-extrabold border border-emerald-200">
              Seguridad Garantizada
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                  <th className="py-4 px-6">Módulo / Funcionalidad</th>
                  <th className="py-4 px-4 text-center">Jugadores Gratuitos</th>
                  <th className="py-4 px-4 text-center">Jugadores Premium</th>
                  <th className="py-4 px-4 text-center">Instructores Aprobados</th>
                  <th className="py-4 px-4 text-center">Administradores Sede</th>
                  <th className="py-4 px-4 text-center">Super Administrador</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-bold text-[#121C30]">
                {features.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/50 transition">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2.5">
                        {renderIcon(f.icono)}
                        <div>
                          <span className="font-extrabold">{f.nombre}</span>
                          <span className="block text-[10px] font-normal text-slate-400">{f.categoria}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      {f.estado === 'GRATUITO' ? (
                        <span className="inline-flex p-1 rounded-full bg-emerald-100 text-emerald-700" title="Acceso libre">
                          <Check className="w-4 h-4" />
                        </span>
                      ) : (
                        <span className="inline-flex p-1 rounded-full bg-amber-100 text-amber-700" title="Requiere Premium o Promo">
                          <Lock className="w-4 h-4" />
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex p-1 rounded-full bg-emerald-100 text-emerald-700" title="Acceso total">
                        <Check className="w-4 h-4" />
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex p-1 rounded-full bg-emerald-100 text-emerald-700" title="Acceso de instructor">
                        <Check className="w-4 h-4" />
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex p-1 rounded-full bg-emerald-100 text-emerald-700" title="Acceso de sede">
                        <Check className="w-4 h-4" />
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex p-1 rounded-full bg-emerald-100 text-emerald-700" title="Control global Super Admin">
                        <Check className="w-4 h-4" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ADMINISTRADOR DE PROMOCIONES */}
      {activeTab === 'promociones' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#121C30]">Promociones de Acceso Temporal</h2>
              <p className="text-xs text-slate-500">
                Desbloquea temporalmente funcionalidades Premium para segmentos específicos sin afectar suscripciones de pago ni otorgar permisos administrativos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCurrentPromo({
                  nombre: '',
                  descripcion: '',
                  funcionalidadesIds: [],
                  perfilesBeneficiarios: ['jugador'],
                  segmento: 'Todos los gratuitos',
                  fechaInicio: '2026-12-01 00:00',
                  fechaFin: '2026-12-31 23:59',
                  zonaHoraria: 'Panamá (UTC-5)',
                  mensajeComercial: '',
                  patrocinador: '',
                  estado: 'Activa',
                  prioridad: 'Alta',
                  notificacionInterna: true,
                });
                setPromoModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#121C30] hover:bg-[#1E2B45] text-white text-xs font-extrabold shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#ACD638]" />
              Crear Promoción
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {promos.map((p) => (
              <div key={p.id} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                        p.estado === 'Activa'
                          ? 'bg-emerald-500/10 text-emerald-700 border-emerald-200'
                          : p.estado === 'Programada'
                            ? 'bg-blue-500/10 text-blue-700 border-blue-200'
                            : 'bg-slate-500/10 text-slate-700 border-slate-200'
                      }`}>
                        {p.estado}
                      </span>
                      {p.patrocinador && (
                        <span className="ml-2 px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-700 text-[10px] font-extrabold border border-purple-200">
                          Patrocinado: {p.patrocinador}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-400">{p.zonaHoraria}</span>
                  </div>

                  <h3 className="text-base font-extrabold text-[#121C30]">{p.nombre}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{p.descripcion}</p>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">Módulos liberados:</span>
                      <span className="text-[#121C30] font-extrabold">{p.funcionalidadesIds.length} funcionalidades</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {p.funcionalidadesIds.map((fid) => {
                        const feat = features.find((x) => x.id === fid);
                        return (
                          <span key={fid} className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[#121C30] text-[10px] font-extrabold">
                            {feat ? feat.nombre : fid}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-500 pt-1">
                    <div>
                      <span className="block text-[10px] uppercase text-slate-400">Segmento</span>
                      <span className="text-[#121C30]">{p.segmento}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-slate-400">Vigencia</span>
                      <span className="text-[#121C30]">{p.fechaInicio} al {p.fechaFin}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-600">
                    <span className="text-emerald-600 font-extrabold">{p.estadisticas.usuariosUtilizaron}</span> usuarios utilizando ({p.estadisticas.beneficiariosAutorizados} autorizados)
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPromo(p);
                      setPromoModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#ACD638] hover:text-[#121C30] text-slate-700 text-xs font-extrabold transition cursor-pointer"
                  >
                    Editar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SIMULADOR DE ACCESOS */}
      {activeTab === 'simulador' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 space-y-8">
          <div>
            <h2 className="text-lg font-extrabold text-[#121C30]">Simulador de Acceso en Tiempo Real</h2>
            <p className="text-xs text-slate-500">
              Pruebe de manera interactiva cómo la aplicación determina el acceso según el perfil, plan y promociones vigentes, sin alterar datos reales.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Simulation Controls */}
            <div className="lg:col-span-5 space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Parámetros de Prueba</h3>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Perfil del usuario:</label>
                <select
                  value={simRole}
                  onChange={(e) => setSimRole(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#121C30]"
                >
                  <option value="jugador">Jugador</option>
                  <option value="instructor">Instructor</option>
                  <option value="admin">Administrador de Sede</option>
                  <option value="superadmin">Super Administrador</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Plan comercial contratado:</label>
                <select
                  value={simPlan}
                  onChange={(e) => setSimPlan(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#121C30]"
                >
                  <option value="Gratuito">Gratuito</option>
                  <option value="Premium">Premium</option>
                  <option value="Instructor Pro">Instructor Pro</option>
                  <option value="Admin Sede">Admin Sede</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Funcionalidad a evaluar:</label>
                <select
                  value={simFeatureId}
                  onChange={(e) => setSimFeatureId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#121C30]"
                >
                  {features.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nombre} ({f.estado})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Fecha y hora simuladas (Panamá):</label>
                <input
                  type="text"
                  value={simDate}
                  onChange={(e) => setSimDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#121C30]"
                />
              </div>
            </div>

            {/* Simulation Result Preview */}
            <div className="lg:col-span-7 space-y-6 flex flex-col justify-between bg-gradient-to-br from-[#121C30] to-[#1E2B45] text-white p-6 md:p-8 rounded-3xl shadow-lg">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="text-xs font-bold text-slate-300">Resultado de Evaluación</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase ${
                    simulationResult.authorized ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                  }`}>
                    {simulationResult.authorized ? 'Acceso Autorizado' : 'Acceso Restringido'}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Motivo del motor de acceso</span>
                    <p className="text-sm font-extrabold text-white mt-0.5">{simulationResult.reason}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Plan Original</span>
                      <span className="text-xs font-extrabold text-[#ACD638] mt-1 block">{simulationResult.planOriginal}</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Promoción Aplicable</span>
                      <span className="text-xs font-extrabold text-white mt-1 block">{simulationResult.promocionAplicable || 'Ninguna'}</span>
                    </div>
                  </div>

                  {simulationResult.requiresPremiumPopup && (
                    <div className="p-4 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs space-y-1">
                      <span className="font-extrabold block">Simulación de Comportamiento en la PWA:</span>
                      <p>Al pulsar esta funcionalidad, el usuario gratuito visualizará el pop-up comercial de suscripción Premium sin que el botón aparezca deshabilitado.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                <span>Motor de Reglas Centralizado v2.4</span>
                <span className="text-[#ACD638] font-bold">Modo DEMO Activo</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ESTADÍSTICAS E HISTORIAL */}
      {activeTab === 'auditoria' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 space-y-6">
            <div>
              <h2 className="text-lg font-extrabold text-[#121C30]">Historial de Auditoría de Cambios</h2>
              <p className="text-xs text-slate-500">
                Registro inalterable de modificaciones en la configuración de funcionalidades, administradores responsables y motivos.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                    <th className="py-4 px-6">Fecha y Hora</th>
                    <th className="py-4 px-4">Administrador</th>
                    <th className="py-4 px-4">Funcionalidad</th>
                    <th className="py-4 px-4">Configuración Anterior / Nueva</th>
                    <th className="py-4 px-4">Motivo</th>
                    <th className="py-4 px-6 text-right">Vigencia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-bold text-[#121C30]">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 px-6 text-slate-500 font-mono text-[11px]">{log.fecha}</td>
                      <td className="py-4 px-4 text-[#121C30]">{log.adminNombre}</td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-extrabold">
                          {log.funcionalidadId}
                        </span>
                      </td>
                      <td className="py-4 px-4 space-y-1">
                        <span className="block text-[10px] text-slate-400">Ant: {log.configuracionAnterior}</span>
                        <span className="block text-[11px] text-emerald-700 font-extrabold">Nuevo: {log.configuracionNueva}</span>
                      </td>
                      <td className="py-4 px-4 text-slate-600">{log.motivo}</td>
                      <td className="py-4 px-6 text-right text-slate-500 font-mono text-[11px]">{log.fechaVigencia}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* EDIT FEATURE MODAL */}
      {editStateModalOpen && editingFeature && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-extrabold text-[#ACD638] uppercase tracking-wider">Configuración de Funcionalidad</span>
                <h3 className="text-lg font-extrabold text-[#121C30]">{editingFeature.nombre}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditStateModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-[#121C30]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFeature} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Estado de la funcionalidad:</label>
                <select
                  value={editingFeature.estado}
                  onChange={(e) => setEditingFeature({ ...editingFeature, estado: e.target.value as FeatureState })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                >
                  <option value="GRATUITO">Gratuito</option>
                  <option value="PREMIUM">Premium</option>
                  <option value="PROMOCIONAL">Promocional</option>
                  <option value="MANTENIMIENTO">Mantenimiento</option>
                  <option value="OCULTO">Oculto</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Nivel de acceso:</label>
                <select
                  value={editingFeature.nivelAcceso}
                  onChange={(e) => setEditingFeature({ ...editingFeature, nivelAcceso: e.target.value as any })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                >
                  <option value="Libre">Libre</option>
                  <option value="Suscripción Requerida">Suscripción Requerida</option>
                  <option value="Promocional">Promocional</option>
                  <option value="Restringido">Restringido</option>
                </select>
              </div>

              {editingFeature.estado === 'MANTENIMIENTO' && (
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-rose-600">Mensaje informativo de mantenimiento:</label>
                  <input
                    type="text"
                    value={editingFeature.mensajeMantenimiento || ''}
                    onChange={(e) => setEditingFeature({ ...editingFeature, mensajeMantenimiento: e.target.value })}
                    placeholder="Ej: Módulo en actualización hasta las 14:00 hrs."
                    className="w-full px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-[#121C30]"
                  />
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditStateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9bc231] text-[#121C30] text-xs font-extrabold shadow-md transition cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW/EDIT PROMO MODAL */}
      {promoModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-extrabold text-[#ACD638] uppercase tracking-wider">Administrador de Promociones</span>
                <h3 className="text-lg font-extrabold text-[#121C30]">
                  {currentPromo.id ? 'Editar Promoción' : 'Nueva Promoción de Acceso'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-[#121C30]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePromo} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Nombre de la promoción:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Patrocinio Banco General - Diciembre Pro"
                  value={currentPromo.nombre || ''}
                  onChange={(e) => setCurrentPromo({ ...currentPromo, nombre: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Descripción comercial:</label>
                <textarea
                  rows={2}
                  placeholder="Explique el beneficio de acceso temporal..."
                  value={currentPromo.descripcion || ''}
                  onChange={(e) => setCurrentPromo({ ...currentPromo, descripcion: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-[#121C30]">Seleccionar Funcionalidades Premium a Liberar:</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-slate-50 border border-slate-200 rounded-xl">
                  {features.map((f) => {
                    const selected = currentPromo.funcionalidadesIds?.includes(f.id);
                    return (
                      <label key={f.id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-200/50 cursor-pointer text-xs font-bold text-[#121C30]">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(e) => {
                            const currentList = currentPromo.funcionalidadesIds || [];
                            if (e.target.checked) {
                              setCurrentPromo({ ...currentPromo, funcionalidadesIds: [...currentList, f.id] });
                            } else {
                              setCurrentPromo({ ...currentPromo, funcionalidadesIds: currentList.filter((x) => x !== f.id) });
                            }
                          }}
                          className="rounded text-[#ACD638] focus:ring-[#ACD638]"
                        />
                        <span className="truncate">{f.nombre}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#121C30]">Segmento de beneficiarios:</label>
                  <select
                    value={currentPromo.segmento || 'Todos los gratuitos'}
                    onChange={(e) => setCurrentPromo({ ...currentPromo, segmento: e.target.value as any })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                  >
                    <option value="Todos los gratuitos">Todos los jugadores gratuitos</option>
                    <option value="Nuevos usuarios">Nuevos usuarios</option>
                    <option value="Jugadores Premium">Jugadores Premium</option>
                    <option value="Suscriptores vencidos">Suscriptores vencidos</option>
                    <option value="Provincia">Por Provincia</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#121C30]">Patrocinador asociado (Opcional):</label>
                  <input
                    type="text"
                    placeholder="Ej: Banco General"
                    value={currentPromo.patrocinador || ''}
                    onChange={(e) => setCurrentPromo({ ...currentPromo, patrocinador: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#121C30]">Fecha y hora inicio (Panamá UTC-5):</label>
                  <input
                    type="text"
                    value={currentPromo.fechaInicio || ''}
                    onChange={(e) => setCurrentPromo({ ...currentPromo, fechaInicio: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-[#121C30]">Fecha y hora finalización (Panamá UTC-5):</label>
                  <input
                    type="text"
                    value={currentPromo.fechaFin || ''}
                    onChange={(e) => setCurrentPromo({ ...currentPromo, fechaFin: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#121C30]">Mensaje comercial informativo:</label>
                <input
                  type="text"
                  placeholder="Ej: Disfruta gratis gracias a nuestro patrocinador oficial."
                  value={currentPromo.mensajeComercial || ''}
                  onChange={(e) => setCurrentPromo({ ...currentPromo, mensajeComercial: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#121C30]"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPromoModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9bc231] text-[#121C30] text-xs font-extrabold shadow-md transition cursor-pointer"
                >
                  Guardar y Activar Promoción
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
