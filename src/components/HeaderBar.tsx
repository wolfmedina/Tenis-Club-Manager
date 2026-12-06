import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Archive,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  LogOut,
  MapPin,
  Menu,
  RotateCcw,
  Search,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo, PlayerAvatar } from './VisualAssets';
import type { Role } from '../types/tennis';
import {
  archiveComunicadoForUser,
  COMUNICACIONES_EVENT,
  getUserInboxComunicados,
  markAllComunicadosReadForUser,
  markComunicadoReadForUser,
  type Comunicado,
  type InboxComunicadoItem,
} from '../services/comunicacionesState';
import { ComunicadoDetailModal } from './modals/ComunicadoDetailModal';

interface HeaderBarProps {
  onToggleSidebar?: () => void;
  onNavigateModule?: (module: string) => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  onToggleSidebar,
  onNavigateModule,
}) => {
  const {
    state,
    currentUser,
    activeSede,
    switchSede,
    switchRole,
    resetDemoData,
    markAllNotificationsRead,
    showToast,
    logout,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showSedeMenu, setShowSedeMenu] = useState(false);
  const [showNotifsMenu, setShowNotifsMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifCategoryFilter, setNotifCategoryFilter] = useState<string>('Todas');
  const [selectedComunicado, setSelectedComunicado] = useState<Comunicado | null>(null);
  const [comunicadosTick, setComunicadosTick] = useState(0);

  const sedeRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onComUpdate = () => setComunicadosTick((t) => t + 1);
    window.addEventListener(COMUNICACIONES_EVENT, onComUpdate);
    return () => window.removeEventListener(COMUNICACIONES_EVENT, onComUpdate);
  }, []);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sedeRef.current && !sedeRef.current.contains(e.target as Node)) {
        setShowSedeMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifsMenu(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const comunicadoInbox = useMemo<InboxComunicadoItem[]>(() => {
    return getUserInboxComunicados(currentUser.id, state);
  }, [currentUser.id, state, comunicadosTick]);

  const userNotifications = state.notificaciones.filter(
    (n) => n.usuarioId === currentUser.id || n.usuarioId === 'ALL'
  );

  const unreadComsCount = comunicadoInbox.filter((item) => !item.entrega.leido).length;
  const unreadSystemCount = userNotifications.filter((n) => !n.leida).length;
  const unreadCount = unreadComsCount + unreadSystemCount;

  const filteredComunicadoInbox = useMemo(() => {
    if (notifCategoryFilter === 'Todas') return comunicadoInbox;
    return comunicadoInbox.filter((item) => {
      if (notifCategoryFilter === 'Institucional') {
        return (
          item.comunicado.tipoComunicado === 'Avisos institucionales' ||
          item.comunicado.tipoComunicado === 'Mantenimiento programado' ||
          item.comunicado.tipoComunicado === 'Actualizaciones de la plataforma'
        );
      }
      if (notifCategoryFilter === 'Deportiva') {
        return (
          item.comunicado.tipoComunicado === 'Información deportiva' ||
          item.comunicado.tipoComunicado === 'Invitaciones a torneos'
        );
      }
      if (notifCategoryFilter === 'Comercial') {
        return item.comunicado.clasificacion === 'Comercial / Promocional';
      }
      if (notifCategoryFilter === 'Administrativa') {
        return (
          item.comunicado.tipoComunicado === 'Información para instalaciones' ||
          item.comunicado.tipoComunicado === 'Avisos administrativos individuales' ||
          item.comunicado.tipoComunicado === 'Nuevas funcionalidades' ||
          item.comunicado.tipoComunicado === 'Beneficios para instructores'
        );
      }
      return true;
    });
  }, [comunicadoInbox, notifCategoryFilter]);

  // Search results calculation
  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedUsers = state.usuarios
      .filter((u) => u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
      .slice(0, 4);

    const matchedReservas = state.reservas
      .filter(
        (r) =>
          r.codigo.toLowerCase().includes(q) ||
          r.participantes.some((p) => p.toLowerCase().includes(q))
      )
      .slice(0, 4);

    const matchedCanchas = state.canchas
      .filter((c) => c.nombre.toLowerCase().includes(q) || c.superficie.toLowerCase().includes(q))
      .slice(0, 4);

    const matchedClases = state.clases
      .filter((cl) => cl.titulo.toLowerCase().includes(q))
      .slice(0, 4);

    return {
      users: matchedUsers,
      reservas: matchedReservas,
      canchas: matchedCanchas,
      clases: matchedClases,
    };
  }, [searchQuery, state]);

  const initials = currentUser.nombre
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const roleLabel =
    currentUser.rol === 'superadmin'
      ? 'Superadministrador'
      : currentUser.rol === 'admin'
        ? 'Administrador'
        : currentUser.rol === 'instructor'
          ? 'Instructor Head Coach'
          : 'Jugador Titular';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#18243E] text-white border-b border-white/10 shadow-md">
      <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Wordmark + Collapse Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Alternar menú lateral"
            className="p-2 -ml-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" className="h-9 w-auto drop-shadow-sm" />
            <div className="hidden lg:flex items-center gap-2">
              <span className="font-extrabold text-sm tracking-wider uppercase text-white whitespace-nowrap">
                TENIS CLUB PANAMÁ
              </span>
              <span className="text-slate-400 font-light text-sm">|</span>
              <span className="text-slate-300 text-xs font-medium whitespace-nowrap">
                Panel de Administración
              </span>
            </div>
          </div>
        </div>

        {/* Center: Global Search Input */}
        <div className="flex-1 max-w-xl mx-2 relative">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchModal(true);
              }}
              onFocus={() => setShowSearchModal(true)}
              placeholder="Buscar miembro, reserva, pago, clase..."
              className="w-full pl-10 pr-9 py-2 rounded-xl bg-white/10 hover:bg-white/15 focus:bg-white focus:text-[#18243E] text-white text-xs sm:text-sm placeholder:text-slate-300 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#ACD638] transition shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchModal(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Instant Search Results Flyout */}
          {showSearchModal && searchResults && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 text-[#1E2B45] p-3 max-h-96 overflow-y-auto z-50 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Resultados para &quot;{searchQuery}&quot;
                </span>
                <button
                  type="button"
                  onClick={() => setShowSearchModal(false)}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  Cerrar
                </button>
              </div>

              {searchResults.users.length === 0 &&
              searchResults.reservas.length === 0 &&
              searchResults.canchas.length === 0 &&
              searchResults.clases.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No se encontraron coincidencias para &quot;{searchQuery}&quot;
                </p>
              ) : (
                <div className="space-y-3">
                  {searchResults.users.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#273758] mb-1">Miembros y Jugadores</p>
                      <div className="space-y-1">
                        {searchResults.users.map((u) => (
                          <div
                            key={u.id}
                            onClick={() => {
                              onNavigateModule?.('jugadores');
                              setShowSearchModal(false);
                            }}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <PlayerAvatar nombre={u.nombre} seed={u.avatarSeed} size="xs" />
                              <div>
                                <span className="font-bold text-[#1E2B45] block">{u.nombre}</span>
                                <span className="text-[10px] text-slate-400">{u.email}</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                              {u.categoria}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.reservas.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#273758] mb-1">Reservas</p>
                      <div className="space-y-1">
                        {searchResults.reservas.map((r) => (
                          <div
                            key={r.id}
                            onClick={() => {
                              onNavigateModule?.('calendario');
                              setShowSearchModal(false);
                            }}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs"
                          >
                            <div>
                              <span className="font-mono font-bold text-[#273758]">{r.codigo}</span>
                              <span className="text-[11px] text-slate-500 ml-2">
                                {r.participantes[0]} · {r.fecha} {r.horaInicio}
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-[#ACD638]/20 text-[10px] font-bold text-[#4B6B10]">
                              {r.estado}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.clases.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#273758] mb-1">Clases y Programas</p>
                      <div className="space-y-1">
                        {searchResults.clases.map((cl) => (
                          <div
                            key={cl.id}
                            onClick={() => {
                              onNavigateModule?.('clases');
                              setShowSearchModal(false);
                            }}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs"
                          >
                            <span className="font-semibold text-[#1E2B45]">{cl.titulo}</span>
                            <span className="text-[10px] text-slate-400">
                              {cl.fecha} {cl.horaInicio}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Facility Switcher, Notifications, User Avatar */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Facility Location Selector */}
          <div className="relative" ref={sedeRef}>
            <button
              type="button"
              onClick={() => setShowSedeMenu((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold transition cursor-pointer border border-white/5"
            >
              <MapPin className="w-3.5 h-3.5 text-[#ACD638] shrink-0" />
              <span className="hidden md:inline max-w-[140px] truncate">
                {activeSede.nombre}
              </span>
              <span className="md:hidden">Sede</span>
              <ChevronDown className="w-3 h-3 text-slate-300" />
            </button>

            {showSedeMenu && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 text-[#1E2B45] p-2 z-50 animate-in fade-in slide-in-from-top-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2.5 py-1">
                  Seleccionar Instalación Deportiva
                </p>
                <div className="space-y-1 mt-1">
                  {state.sedes.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        switchSede(s.id);
                        setShowSedeMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                        s.id === activeSede.id
                          ? 'bg-[#ACD638]/20 text-[#273758] font-bold'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="truncate">
                        <span className="block truncate">{s.nombre}</span>
                        <span className="text-[10px] text-slate-400 block font-normal">
                          {s.provincia} · {s.tipo}
                        </span>
                      </div>
                      {s.id === activeSede.id && (
                        <CheckCircle2 className="w-4 h-4 text-[#4B6B10] shrink-0 ml-1" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Center Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotifsMenu((v) => !v)}
              aria-label="Centro de Notificaciones"
              className="relative p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ACD638] text-[#121C30] text-[10px] font-black flex items-center justify-center ring-2 ring-[#18243E] tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifsMenu && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-[420px] bg-white rounded-2xl shadow-2xl border border-slate-200 text-[#1E2B45] p-3.5 z-50 animate-in fade-in slide-in-from-top-1 space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-[#273758]" />
                    <span className="text-xs font-extrabold text-[#1E2B45]">
                      Centro de Notificaciones ({unreadCount} sin leer)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          markAllNotificationsRead();
                          markAllComunicadosReadForUser(currentUser.id, state);
                          showToast('Todas las notificaciones marcadas como leídas.', 'info');
                        }}
                        className="text-[11px] font-bold text-[#5E8210] hover:underline cursor-pointer"
                      >
                        Marcar todo leído
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowNotifsMenu(false)}
                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Category Filter */}
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
                  {['Todas', 'Institucional', 'Administrativa', 'Deportiva', 'Comercial'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNotifCategoryFilter(cat)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                        notifCategoryFilter === cat
                          ? 'bg-[#273758] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {filteredComunicadoInbox.map(({ comunicado, entrega }) => (
                    <div
                      key={comunicado.comunicadoId}
                      className={`p-3 rounded-xl border transition text-xs space-y-1.5 ${
                        entrega.leido
                          ? 'bg-slate-50 border-slate-200 text-slate-600'
                          : 'bg-[#ACD638]/10 border-[#ACD638]/50 text-[#1E2B45]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                        <span className="font-bold text-[#5E8210]">{comunicado.tipoComunicado}</span>
                        <span className="tabular-nums">{comunicado.fechaPublicacion}</span>
                      </div>
                      <p className="font-extrabold text-[#1E2B45] leading-snug">
                        {comunicado.titulo}
                      </p>
                      <p className="text-[11px] text-slate-600 line-clamp-2">
                        {comunicado.mensaje.replace(/[#*_]/g, '')}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            markComunicadoReadForUser(comunicado.comunicadoId, currentUser.id, state);
                            setSelectedComunicado(comunicado);
                            setShowNotifsMenu(false);
                          }}
                          className="text-[11px] font-extrabold text-[#273758] hover:underline cursor-pointer"
                        >
                          Abrir comunicado completo
                        </button>
                        <div className="flex items-center gap-2">
                          {!entrega.leido && (
                            <button
                              type="button"
                              onClick={() =>
                                markComunicadoReadForUser(comunicado.comunicadoId, currentUser.id, state)
                              }
                              className="p-1 rounded hover:bg-white text-[#5E8210] cursor-pointer"
                              title="Marcar como leído"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              archiveComunicadoForUser(comunicado.comunicadoId, currentUser.id, state);
                              showToast('Comunicado archivado de tu bandeja.', 'info');
                            }}
                            className="p-1 rounded hover:bg-white text-slate-400 hover:text-slate-600 cursor-pointer"
                            title="Archivar"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {notifCategoryFilter === 'Todas' &&
                    userNotifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-0.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#1E2B45]">{n.titulo}</span>
                          <span className="text-[10px] text-slate-400">{n.fechaTexto}</span>
                        </div>
                        <p className="text-slate-600 text-[11px] leading-relaxed">{n.mensaje}</p>
                      </div>
                    ))}

                  {filteredComunicadoInbox.length === 0 &&
                    (notifCategoryFilter !== 'Todas' || userNotifications.length === 0) && (
                      <p className="text-xs text-slate-400 py-6 text-center">
                        No hay comunicados en esta categoría para tu perfil.
                      </p>
                    )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile & Demo Switcher */}
          <div className="relative" ref={userRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu((v) => !v)}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-white/10 transition cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#ACD638] text-[#16223B] font-extrabold text-xs flex items-center justify-center shadow-sm shrink-0">
                {initials}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <span className="block text-xs font-bold text-white truncate max-w-[120px]">
                  {currentUser.nombre}
                </span>
                <span className="block text-[10px] text-slate-300 font-medium">
                  {roleLabel}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 text-[#1E2B45] p-3 z-50 animate-in fade-in slide-in-from-top-1 space-y-3">
                <div className="pb-2 border-b border-slate-100 flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-[#ACD638] text-[#16223B] font-extrabold text-sm flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-[#1E2B45] truncate">{currentUser.nombre}</p>
                    <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-slate-100 text-[9.5px] font-extrabold text-[#273758]">
                      {roleLabel}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Cambiar Perfil Demostración
                  </p>
                  <div className="space-y-1">
                    {[
                      { rol: 'superadmin' as Role, label: 'Superadministrador nacional', userId: undefined },
                      { rol: 'admin' as Role, label: 'Administrador de instalación', userId: undefined },
                      { rol: 'instructor' as Role, label: 'Instructor: Carlos Méndez (Coach)', userId: 'u_instructor' },
                      { rol: 'instructor' as Role, label: 'Instructora: María Fernández (Senior)', userId: 'u_instructor_maria' },
                    ].map((item, idx) => {
                      const isCurrentActive =
                        item.userId
                          ? currentUser.id === item.userId
                          : currentUser.rol === item.rol && (item.rol !== 'instructor' || !item.userId);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            switchRole(item.rol, undefined, item.userId);
                            setShowUserMenu(false);
                          }}
                          className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                            isCurrentActive
                              ? 'bg-[#ACD638] text-[#16223B] font-bold'
                              : 'hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          {isCurrentActive && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#16223B] shrink-0 ml-1" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                    <span>Reiniciar datos demo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    <span>Ir a pantalla de acceso</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ComunicadoDetailModal
        comunicado={selectedComunicado}
        onClose={() => setSelectedComunicado(null)}
        onNavigateInternal={(mod) => onNavigateModule?.(mod)}
        onActionToast={(msg) => showToast(msg, 'info')}
      />
    </header>
  );
};
