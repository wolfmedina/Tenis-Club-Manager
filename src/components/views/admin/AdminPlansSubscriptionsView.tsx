import React, { useState } from 'react';
import {
  CreditCard,
  Shield,
  Plus,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Tag,
  DollarSign,
  Layers,
  Settings,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { PlanSuscripcion } from '../../../types/tennis';

export const AdminPlansSubscriptionsView: React.FC = () => {
  const { showToast } = useApp();

  // Initial Launch Pricing Plans as specified by user prompt
  const [planes, setPlanes] = useState<PlanSuscripcion[]>([
    {
      id: 'plan_jugador_free',
      nombre: 'Jugador gratuito',
      descripcion: 'Acceso básico al perfil deportivo, partidos abiertos y red social del club.',
      precio: 0.00,
      periodicidad: 'Mensual',
      beneficios: ['Perfil deportivo personal', 'Reservas públicas', 'Comunidad y ranking básico'],
      estado: 'Activo',
      wooProductId: 'WC-PLN-001',
      checkoutUrl: 'https://manager.tenisclub.net/checkout/jugador-gratis',
      vigenciaDesde: '2026-01-01',
    },
    {
      id: 'plan_jugador_prem',
      nombre: 'Jugador Premium',
      descripcion: 'Acceso ilimitado a estadísticas avanzadas, prioridad en reservas y torneos oficiales.',
      precio: 4.99,
      periodicidad: 'Mensual',
      beneficios: ['Prioridad de reserva (48h antes)', 'Estadísticas y gráficos avanzados', 'Inscripción a torneos sin comisión'],
      estado: 'Activo',
      wooProductId: 'WC-PLN-002',
      checkoutUrl: 'https://manager.tenisclub.net/checkout/jugador-premium',
      vigenciaDesde: '2026-01-01',
    },
    {
      id: 'plan_instructor_pro',
      nombre: 'Complemento profesional de instructor',
      descripcion: 'Herramientas de gestión de alumnos, agenda de clases y validación cruzada.',
      precio: 2.99,
      periodicidad: 'Mensual',
      beneficios: ['Agenda de clases ilimitada', 'Cobros directos con Yappy/Tarjeta', 'Evaluación digital de alumnos'],
      estado: 'Activo',
      wooProductId: 'WC-PLN-003',
      checkoutUrl: 'https://manager.tenisclub.net/checkout/instructor-complemento',
      vigenciaDesde: '2026-01-01',
    },
    {
      id: 'plan_instructor_combo',
      nombre: 'Instructor con Premium y complemento',
      descripcion: 'Paquete unificado para entrenadores que también juegan (B/. 4.99 + B/. 2.99).',
      precio: 7.98,
      periodicidad: 'Mensual',
      beneficios: ['Beneficios completos de Jugador Premium', 'Todas las herramientas de Instructor Pro', 'Sin cuentas duplicadas'],
      estado: 'Activo',
      wooProductId: 'WC-PLN-004',
      checkoutUrl: 'https://manager.tenisclub.net/checkout/instructor-combo',
      vigenciaDesde: '2026-01-01',
    },
    {
      id: 'plan_sede_1',
      nombre: 'Instalación con una cancha',
      descripcion: 'SaaS completo para operar un club o cancha municipal individual.',
      precio: 29.00,
      periodicidad: 'Mensual',
      beneficios: ['Gestión de 1 cancha', 'Calendario y tarifas configurables', 'Control de acceso y check-in'],
      estado: 'Activo',
      wooProductId: 'WC-SED-001',
      checkoutUrl: 'https://manager.tenisclub.net/checkout/sede-1-cancha',
      vigenciaDesde: '2026-01-01',
    },
    {
      id: 'plan_sede_2_3',
      nombre: 'Instalación con 2 a 3 canchas',
      descripcion: 'Ideal para complejos medianos y residenciales.',
      precio: 49.00,
      periodicidad: 'Mensual',
      beneficios: ['Gestión de 2 a 3 canchas', 'Reportes financieros avanzados', 'Mantenimiento y bloqueo de superficies'],
      estado: 'Activo',
      wooProductId: 'WC-SED-002',
      checkoutUrl: 'https://manager.tenisclub.net/checkout/sede-2-3-canchas',
      vigenciaDesde: '2026-01-01',
    },
    {
      id: 'plan_sede_4_6',
      nombre: 'Instalación con 4 a 6 canchas',
      descripcion: 'Para clubes establecidos con múltiples superficies.',
      precio: 79.00,
      periodicidad: 'Mensual',
      beneficios: ['Gestión de 4 a 6 canchas', 'Múltiples administradores por sede', 'Conciliación de pasarelas de pago'],
      estado: 'Activo',
      wooProductId: 'WC-SED-003',
      checkoutUrl: 'https://manager.tenisclub.net/checkout/sede-4-6-canchas',
      vigenciaDesde: '2026-01-01',
    },
    {
      id: 'plan_sede_7_10',
      nombre: 'Instalación con 7 a 10 canchas',
      descripcion: 'Alta capacidad operativa para grandes clubes de tenis.',
      precio: 119.00,
      periodicidad: 'Mensual',
      beneficios: ['Gestión de 7 a 10 canchas', 'Soporte prioritario 24/7', 'Módulos Plus de Torneos y Ligas'],
      estado: 'Activo',
      wooProductId: 'WC-SED-004',
      checkoutUrl: 'https://manager.tenisclub.net/checkout/sede-7-10-canchas',
      vigenciaDesde: '2026-01-01',
    },
    {
      id: 'plan_sede_custom',
      nombre: 'Más de 10 canchas (Corporativo)',
      descripcion: 'Cotización personalizada para cadenas de clubes y municipios.',
      precio: 0.00, // custom
      periodicidad: 'Mensual',
      beneficios: ['Canchas ilimitadas', 'API dedicada y multi-sede', 'Gerente de cuenta asignado'],
      estado: 'Activo',
      wooProductId: 'WC-SED-CUSTOM',
      checkoutUrl: 'https://manager.tenisclub.net/contacto-corporativo',
      vigenciaDesde: '2026-01-01',
    },
  ]);

  const [editingPlan, setEditingPlan] = useState<PlanSuscripcion | null>(null);

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    setPlanes(planes.map((p) => (p.id === editingPlan.id ? editingPlan : p)));
    setEditingPlan(null);
    showToast('Plan comercial actualizado correctamente.', 'success');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider">
              Administración Comercial
            </span>
            <span className="text-xs text-slate-400 font-medium">Configuración de Planes & WooCommerce</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1">
            Planes y Suscripciones SaaS
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Tarifas de lanzamiento para jugadores, instructores y clubes en Panamá. Sincronización preparada para WooCommerce.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 max-w-md">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            <strong>Nota WooCommerce:</strong> Los cambios futuros deberán coordinarse con la configuración de productos de WooCommerce y las condiciones de renovación aplicables.
          </span>
        </div>
      </div>

      {/* Grid of Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {planes.map((plan) => (
          <div
            key={plan.id}
            className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between hover:shadow-md transition relative overflow-hidden"
          >
            {plan.precio === 7.98 && (
              <div className="absolute top-0 right-0 bg-[#ACD638] text-[#121C30] text-[10px] font-extrabold px-3 py-1 rounded-bl-xl">
                Combo Unificado
              </div>
            )}

            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{plan.wooProductId}</span>
                <h3 className="text-lg font-extrabold text-[#1E2B45] mt-0.5">{plan.nombre}</h3>
                <p className="text-xs text-slate-500 mt-1 min-h-[32px]">{plan.descripcion}</p>
              </div>

              <div className="py-3 border-y border-slate-100 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#273758] tabular-nums">
                  {plan.precio === 0 ? 'Cotización' : `B/. ${plan.precio.toFixed(2)}`}
                </span>
                {plan.precio > 0 && <span className="text-xs font-bold text-slate-400">/ {plan.periodicidad.toLowerCase()}</span>}
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Beneficios incluidos</span>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {plan.beneficios.map((ben, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5E8210] shrink-0" />
                      <span>{ben}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${plan.estado === 'Activo' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                {plan.estado}
              </span>
              <button
                type="button"
                onClick={() => setEditingPlan(plan)}
                className="text-xs font-bold text-[#273758] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Configurar</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">Editar Plan: {editingPlan.nombre}</h3>
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre del Plan</label>
                <input
                  type="text"
                  value={editingPlan.nombre}
                  onChange={(e) => setEditingPlan({ ...editingPlan, nombre: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Descripción</label>
                <textarea
                  value={editingPlan.descripcion}
                  onChange={(e) => setEditingPlan({ ...editingPlan, descripcion: e.target.value })}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Precio (USD / B/.)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingPlan.precio}
                    onChange={(e) => setEditingPlan({ ...editingPlan, precio: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Identificador WooCommerce</label>
                  <input
                    type="text"
                    value={editingPlan.wooProductId}
                    onChange={(e) => setEditingPlan({ ...editingPlan, wooProductId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">URL de Checkout</label>
                <input
                  type="text"
                  value={editingPlan.checkoutUrl}
                  onChange={(e) => setEditingPlan({ ...editingPlan, checkoutUrl: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-[#1E2B45]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold hover:bg-[#9ec82f]"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
