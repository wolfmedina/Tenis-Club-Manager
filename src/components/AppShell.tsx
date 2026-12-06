import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  DollarSign,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  RotateCcw,
  Scale,
  Settings,
  Shield,
  Trophy,
  UserCheck,
  Users,
  Vote,
  Wallet,
  Wrench,
  X,
  Layers,
  BookOpen,
  FileText,
  Sliders,
  Award,
  Sparkles,
  TrendingUp,
  Presentation,
  Video,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AdminModule } from '../types/tennis';
import type { AdPlacementId } from '../services/publicidadState';
import { HeaderBar } from './HeaderBar';
import { BrandLogo } from './VisualAssets';
import { AdminLoginView } from './views/AdminLoginView';
import { AdminDashboardView } from './views/admin/AdminDashboardView';
import { AdminCalendarView } from './views/admin/AdminCalendarView';
import { AdminFacilitiesView } from './views/admin/AdminFacilitiesView';
import { AdminCourtsView } from './views/admin/AdminCourtsView';
import { AdminMaintenanceView } from './views/admin/AdminMaintenanceView';
import { AdminCheckInView } from './views/admin/AdminCheckInView';
import { AdminPlayersView } from './views/admin/AdminPlayersView';
import { AdminInstructorsView } from './views/admin/AdminInstructorsView';
import { AdminClassesView } from './views/admin/AdminClassesView';
import { AdminCommunityView } from './views/admin/AdminCommunityView';
import { AdminFinanceView } from './views/admin/AdminFinanceView';
import { AdminReportsView } from './views/admin/AdminReportsView';
import { AdminSettingsView } from './views/admin/AdminSettingsView';
import { AdminMiClubDeportivoView } from './views/admin/AdminMiClubDeportivoView';
import { AdminSuperManagerDashboardView } from './views/admin/AdminSuperManagerDashboardView';
import { AdminPlansSubscriptionsView } from './views/admin/AdminPlansSubscriptionsView';
import { AdminSubscribersView } from './views/admin/AdminSubscribersView';
import { AdminWooCommerceEmulationView } from './views/admin/AdminWooCommerceEmulationView';
import { AdminComunicacionesView } from './views/admin/AdminComunicacionesView';
import { AdminPublicidadView } from './views/admin/AdminPublicidadView';
import { AdminFuncionalidadesAccesosView } from './views/admin/AdminFuncionalidadesAccesosView';
import { AdminVideosTutorialesView } from './views/admin/AdminVideosTutorialesView';
import { InstructorDashboardView } from './views/admin/InstructorDashboardView';
import { AdBannerSlot } from './ads/AdBannerSlot';
import { NewBookingModal } from './modals/NewBookingModal';

interface NavItemDef {
  id: AdminModule;
  label: string;
  icon: any;
  isActive: boolean;
  section?: string;
}

