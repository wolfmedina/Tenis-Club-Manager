import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  RefreshCw,
  XCircle,
  Clock,
  Shield,
  CreditCard,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { SuscriptorItem, SuscripcionEstado } from '../../../types/tennis';

export const AdminSubscribersView: React.FC = () => {
  const { state, showToast } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState<string>('ALL');
  const [selectedSub, setSelectedSub] = useState<SuscriptorItem | null>(null);

  // Initial mock subscribers data derived from demo users
  const [suscriptores, setSuscriptores] = useState<SuscriptorItem[]>([
    {
      id: 'sub_1',
      usuarioId: 'u_carlos',
      nombre: 'Julio Solórzano',
      email: 'julio.solorzano@tenisclub.pa',
      planId: 'plan_jugador_prem',
      planNombre: 'Jugador Premium',
      fechaContratacion: '2026-11-01',
      importe: 4.99,
      ultimoPago: '2026-12-01',
      proximaRenovacion: '2027-01-01',
      fechaVencimiento: '2027-01-01',
      estado: 'Activo',
      referenciaPedido: 'WC-98421',
      historialPagos: [
        { fecha: '2026-12-01', importe: 4.99, referencia: 'TX-PAN-8890', estado: 'Aprobado' },
        { fecha: '2026-11-01', importe: 4.99, referencia: 'TX-PAN-7721', estado: 'Aprobado' },
      ],
    },
    {
      id: 'sub_2',
      usuarioId: 'u_andres',
      nombre: 'Andrés Torres',
      email: 'andres.torres@tenisclub.pa',
      planId: 'plan_instructor_combo',
      planNombre: 'Instructor con Premium y complemento',
      fechaContratacion: '2026-10-15',
      importe: 7.98,
      ultimoPago: '2026-11-15',
      proximaRenovacion: '2026-12-15',
      fechaVencimiento: '2026-12-15',
      estado: 'Activo',
      referenciaPedido: 'WC-91024',
      historialPagos: [
        { fecha: '2026-11-15', importe: 7.98, referencia: 'TX-PAN-5542', estado: 'Aprobado' },
      ],
    },
    {
      id: 'sub_3',
      usuarioId: 'u_maria',
      nombre: 'María García',
      email: 'maria.garcia@tenisclub.pa',
      planId: 'plan_jugador_free',
      planNombre: 'Jugador gratuito',
      fechaContratacion: '2026-09-10',
      importe: 0.00,
      ultimoPago: 'N/A',
      proximaRenovacion: 'N/A',
      fechaVencimiento: 'N/A',
      estado: 'Gratuito',
      referenciaPedido: 'WC-FREE-01',
      historialPagos: [],
    },
    {
      id: 'sub_4',
      usuarioId: 'u_javier',
      nombre: 'Javier Salazar',
      email: 'javier.salazar@tenisclub.pa',
      planId: 'plan_jugador_prem',
      planNombre: 'Jugador Premium',
      fechaContratacion: '2026-10-01',
      importe: 4.99,
      ultimoPago: '2026-11-01',
      proximaRenovacion: '2026-12-01',
      fechaVencimiento: '2026-12-01',
      estado: 'Pago rechazado',
      referenciaPedido: 'WC-88312',
      historialPagos: [
        { fecha: '2026-11-01', importe: 4.99, referencia: 'TX-ERR-991', estado: 'Rechazado' },
      ],
    },
  ]);

  const handleSimulateAction = (subId: string, action: 'pagar' | 'renovar' | 'rechazar' | 'vencer' | 'cancelar' | 'reactivar') => {
    setSuscriptores(
      suscriptores.map((sub) => {
        if (sub.id !== subId) return sub;
        let nuevoEstado: SuscripcionEstado = sub.estado;
        if (action === 'pagar' || action === 'renovar' || action === 'reactivar') nuevoEstado = 'Activo';
        if (action === 'rechazar') nuevoEstado = 'Pago rechazado';
        if (action === 'vencer') nuevoEstado = 'Vencido';
        if (action === 'cancelar') nuevoEstado = 'Cancelación programada';

        const updated = { ...sub, estado: nuevoEstado };
        if (selectedSub?.id === subId) {
          setSelectedSub(updated);
        }
        return updated;
      })
    );
    showToast(`Simulación completada: ${action.toUpperCase()} para el suscriptor.`, 'success');
  };

  const filteredSubs = suscriptores.filter((sub) => {
    const matchesSearch = sub.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || sub.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterEstado === 'ALL' || sub.estado === filterEstado;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider">
              Gestión Comercial
            </span>
            <span className="text-xs text-slate-400 font-medium">Bandeja de Suscriptores & Estados</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1">
            Administración de Suscriptores
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Consulta individual, historiales de pago y emulación de estados para demostración comercial.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs">
          <Filter className="w-4 h-4 text-slate-400 ml-1" />
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="text-xs font-bold bg-transparent text-[#1E2B45] outline-none pr-2"
          >
            <option value="ALL">Todos los Estados ({suscriptores.length})</option>
            <option value="Activo">Activo</option>
            <option value="Gratuito">Gratuito</option>
            <option value="Pago rechazado">Pago rechazado</option>
            <option value="Vencido">Vencido</option>
            <option value="Cancelación programada">Cancelación programada</option>
          </select>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar por nombre de suscriptor o correo electrónico..."
          className="w-full bg-transparent text-xs font-semibold text-[#1E2B45] outline-none"
        />
      </div>

      {/* Subscribers Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10.5px]">
                <th className="py-3 px-4">Usuario / Email</th>
                <th className="py-3 px-4">Plan Contratado</th>
                <th className="py-3 px-4">Importe</th>
                <th className="py-3 px-4">Próxima Renovación</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones DEMO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredSubs.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50/50 transition">
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-[#1E2B45] block">{sub.nombre}</span>
                    <span className="text-[10px] text-slate-400">{sub.email}</span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700">{sub.planNombre}</td>
                  <td className="py-3.5 px-4 font-extrabold text-[#273758] tabular-nums">
                    {sub.importe === 0 ? 'Gratis' : `B/. ${sub.importe.toFixed(2)}`}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px]">{sub.proximaRenovacion}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        sub.estado === 'Activo'
                          ? 'bg-emerald-100 text-emerald-800'
                          : sub.estado === 'Gratuito'
                            ? 'bg-slate-100 text-slate-700'
                            : sub.estado === 'Pago rechazado'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {sub.estado}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedSub(sub)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#273758] font-bold text-[11px] transition cursor-pointer"
                      >
                        Historial
                      </button>
                      {sub.estado !== 'Activo' ? (
                        <button
                          type="button"
                          onClick={() => handleSimulateAction(sub.id, 'pagar')}
                          className="px-2.5 py-1 rounded-lg bg-[#ACD638] hover:bg-[#9ec82f] text-[#121C30] font-extrabold text-[11px] transition cursor-pointer"
                        >
                          Simular Pago
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSimulateAction(sub.id, 'rechazar')}
                          className="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[11px] transition cursor-pointer"
                        >
                          Simular Rechazo
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subscriber Detail Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">{selectedSub.nombre}</h3>
                <p className="text-xs text-slate-500">{selectedSub.email} · Ref: {selectedSub.referenciaPedido}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSub(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-2xl">
                <div>
                  <span className="text-slate-400 font-bold block text-[10px]">Plan Actual</span>
                  <span className="font-extrabold text-[#1E2B45]">{selectedSub.planNombre}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block text-[10px]">Estado</span>
                  <span className="font-extrabold text-[#5E8210]">{selectedSub.estado}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block text-[10px]">Contratación</span>
                  <span className="font-semibold text-slate-700">{selectedSub.fechaContratacion}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block text-[10px]">Próxima Renovación</span>
                  <span className="font-semibold text-slate-700">{selectedSub.proximaRenovacion}</span>
                </div>
              </div>

              {/* Simulation toolbar */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Herramientas DEMO de Simulación</span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSimulateAction(selectedSub.id, 'renovar')}
                    className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-center transition cursor-pointer"
                  >
                    Simular Renovación
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulateAction(selectedSub.id, 'vencer')}
                    className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-center transition cursor-pointer"
                  >
                    Simular Vencimiento
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulateAction(selectedSub.id, 'cancelar')}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-center transition cursor-pointer"
                  >
                    Programar Cancelación
                  </button>
                </div>
              </div>

              {/* Payment History */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Historial de Transacciones</span>
                <div className="space-y-2">
                  {selectedSub.historialPagos.map((p, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50">
                      <div>
                        <span className="font-bold text-[#1E2B45] block">{p.referencia} · B/. {p.importe.toFixed(2)}</span>
                        <span className="text-[10px] text-slate-400">Fecha: {p.fecha}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${p.estado === 'Aprobado' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {p.estado}
                      </span>
                    </div>
                  ))}
                  {selectedSub.historialPagos.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-3">Sin pagos registrados (Plan Gratuito).</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
