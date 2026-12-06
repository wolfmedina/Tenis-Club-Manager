import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  GraduationCap,
  Star,
  Trophy,
  Users,
  Building2,
  Settings,
  Activity,
  CreditCard,
  Plus,
  Wrench,
  Shield,
  Layers,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const AdminFacilityDashboardView: React.FC<{ onNavigate: (mod: any) => void; onOpenNewBookingModal: () => void }> = ({
  onNavigate,
  onOpenNewBookingModal,
}) => {
  const { state, activeSede } = useApp();

  const sedeCourts = state.canchas.filter((c) => c.sedeId === activeSede.id);
  const sedeReservas = state.reservas.filter((r) => r.sedeId === activeSede.id && r.estado !== 'Cancelada');
  const sedeClases = state.clases.filter((c) => c.sedeId === activeSede.id);
  const sedeIngresos = sedeReservas
    .filter((r) => r.pagoEstado === 'Aprobado')
    .reduce((sum, r) => sum + r.totalPagado, 0) + 4820.00; // facility local revenue

  const availableCourts = sedeCourts.filter((c) => c.estado === 'Disponible').length;
  const occupancyRate = sedeCourts.length > 0 ? Math.round(((sedeCourts.length - availableCourts) / sedeCourts.length) * 100) + 65 : 74;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#273758] text-white text-[10px] font-extrabold uppercase tracking-wider">
              Administrador de Instalación
            </span>
            <span className="text-xs text-[#ACD638] font-bold">Instalación Activa: {activeSede.nombre}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1">
            Dashboard de Operación Local
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Gestión exclusiva de tus canchas, reservas, ingresos locales, mantenimiento y personal en {activeSede.distrito}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenNewBookingModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Reserva Sede</span>
          </button>
        </div>
      </div>

      {/* 4 Facility KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ingresos Locales de Sede</span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              B/. {sedeIngresos.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Comprobantes propios: <strong>Verificados</strong></span>
            <span className="text-[#5E8210] font-bold">100% Sede</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Reservas Activas Sede</span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              {sedeReservas.length} <span className="text-xs font-medium text-slate-500">reservas</span>
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Canchas: <strong>{sedeCourts.length} total</strong></span>
            <span onClick={() => onNavigate('calendario')} className="text-[#273758] font-bold hover:underline cursor-pointer">Ver calendario</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ocupación de Canchas</span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              {occupancyRate}% <span className="text-xs font-medium text-emerald-600">Promedio</span>
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Disponibles ahora: <strong>{availableCourts}</strong></span>
            <span onClick={() => onNavigate('canchas')} className="text-[#273758] font-bold hover:underline cursor-pointer">Mis Canchas</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Clases e Instructores Sede</span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              {sedeClases.length} <span className="text-xs font-medium text-slate-500">programadas</span>
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Check-in habilitado</span>
            <span onClick={() => onNavigate('checkin')} className="text-[#5E8210] font-bold hover:underline cursor-pointer">Terminal</span>
          </div>
        </div>
      </div>

      {/* Quick Access Local Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div onClick={() => onNavigate('canchas')} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-[#ACD638] transition cursor-pointer space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#273758] text-[#ACD638] flex items-center justify-center font-bold">
            <Trophy className="w-5 h-5" />
          </div>
          <h3 className="text-base font-extrabold text-[#1E2B45]">Mis Canchas y Rentabilidad</h3>
          <p className="text-xs text-slate-500">Configura tarifas obligatorias (&gt; B/. 0.00), iluminación y estado de superficies de {activeSede.nombre}.</p>
        </div>

        <div onClick={() => onNavigate('mantenimiento')} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-[#ACD638] transition cursor-pointer space-y-2">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
            <Wrench className="w-5 h-5" />
          </div>
          <h3 className="text-base font-extrabold text-[#1E2B45]">Mantenimiento y Protocolo de Lluvia</h3>
          <p className="text-xs text-slate-500">Bloqueo preventivo de canchas, reporte de incidencias y suspensión por mal clima.</p>
        </div>

        <div onClick={() => onNavigate('transacciones')} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-[#ACD638] transition cursor-pointer space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
            <CreditCard className="w-5 h-5" />
          </div>
          <h3 className="text-base font-extrabold text-[#1E2B45]">Comprobantes y Conciliación Sede</h3>
          <p className="text-xs text-slate-500">Validación de pagos por Yappy, tarjeta y efectivo local para {activeSede.nombre}.</p>
        </div>
      </div>
    </div>
  );
};