export const AppShell: React.FC = () => {
  const { state, currentUser, activeSede, toast, showToast, switchRole } = useApp();

  const [activeModule, setActiveModule] = useState<AdminModule>(
    currentUser.rol === 'instructor' ? 'inst_dashboard' : 'dashboard'
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);

  // Synchronize active module when profile/role changes
  useEffect(() => {
    if (currentUser.rol === 'instructor') {
      if (!activeModule.startsWith('inst_')) {
        setActiveModule('inst_dashboard');
      }
    } else {
      if (activeModule.startsWith('inst_')) {
        setActiveModule('dashboard');
      } else if (
        (activeModule === 'comunicaciones' || activeModule === 'publicidad') &&
        currentUser.rol !== 'superadmin'
      ) {
        setActiveModule('dashboard');
      }
    }
  }, [currentUser.rol, activeModule]);

  const managerAdPlacement = useMemo<AdPlacementId | null>(() => {
    if (activeModule === 'publicidad' || activeModule === 'comunicaciones') return null;
    if (currentUser.rol === 'instructor') return 'manager_instructor';
    if (activeModule === 'calendario') return 'manager_calendario';
    if (
      activeModule === 'miclub_deportivo' ||
      activeModule === 'comunidad' ||
      activeModule === 'partidos' ||
      activeModule === 'planificacion' ||
      activeModule === 'resultados' ||
      activeModule === 'rankings'
    ) {
      return 'manager_comunidad';
    }
    if (activeModule === 'dashboard' && currentUser.rol === 'admin') {
      return 'manager_dashboard';
    }
    return null;
  }, [activeModule, currentUser.rol]);

  // Filter navigation items dynamically based on role permissions
  const navItems = useMemo<NavItemDef[]>(() => {
    if (currentUser.rol === 'superadmin') {
      return [
        { id: 'dashboard' as AdminModule, label: 'Dashboard Comercial', icon: LayoutDashboard, isActive: activeModule === 'dashboard' },
        { id: 'miclub_deportivo' as AdminModule, label: 'Mi Club (Deportivo)', icon: Trophy, isActive: activeModule === 'miclub_deportivo' },
        { id: 'canchas' as AdminModule, label: 'Instalaciones & Canchas', icon: Building2, isActive: activeModule === 'canchas' || activeModule === 'instalaciones' },
        { id: 'jugadores' as AdminModule, label: 'Jugadores & Miembros', icon: Users, isActive: activeModule === 'jugadores' || activeModule === 'comunidad' },
        { id: 'transacciones' as AdminModule, label: 'Pagos y Facturación', icon: CreditCard, isActive: activeModule === 'transacciones' },
        { id: 'reportes_financieros' as AdminModule, label: 'Reportes Globales', icon: BarChart3, isActive: activeModule === 'reportes_financieros' },
        { id: 'suscripciones_planes' as AdminModule, label: 'Planes y Suscripciones', icon: Layers, isActive: activeModule === 'suscripciones_planes' || activeModule === 'suscripciones_usuarios' },
        { id: 'funcionalidades_accesos' as AdminModule, label: 'Funcionalidades y accesos', icon: Sliders, isActive: activeModule === 'funcionalidades_accesos' },
        { id: 'videos_tutoriales' as AdminModule, label: 'Videos y tutoriales', icon: Video, isActive: activeModule === 'videos_tutoriales' },
        { id: 'woocommerce_pedidos' as AdminModule, label: 'Pedidos WooCommerce', icon: Wallet, isActive: activeModule === 'woocommerce_pedidos' },
        { id: 'publicidad' as AdminModule, label: 'Publicidad', icon: Presentation, isActive: activeModule === 'publicidad' },
        { id: 'comunicaciones' as AdminModule, label: 'Comunicaciones', icon: Megaphone, isActive: activeModule === 'comunicaciones' },
        { id: 'config_general' as AdminModule, label: 'Configuración Global', icon: Settings, isActive: activeModule === 'config_general' },
      ];
    } else if (currentUser.rol === 'admin') {
      return [
        { id: 'dashboard' as AdminModule, label: 'Dashboard Sede', icon: LayoutDashboard, isActive: activeModule === 'dashboard' },
        { id: 'calendario' as AdminModule, label: 'Calendario Reservas', icon: Calendar, isActive: activeModule === 'calendario' },
        { id: 'canchas' as AdminModule, label: 'Mis Canchas & Tarifas', icon: Building2, isActive: activeModule === 'canchas' },
        { id: 'mantenimiento' as AdminModule, label: 'Mantenimiento & Lluvia', icon: Wrench, isActive: activeModule === 'mantenimiento' },
        { id: 'checkin' as AdminModule, label: 'Check-in y Asistencia', icon: UserCheck, isActive: activeModule === 'checkin' },
        { id: 'clases' as AdminModule, label: 'Clases e Instructores', icon: GraduationCap, isActive: activeModule === 'clases' || activeModule === 'instructores' },
        { id: 'jugadores' as AdminModule, label: 'Clientes de Sede', icon: Users, isActive: activeModule === 'jugadores' },
        { id: 'transacciones' as AdminModule, label: 'Comprobantes & Ingresos', icon: CreditCard, isActive: activeModule === 'transacciones' },
        { id: 'config_general' as AdminModule, label: 'Configuración de Sede', icon: Settings, isActive: activeModule === 'config_general' },
      ];
    } else {
      // Instructor role (Completely independent professional portal with exact 5 sections)
      return [
        // Inicio
        { id: 'inst_dashboard' as AdminModule, label: 'Mi dashboard', icon: LayoutDashboard, isActive: activeModule === 'inst_dashboard' || activeModule === 'dashboard', section: 'Inicio' },

        // Gestión de clases
        { id: 'inst_agenda' as AdminModule, label: 'Mi agenda', icon: Calendar, isActive: activeModule === 'inst_agenda', section: 'Gestión de clases' },
        { id: 'inst_solicitudes' as AdminModule, label: 'Solicitudes de clases', icon: Clock, isActive: activeModule === 'inst_solicitudes' },
        { id: 'inst_programadas' as AdminModule, label: 'Clases programadas', icon: GraduationCap, isActive: activeModule === 'inst_programadas' },
        { id: 'inst_realizadas' as AdminModule, label: 'Clases realizadas', icon: CheckCircle2, isActive: activeModule === 'inst_realizadas' },
        { id: 'inst_asistencia' as AdminModule, label: 'Asistencia y confirmaciones', icon: UserCheck, isActive: activeModule === 'inst_asistencia' },

        // Alumnos
        { id: 'inst_alumnos' as AdminModule, label: 'Mis alumnos', icon: Users, isActive: activeModule === 'inst_alumnos', section: 'Alumnos' },
        { id: 'inst_historial_alumnos' as AdminModule, label: 'Historial de clases', icon: BookOpen, isActive: activeModule === 'inst_historial_alumnos' },
        { id: 'inst_seguimiento' as AdminModule, label: 'Seguimiento y evaluaciones', icon: TrendingUp, isActive: activeModule === 'inst_seguimiento' },
        { id: 'inst_notas_progreso' as AdminModule, label: 'Notas de progreso', icon: FileText, isActive: activeModule === 'inst_notas_progreso' },

        // Administración profesional
        { id: 'inst_disponibilidad' as AdminModule, label: 'Mi disponibilidad', icon: Sliders, isActive: activeModule === 'inst_disponibilidad', section: 'Administración profesional' },
        { id: 'inst_tarifas' as AdminModule, label: 'Mis tarifas', icon: Award, isActive: activeModule === 'inst_tarifas' },
        { id: 'inst_ingresos' as AdminModule, label: 'Mis ingresos', icon: DollarSign, isActive: activeModule === 'inst_ingresos' },
        { id: 'inst_comprobantes' as AdminModule, label: 'Mis comprobantes', icon: CreditCard, isActive: activeModule === 'inst_comprobantes' },
        { id: 'inst_reportes' as AdminModule, label: 'Mis reportes', icon: BarChart3, isActive: activeModule === 'inst_reportes' },

        // Mi cuenta
        { id: 'inst_perfil' as AdminModule, label: 'Perfil profesional', icon: Shield, isActive: activeModule === 'inst_perfil', section: 'Mi cuenta' },
        { id: 'inst_datos_cobro' as AdminModule, label: 'Mis datos de cobro', icon: Wallet, isActive: activeModule === 'inst_datos_cobro' },
        { id: 'inst_suscripcion' as AdminModule, label: 'Mi suscripción', icon: Sparkles, isActive: activeModule === 'inst_suscripcion' },
        { id: 'inst_config' as AdminModule, label: 'Configuración personal', icon: Settings, isActive: activeModule === 'inst_config' },
      ];
    }
  }, [currentUser.rol, activeModule]);

  if (!state.isAuthenticated) {
    return <AdminLoginView />;
  }

  return (
    <div className="h-screen w-full bg-[#F4F6F9] flex flex-row antialiased text-[#1E2B45] overflow-hidden selection:bg-[#ACD638] selection:text-[#16223B]">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 rounded-2xl px-5 py-3 text-xs font-extrabold shadow-2xl flex items-center gap-2 pointer-events-none animate-in fade-in slide-in-from-bottom-2 ${
            toast.tone === 'error'
              ? 'bg-rose-600 text-white'
              : toast.tone === 'info'
                ? 'bg-[#273758] text-white'
                : 'bg-[#ACD638] text-[#16223B]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Sidebar Overlay on Mobile */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-50 md:hidden backdrop-blur-xs"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (Faithful to 10_Administracion_Web.png) */}
      <aside
        className={`fixed md:relative top-0 h-full z-40 md:z-30 bg-[#121C30] text-white flex flex-col justify-between shrink-0 transition-all duration-300 border-r border-white/5 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full justify-between overflow-hidden">
          {/* Top Brand & Navigation */}
          <div className="flex flex-col overflow-hidden">
            {/* Sidebar Header Brand Lockup */}
            <div className="p-4 pb-3 flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" className="h-9 w-auto drop-shadow-md" />
                {!sidebarCollapsed && (
                  <div className="leading-tight">
                    <span className="block font-extrabold text-xs uppercase tracking-wider text-white">
                      TENIS CLUB PANAMÁ
                    </span>
                    <span className="block text-[9.5px] font-bold text-[#ACD638] tracking-tight uppercase">
                      {currentUser.rol === 'instructor'
                        ? 'PORTAL DEL INSTRUCTOR'
                        : currentUser.rol === 'superadmin'
                          ? 'ADMINISTRACIÓN GLOBAL'
                          : 'ADMINISTRACIÓN DE INSTALACIONES'}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white md:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Items List (With sections for instructor) */}
            <div className="overflow-y-auto px-3 py-3 space-y-1 no-scrollbar">
              {navItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive = item.isActive;
                const showSectionHeader =
                  !sidebarCollapsed &&
                  item.section &&
                  (idx === 0 || navItems[idx - 1].section !== item.section);

                return (
                  <React.Fragment key={item.id}>
                    {showSectionHeader && (
                      <div className="px-3 pt-3 pb-1 text-[9.5px] font-extrabold uppercase tracking-wider text-slate-400">
                        {item.section}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModule(item.id);
                        setMobileSidebarOpen(false);
                      }}
                      title={item.label}
                      className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs transition cursor-pointer ${
                        isActive
                          ? 'bg-[#ACD638] text-[#121C30] shadow-sm font-extrabold'
                          : 'text-slate-300 hover:text-white hover:bg-white/10 font-bold'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#121C30]' : 'text-slate-300'
                        }`}
                      />
                      {!sidebarCollapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Interactive Bottom Card: Dedicated Instructor Credential vs Facility Card */}
          {currentUser.rol === 'instructor' ? (
            !sidebarCollapsed ? (
              <div className="p-3 shrink-0 border-t border-white/10">
                <div
                  onClick={() => {
                    setActiveModule('inst_perfil');
                    setMobileSidebarOpen(false);
                  }}
                  className="group relative rounded-2xl overflow-hidden border border-white/15 bg-[#182642] p-3 shadow-lg cursor-pointer transition hover:border-[#ACD638]/60 hover:shadow-xl space-y-2"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#ACD638] text-[#121C30] font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm">
                      {currentUser.nombre.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1 leading-tight">
                      <span className="block text-[8.5px] font-extrabold text-[#ACD638] uppercase tracking-wider">
                        INSTRUCTOR ACTIVO
                      </span>
                      <h4 className="text-xs font-extrabold text-white truncate">
                        {currentUser.nombre}
                      </h4>
                      <p className="text-[10px] text-slate-300 truncate">
                        Suscripción B/. 7,98 / mes
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-300">
                    <span className="flex items-center gap-1 font-bold text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      ITF Pro Verificado
                    </span>
                    <span className="text-[#ACD638] font-bold group-hover:underline">Mi Perfil →</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 shrink-0 flex justify-center border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveModule('inst_perfil')}
                  title={`Instructor: ${currentUser.nombre}`}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#ACD638] hover:text-[#121C30] text-slate-300 flex items-center justify-center transition border border-white/10 relative"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span className="w-2 h-2 rounded-full bg-[#ACD638] absolute -top-0.5 -right-0.5 ring-2 ring-[#121C30]" />
                </button>
              </div>
            )
          ) : (
            !sidebarCollapsed ? (
              <div className="p-3 shrink-0 border-t border-white/10">
                <div
                  onClick={() => {
                    setActiveModule('instalaciones');
                    setMobileSidebarOpen(false);
                  }}
                  className="group relative rounded-2xl overflow-hidden border border-white/15 bg-[#182642] shadow-lg cursor-pointer transition hover:border-[#ACD638]/60 hover:shadow-xl"
                >
                  {/* Background Image: High-res illuminated court */}
                  <div className="h-28 w-full relative overflow-hidden">
                    <img
                      src="/assets/photos/privadas/privada_01.webp"
                      alt="Tenis Club Panamá"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#10192A] via-[#121C30]/75 to-transparent" />

                    {/* Live Status Pill at Top Right */}
                    <div className="absolute top-2 right-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-[9.5px] font-bold text-[#ACD638] border border-white/10">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ACD638] animate-pulse" />
                        Operacional
                      </span>
                    </div>

                    {/* Venue Info at Bottom */}
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-end justify-between">
                      <div className="min-w-0 pr-1">
                        <span className="block text-[9px] font-bold text-[#ACD638] uppercase tracking-wider leading-none mb-1">
                          SEDE ACTIVA
                        </span>
                        <h4 className="text-xs font-extrabold text-white truncate leading-tight drop-shadow-xs">
                          {activeSede.nombre}
                        </h4>
                        <p className="text-[10px] text-slate-300 truncate leading-tight mt-0.5">
                          {activeSede.distrito}, {activeSede.provincia}
                        </p>
                      </div>
                      <div className="w-6 h-6 rounded-lg bg-white/10 backdrop-blur-xs border border-white/20 flex items-center justify-center text-white shrink-0 group-hover:bg-[#ACD638] group-hover:text-[#121C30] transition">
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 shrink-0 flex justify-center border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveModule('instalaciones')}
                  title={`Sede Activa: ${activeSede.nombre}`}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#ACD638] hover:text-[#121C30] text-slate-300 flex items-center justify-center transition border border-white/10 relative"
                >
                  <Building2 className="w-4 h-4" />
                  <span className="w-2 h-2 rounded-full bg-[#ACD638] absolute -top-0.5 -right-0.5 ring-2 ring-[#121C30]" />
                </button>
              </div>
            )
          )}
        </div>
      </aside>

      {/* Main Administrative Canvas */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* Top Header Bar (Pinned) */}
        <HeaderBar
          onToggleSidebar={() => {
            if (window.innerWidth < 768) {
              setMobileSidebarOpen((v) => !v);
            } else {
              setSidebarCollapsed((v) => !v);
            }
          }}
          onNavigateModule={(mod) => setActiveModule(mod as AdminModule)}
        />

        {/* Content Body Viewport (Smooth vertical mouse wheel scrolling) */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto focus:outline-none">
          {managerAdPlacement && (
            <AdBannerSlot
              placementId={managerAdPlacement}
              audience={
                currentUser.rol === 'instructor'
                  ? 'Instructores'
                  : currentUser.rol === 'admin'
                    ? 'Administradores de sede'
                    : 'Todos los usuarios'
              }
              currentSection={activeModule}
              onActionToast={(msg) => showToast(msg, 'info')}
              className="mb-4"
            />
          )}

          {currentUser.rol === 'instructor' ? (
            <InstructorDashboardView activeModule={activeModule} onNavigate={(mod) => setActiveModule(mod)} />
          ) : (
            <>
              {activeModule === 'dashboard' && (
                currentUser.rol === 'superadmin' ? (
                  <AdminSuperManagerDashboardView />
                ) : (
                  <AdminDashboardView
                    onNavigate={(mod) => setActiveModule(mod)}
                    onOpenNewBookingModal={() => setShowNewBookingModal(true)}
                  />
                )
              )}

          {activeModule === 'calendario' && (
            <AdminCalendarView onOpenNewBooking={() => setShowNewBookingModal(true)} />
          )}

          {activeModule === 'miclub_deportivo' && <AdminMiClubDeportivoView />}

          {activeModule === 'instalaciones' && <AdminFacilitiesView />}

          {activeModule === 'canchas' && (
            <AdminCourtsView onNavigate={(mod) => setActiveModule(mod)} />
          )}

          {activeModule === 'mantenimiento' && <AdminMaintenanceView />}

          {activeModule === 'checkin' && <AdminCheckInView />}

          {activeModule === 'jugadores' && <AdminPlayersView />}

          {activeModule === 'instructores' && <AdminInstructorsView />}

          {activeModule === 'clases' && <AdminClassesView />}

          {(activeModule === 'comunidad' ||
            activeModule === 'partidos' ||
            activeModule === 'planificacion' ||
            activeModule === 'resultados' ||
            activeModule === 'rankings') && (
            <AdminCommunityView
              initialSubTab={
                activeModule === 'planificacion'
                  ? 'planificacion'
                  : activeModule === 'resultados'
                    ? 'resultados'
                    : activeModule === 'rankings'
                      ? 'rankings'
                      : 'partidos'
              }
            />
          )}

          {(activeModule === 'transacciones' ||
            activeModule === 'ingresos_instalaciones') && (
            <AdminFinanceView
              initialSubTab={
                activeModule === 'ingresos_instalaciones'
                  ? 'instalaciones'
                  : 'transacciones'
              }
            />
          )}

          {activeModule === 'reportes_financieros' && <AdminReportsView />}

          {activeModule === 'suscripciones_planes' && <AdminPlansSubscriptionsView />}

          {activeModule === 'suscripciones_usuarios' && <AdminSubscribersView />}

          {activeModule === 'woocommerce_pedidos' && <AdminWooCommerceEmulationView />}

          {activeModule === 'publicidad' && <AdminPublicidadView />}

          {activeModule === 'funcionalidades_accesos' && <AdminFuncionalidadesAccesosView />}

          {activeModule === 'videos_tutoriales' && <AdminVideosTutorialesView />}

          {activeModule === 'comunicaciones' && <AdminComunicacionesView />}

          {(activeModule === 'config_general' ||
            activeModule === 'usuarios_admin' ||
            activeModule === 'roles_permisos' ||
            activeModule === 'provincias' ||
            activeModule === 'notificaciones_admin') && <AdminSettingsView />}
            </>
          )}
        </main>
      </div>

      {/* New Booking Modal */}
      <NewBookingModal
        isOpen={showNewBookingModal}
        onClose={() => setShowNewBookingModal(false)}
      />
    </div>
  );
};
