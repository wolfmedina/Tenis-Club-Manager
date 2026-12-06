import React, { useState } from 'react';
import {
  CreditCard,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ArrowRight,
  Shield,
  Layers,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { WooPedidoItem } from '../../../types/tennis';

export const AdminWooCommerceEmulationView: React.FC = () => {
  const { showToast } = useApp();

  const [pedidos, setPedidos] = useState<WooPedidoItem[]>([
    {
      id: 'woo_101',
      numeroPedido: 'WC-98421',
      usuarioId: 'u_carlos',
      usuarioNombre: 'Julio Solórzano',
      planId: 'plan_jugador_prem',
      planNombre: 'Jugador Premium',
      importe: 4.99,
      fecha: '2026-12-01 14:22',
      estadoPago: 'Aprobado',
      transaccionRef: 'TX-PAN-8890',
      tipoOperacion: 'Renovación',
      proximaRenovacion: '2027-01-01',
    },
    {
      id: 'woo_102',
      numeroPedido: 'WC-98502',
      usuarioId: 'u_andres',
      usuarioNombre: 'Andrés Torres',
      planId: 'plan_instructor_combo',
      planNombre: 'Instructor con Premium y complemento',
      importe: 7.98,
      fecha: '2026-12-04 09:15',
      estadoPago: 'Aprobado',
      transaccionRef: 'TX-PAN-9021',
      tipoOperacion: 'Contratación',
      proximaRenovacion: '2027-01-04',
    },
    {
      id: 'woo_103',
      numeroPedido: 'WC-98611',
      usuarioId: 'u_javier',
      usuarioNombre: 'Javier Salazar',
      planId: 'plan_jugador_prem',
      planNombre: 'Jugador Premium',
      importe: 4.99,
      fecha: '2026-12-05 11:04',
      estadoPago: 'Rechazado',
      transaccionRef: 'TX-ERR-440',
      tipoOperacion: 'Renovación',
      proximaRenovacion: 'Pendiente',
    },
  ]);

  const handleSimulateWebhook = (tipoEvento: string) => {
    const nuevoPedido: WooPedidoItem = {
      id: `woo_${Date.now()}`,
      numeroPedido: `WC-${Math.floor(10000 + Math.random() * 90000)}`,
      usuarioId: 'u_carlos',
      usuarioNombre: 'Julio Solórzano',
      planId: 'plan_jugador_prem',
      planNombre: 'Jugador Premium',
      importe: 4.99,
      fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
      estadoPago: tipoEvento === 'reembolsado' ? 'Reembolsado' : tipoEvento === 'rechazado' ? 'Rechazado' : 'Aprobado',
      transaccionRef: `TX-PAN-${Math.floor(1000 + Math.random() * 9000)}`,
      tipoOperacion: tipoEvento === 'renovacion' ? 'Renovación' : 'Contratación',
      proximaRenovacion: '2027-02-01',
    };

    setPedidos([nuevoPedido, ...pedidos]);
    showToast(`Webhook simulado recibido de WooCommerce: ${tipoEvento.toUpperCase()}`, 'success');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider">
              Emulación WooCommerce
            </span>
            <span className="text-xs text-slate-400 font-medium">Pedidos, Pagos & Webhooks de Suscripción</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1">
            Pedidos y Pagos de Suscripciones
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Simula la recepción de transacciones y webhooks desde WooCommerce para activar o renovar suscripciones en tiempo real.
          </p>
        </div>
      </div>

      {/* Demo Action Toolbar */}
      <div className="bg-gradient-to-r from-[#182642] to-[#273758] rounded-3xl p-6 text-white shadow-lg space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#ACD638]" />
          <h2 className="text-sm font-extrabold tracking-wide uppercase">Herramientas DEMO de Emulación WooCommerce</h2>
        </div>
        <p className="text-xs text-slate-300">
          Haz clic en cualquier evento para simular la pasarela de pagos y comprobar la actualización automática de estados y métricas.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <button
            type="button"
            onClick={() => handleSimulateWebhook('pagado')}
            className="p-3 rounded-2xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#121C30] text-xs font-extrabold shadow-sm transition cursor-pointer flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Pedido Pagado</span>
          </button>
          <button
            type="button"
            onClick={() => handleSimulateWebhook('renovacion')}
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold border border-white/20 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4 text-[#ACD638]" />
            <span>Renovación Exitosa</span>
          </button>
          <button
            type="button"
            onClick={() => handleSimulateWebhook('rechazado')}
            className="p-3 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-extrabold border border-rose-500/30 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <XCircle className="w-4 h-4 text-rose-400" />
            <span>Pago Rechazado</span>
          </button>
          <button
            type="button"
            onClick={() => handleSimulateWebhook('reembolsado')}
            className="p-3 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-extrabold border border-amber-500/30 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Reembolso / Cancelación</span>
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#1E2B45]">Últimos Pedidos Recibidos (Emulación)</h3>
          <span className="text-xs text-slate-400 font-medium">{pedidos.length} transacciones registradas</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10.5px]">
                <th className="py-3 px-4">Pedido WC</th>
                <th className="py-3 px-4">Usuario</th>
                <th className="py-3 px-4">Plan</th>
                <th className="py-3 px-4">Operación</th>
                <th className="py-3 px-4">Importe</th>
                <th className="py-3 px-4">Fecha / Ref</th>
                <th className="py-3 px-4 text-right">Estado Pago</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {pedidos.map((ped) => (
                <tr key={ped.id} className="hover:bg-slate-50/50 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#273758]">{ped.numeroPedido}</td>
                  <td className="py-3.5 px-4 font-bold text-[#1E2B45]">{ped.usuarioNombre}</td>
                  <td className="py-3.5 px-4 text-slate-700">{ped.planNombre}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {ped.tipoOperacion}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-extrabold text-[#1E2B45] tabular-nums">B/. {ped.importe.toFixed(2)}</td>
                  <td className="py-3.5 px-4">
                    <span className="block text-slate-600 font-mono text-[11px]">{ped.fecha}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{ped.transaccionRef}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        ped.estadoPago === 'Aprobado'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ped.estadoPago === 'Reembolsado'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {ped.estadoPago}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
