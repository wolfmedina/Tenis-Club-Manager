import React, { useState } from 'react';
import {
  GraduationCap,
  Calendar,
  Users,
  DollarSign,
  CheckCircle2,
  Clock,
  Shield,
  Star,
  Plus,
  Award,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const AdminInstructorDashboardView: React.FC = () => {
  const { state, currentUser, showToast } = useApp();

  const myInstructor = state.instructores.find((i) => i.nombre.toLowerCase().includes(currentUser.nombre.toLowerCase().split(' ')[0])) || state.instructores[0];
  const myClasses = state.clases.filter((c) => c.instructorId === myInstructor.id);
  const myTotalEarnings = myClasses.length * 45.00 + 360.00; // professional earnings

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider">
              Instructor Pro Head Coach
            </span>
            <span className="text-xs text-slate-500 font-medium">Perfil Profesional Unificado (Jugador + Instructor)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1">
            Dashboard de {currentUser.nombre}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Gestión exclusiva de tus clases programadas, alumnos asignados, ingresos profesionales y disponibilidad horaria.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => showToast('Nueva clase programada exitosamente', 'success')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Programar Clase</span>
          </button>
        </div>
      </div>

      {/* Instructor 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ingresos Profesionales</span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              B/. {myTotalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Tarifa base: <strong>B/. {myInstructor.precioBase}/h</strong></span>
            <span className="text-[#5E8210] font-bold">Ver pagos</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Clases Activas</span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              {myClasses.length || 4} <span className="text-xs font-medium text-slate-500">clases</span>
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Cupos llenos</span>
            <span className="text-[#273758] font-bold">Mi Agenda</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Alumnos Asignados</span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              16 <span className="text-xs font-medium text-slate-500">estudiantes</span>
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Asistencia promedio: <strong>98%</strong></span>
            <span className="text-[#5E8210] font-bold">Mis Alumnos</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Rating Profesional</span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              {myInstructor.rating} ⭐ <span className="text-xs font-medium text-slate-500">({myInstructor.resenasCount} reseñas)</span>
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Certificado Pro</span>
            <span className="text-[#273758] font-bold">Verificado</span>
          </div>
        </div>
      </div>

      {/* Instructor My Schedule & Students */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-[#1E2B45]">Mi Agenda de Clases</h3>
            <span className="text-xs text-slate-400 font-medium">Próximas sesiones</span>
          </div>
          <div className="space-y-3">
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#1E2B45] block">Clase Intermedio (Adultos)</span>
                <span className="text-[11px] text-slate-500">Hoy, 6:00 p. m. · Cancha 1 · 4/4 alumnos</span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                Confirmada
              </span>
            </div>
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#1E2B45] block">Entrenamiento Junior (Sub-16)</span>
                <span className="text-[11px] text-slate-500">Mañana, 4:00 p. m. · Cancha 3 · 3/4 alumnos</span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                Confirmada
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-[#1E2B45]">Mis Alumnos Autorizados</h3>
            <span className="text-xs text-slate-400 font-medium">Progreso y asistencia</span>
          </div>
          <div className="space-y-3">
            {state.usuarios.filter((u) => u.rol === 'jugador').slice(0, 3).map((alumno) => (
              <div key={alumno.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#ACD638] text-[#121C30] font-bold text-xs flex items-center justify-center">
                    {alumno.nombre.charAt(0)}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#1E2B45] block">{alumno.nombre}</span>
                    <span className="text-[10px] text-slate-400">{alumno.categoria} · Nivel: {alumno.nivel}</span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#5E8210] bg-emerald-50 px-2.5 py-1 rounded-lg">
                  {alumno.asistenciaScore}% Asistencia
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
