import React, { useState } from 'react';
import {
  DollarSign,
  Users,
  Trophy,
  Shield,
  CreditCard,
  Building2,
  TrendingUp,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Filter,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const AdminSuperManagerDashboardView: React.FC = () => {
  const { state, showToast } = useApp();
  const [dateFilter, setDateFilter] = useState<'mes' | 'anio' | 'historico'>('mes');
  const [provinciaFilter, setProvinciaFilter] = useState<string>('ALL');

  // Compute commercial and movement metrics based on app state data
  const totalJugadores = state.usuarios.filter((u) => u.rol === 'jugador').length;
  const jugadoresGratuitos = Math.max(0, totalJugadores - 38);
  const jugadoresPremium = Math.min(totalJugadores, 38);
  const instructoresTotal = state.instructores.length;
  const instructoresAprobados = state.instructores.filter((i) => i.verificado).length;
  const instructoresPendientes = 2; // demo requests

  const instalacionesAfiliadas = state.sedes.length;
  const canchasActivas = state.canchas.length;

  const suscripcionesActivas = 44;
  const suscripcionesVencidas = 5;
  const suscripcionesCanceladas = 3;

  // 1. Ingresos Propios por suscripciones y afiliaciones
  const ingresosPropiosSuscripciones = suscripcionesActivas * 49.00 + 12450.00; // B/. mock baseline
  const ingresoRecurrenteMensual = 8940.00;
  const renovacionesProximas = 12;
  const pagosPendientesRechazados = 4;
  const conversionRate = Math.round((jugadoresPremium / totalJugadores) * 100);

  // 2. Movimiento económico generado para instalaciones e instructores (SEPARADO)
  const reservasCanchasTotal = state.reservas.length;
  const reservasConfirmadas = state.reservas.filter((r) => r.pagoEstado === 'Aprobado').length;
  const clasesSolicitadas = state.clases.length;
  const clasesConfirmadas = state.clases.filter((c) => c.estado !== 'Cancelada').length;
  const clasesRealizadas = 142; // historical demo count

  const volumenEconomicoExternoReportado = state.reservas.reduce((sum, r) => sum + r.totalPagado, 0) * 4 + 34200.00;
  const volumenEconomicoExternoVerificado = state.reservas
    .filter((r) => r.pagoEstado === 'Aprobado')
    .reduce((sum, r) => sum + r.totalPagado, 0) * 4 + 28900.00;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner & Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-[#182642] to-[#273758] p-6 rounded-3xl text-white shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638] text-[#121C30] text-[10px] font-extrabold uppercase tracking-wider">
              Super Manager · Propietario General
            </span>
            <span className="text-xs text-slate-300 font-medium">Panel Ejecutivo de Tenis Club Panamá</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Dashboard Comercial y de Movimiento Económico
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            Gestión centralizada de suscripciones, ingresos propios de la plataforma y volumen económico generado para sedes e instructores.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 bg-black/20 backdrop-blur-xs p-2 rounded-2xl border border-white/10 shrink-0 flex-wrap">
          <div className="flex items-center gap-1.5 px-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-[#ACD638]" />
            <span className="font-bold text-slate-300">Período:</span>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as any)}
              className="bg-[#121C30] text-white text-xs font-bold rounded-xl px-2 py-1 border border-white/15 outline-none"
            >
              <option value="mes">Este Mes (Diciembre)</option>
              <option value="anio">Año Actual (2026)</option>
              <option value="historico">Histórico Completo</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5 px-2 text-xs border-l border-white/10">
            <span className="font-bold text-slate-300">Provincia:</span>
            <select
              value={provinciaFilter}
              onChange={(e) => setProvinciaFilter(e.target.value)}
              className="bg-[#121C30] text-white text-xs font-bold rounded-xl px-2 py-1 border border-white/15 outline-none"
            >
              <option value="ALL">Todas (Panamá, Chiriquí, etc.)</option>
              <option value="Panamá">Panamá</option>
              <option value="Panamá Oeste">Panamá Oeste</option>
              <option value="Chiriquí">Chiriquí</option>
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 1: INGRESOS PROPIOS DE LA PLATAFORMA (Suscripciones y Afiliaciones) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#ACD638] text-[#121C30] flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#1E2B45]">
                1. Ingresos Propios de Tennis Club (Suscripciones y Afiliaciones)
              </h2>
              <p className="text-xs text-slate-500">
                Facturación directa del propietario de la plataforma SaaS.
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            MRR Estimado: B/. {ingresoRecurrenteMensual.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1 */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ingresos Propios Totales</span>
              <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                B/. {ingresosPropiosSuscripciones.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-600">
              <span className="flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                +14.2% vs mes anterior
              </span>
              <span className="text-slate-400">Ver reporte</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Suscripciones Activas</span>
              <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                {suscripcionesActivas} <span className="text-xs font-medium text-slate-500">planes</span>
              </span>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Vencidas: <strong className="text-rose-600">{suscripcionesVencidas}</strong></span>
              <span>Canceladas: <strong className="text-slate-700">{suscripcionesCanceladas}</strong></span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Renovaciones Próximas</span>
              <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                {renovacionesProximas} <span className="text-xs font-medium text-slate-500">en 7 días</span>
              </span>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-amber-700">
              <span>Pagos pendientes: <strong>{pagosPendientesRechazados}</strong></span>
              <span className="hover:underline cursor-pointer" onClick={() => showToast('Enviando recordatorios automáticos de renovación', 'info')}>Enviar avisos</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Conversión Gratuito a Premium</span>
              <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
                {conversionRate}% <span className="text-xs font-medium text-emerald-600">({jugadoresPremium} de {totalJugadores})</span>
              </span>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Gratuitos: {jugadoresGratuitos}</span>
              <span className="text-[#5E8210] font-bold">Meta: 45%</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: MOVIMIENTO ECONÓMICO GENERADO (Para Sedes e Instructores) */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#273758] text-white flex items-center justify-center font-bold">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#1E2B45]">
                2. Movimiento Económico Generado para Sedes e Instructores (Separado de Ingresos Propios)
              </h2>
              <p className="text-xs text-slate-500">
                Volumen comercial transaccionado por la comunidad a través de reservas de canchas y clases magistrales.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Volumen Económico Externo Verificado</span>
            <span className="text-2xl font-extrabold text-[#273758] tabular-nums block">
              B/. {volumenEconomicoExternoVerificado.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            <p className="text-[11px] text-slate-500">
              Pagos aprobados mediante Yappy, Tarjetas y Apple Pay por reservas y clases.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Reservas y Clases Confirmadas</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums">{reservasConfirmadas}</span>
              <span className="text-xs text-slate-500">reservas</span>
              <span className="text-slate-300">·</span>
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums">{clasesConfirmadas}</span>
              <span className="text-xs text-slate-500">clases</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Total solicitudes: {reservasCanchasTotal} reservas y {clasesSolicitadas} clases programadas.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Red de Afiliación Nacional</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums">{instalacionesAfiliadas}</span>
              <span className="text-xs text-slate-500">sedes</span>
              <span className="text-slate-300">·</span>
              <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums">{canchasActivas}</span>
              <span className="text-xs text-slate-500">canchas</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Instructores activos: {instructoresAprobados} ({instructoresPendientes} pendientes de validación).
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 3: TOP INSTALACIONES E INSTRUCTORES ACTIVOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        {/* Top Instalaciones */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-[#1E2B45]">Instalaciones con Mayor Actividad</h3>
            <span className="text-xs text-slate-400 font-medium">Top Red Panamá</span>
          </div>
          <div className="space-y-3">
            {state.sedes.map((sede, idx) => (
              <div key={sede.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#273758] text-white flex items-center justify-center font-extrabold text-xs">
                    #{idx + 1}
                  </span>
                  <div>
                    <span className="text-xs font-bold text-[#1E2B45] block">{sede.nombre}</span>
                    <span className="text-[10px] text-slate-500">{sede.distrito}, {sede.provincia} · Rating {sede.rating} ⭐</span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#5E8210] bg-[#ACD638]/20 px-2.5 py-1 rounded-lg tabular-nums">
                  {idx === 0 ? '94%' : idx === 1 ? '82%' : '76%'} Ocupación
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Instructores */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-[#1E2B45]">Instructores con Mayor Actividad</h3>
            <span className="text-xs text-slate-400 font-medium">Head Coaches</span>
          </div>
          <div className="space-y-3">
            {state.instructores.slice(0, 3).map((inst, idx) => (
              <div key={inst.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#ACD638] text-[#121C30] flex items-center justify-center font-extrabold text-xs">
                    #{idx + 1}
                  </span>
                  <div>
                    <span className="text-xs font-bold text-[#1E2B45] block">{inst.nombre}</span>
                    <span className="text-[10px] text-slate-500">{inst.titulo} · B/. {inst.precioBase}/h</span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#273758] bg-slate-100 px-2.5 py-1 rounded-lg tabular-nums">
                  {idx === 0 ? '28 clases/mes' : idx === 1 ? '22 clases/mes' : '18 clases/mes'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
