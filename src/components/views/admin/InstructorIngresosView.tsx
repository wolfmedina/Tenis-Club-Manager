import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  Download,
  Plus,
  Trash2,
  Filter,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  BarChart3,
  Building2,
  FileText,
  Calendar,
  X,
  CreditCard,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useInstructorState,
  GastoProfesional,
} from '../../../services/instructorState';

interface InstructorIngresosViewProps {
  instructorId: string;
}

export const InstructorIngresosView: React.FC<InstructorIngresosViewProps> = ({ instructorId }) => {
  const { state, showToast } = useApp();
  const {
    comprobantes,
    gastos,
    addGasto,
    deleteGasto,
    financialTotals,
    exportMovementsCSV,
  } = useInstructorState(instructorId);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSede, setFilterSede] = useState('Todas');
  const [filterEstado, setFilterEstado] = useState('Todos');
  const [filterMetodo, setFilterMetodo] = useState('Todos');

  // Modals
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [expenseFecha, setExpenseFecha] = useState('2026-12-05');
  const [expenseConcepto, setExpenseConcepto] = useState('');
  const [expenseCategoria, setExpenseCategoria] = useState<GastoProfesional['categoria']>('Pelotas');
  const [expenseMonto, setExpenseMonto] = useState(45.0);
  const [expenseRef, setExpenseRef] = useState('');
  const [expenseNotas, setExpenseNotas] = useState('');

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseConcepto.trim() || expenseMonto <= 0) {
      showToast('Por favor completa el concepto y un monto válido', 'error');
      return;
    }

    addGasto({
      fecha: expenseFecha,
      concepto: expenseConcepto.trim(),
      categoria: expenseCategoria,
      monto: Number(expenseMonto),
      comprobanteRef: expenseRef.trim() || `FAC-${Date.now().toString().slice(-4)}`,
      notas: expenseNotas.trim(),
    });

    setShowAddExpenseModal(false);
    setExpenseConcepto('');
    setExpenseMonto(45.0);
    setExpenseNotas('');
    showToast('Gasto profesional registrado exitosamente', 'success');
  };

  // Filtered movements from comprobantes
  const filteredMovements = useMemo(() => {
    return comprobantes.filter((c) => {
      const matchesSearch =
        c.alumnoNombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.servicioNombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.referenciaBancaria.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSede = filterSede === 'Todas' || c.sedeNombre.includes(filterSede);
      const matchesEstado = filterEstado === 'Todos' || c.estado === filterEstado;
      const matchesMetodo = filterMetodo === 'Todos' || c.metodoPago === filterMetodo;
      return matchesSearch && matchesSede && matchesEstado && matchesMetodo;
    });
  }, [comprobantes, searchQuery, filterSede, filterEstado, filterMetodo]);

  // Expenses breakdown by category
  const expensesByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    gastos.forEach((g) => {
      map[g.categoria] = (map[g.categoria] || 0) + g.monto;
    });
    return Object.entries(map).map(([cat, total]) => ({
      categoria: cat,
      total,
      percentage: financialTotals.totalGastos > 0 ? (total / financialTotals.totalGastos) * 100 : 0,
    }));
  }, [gastos, financialTotals.totalGastos]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider">
              PANEL FINANCIERO PROFESIONAL
            </span>
            <span className="text-xs text-slate-400 font-medium">Contabilidad Operativa Directa</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5">
            Mis Ingresos, Gastos y Resultado Neto
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Liquidación de cobros recibidos mediante Yappy y transferencias bancarias directas, control de costos operativos y balance neto.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto">
          <button
            type="button"
            onClick={exportMovementsCSV}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Exportar CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddExpenseModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Gasto</span>
          </button>
        </div>
      </div>

      {/* 8 Primary Financial Indicator Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Ingresos Verificados */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              1. Ingresos Verificados
            </span>
            <span className="text-2xl font-extrabold text-emerald-700 mt-1 block tabular-nums">
              B/. {financialTotals.totalVerified.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Cobros acreditados</span>
            <span className="text-emerald-700 font-bold flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> +18.4%
            </span>
          </div>
        </div>

        {/* 2. Ingresos Reportados */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              2. Ingresos Reportados (Bruto)
            </span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              B/. {financialTotals.totalReported.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total proyectado</span>
            <span className="text-[#273758] font-bold">Mes actual</span>
          </div>
        </div>

        {/* 3. Gastos Profesionales */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              3. Gastos Profesionales
            </span>
            <span className="text-2xl font-extrabold text-rose-600 mt-1 block tabular-nums">
              B/. {financialTotals.totalGastos.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>{gastos.length} comprobantes</span>
            <span className="text-rose-600 font-bold">Pelotas / Canchas</span>
          </div>
        </div>

        {/* 4. Resultado Operativo Estimado */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-[#5E8210] uppercase tracking-wider block">
              4. Resultado Neto Estimado
            </span>
            <span className="text-2xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              B/. {financialTotals.resultadoEstimado.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Verificados - Gastos</span>
            <span className="text-[#5E8210] font-bold">Neto limpio</span>
          </div>
        </div>

        {/* 5. Pagos Pendientes */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              5. Pagos Pendientes de Validar
            </span>
            <span className="text-xl font-extrabold text-amber-600 mt-1 block tabular-nums">
              B/. {financialTotals.totalPending.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            <span>Por revisar en Comprobantes</span>
          </div>
        </div>

        {/* 6. Ingreso Promedio por Clase */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              6. Ingreso Promedio / Clase
            </span>
            <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              B/. {financialTotals.ingresoPromedioClase.toFixed(2)}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            <span>Por sesión finalizada</span>
          </div>
        </div>

        {/* 7. Ingreso Promedio por Hora */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              7. Ingreso Promedio / Hora
            </span>
            <span className="text-xl font-extrabold text-[#1E2B45] mt-1 block tabular-nums">
              B/. {financialTotals.ingresoPromedioHora.toFixed(2)}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            <span>Basado en {financialTotals.totalHorasImpartidas} horas impartidas</span>
          </div>
        </div>

        {/* 8. Crecimiento Mensual */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              8. Evolución Mensual
            </span>
            <span className="text-xl font-extrabold text-emerald-700 mt-1 block tabular-nums">
              +14.2%
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            <span>Comparado con mes previo</span>
          </div>
        </div>
      </div>

      {/* Comparative Charts: Income vs Expenses & Expenses Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income vs Expenses Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-[#1E2B45]">Comparativa: Ingresos Verificados vs Gastos</h3>
              <p className="text-xs text-slate-400">Evolución de flujo de caja semestral</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ACD638]" /> Ingreso
              </span>
              <span className="flex items-center gap-1.5 text-rose-600">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Gasto
              </span>
            </div>
          </div>

          <div className="pt-4 space-y-3.5">
            {[
              { mes: 'Jul', ing: 900, gst: 220 },
              { mes: 'Ago', ing: 1050, gst: 260 },
              { mes: 'Sep', ing: 1200, gst: 310 },
              { mes: 'Oct', ing: 1290, gst: 280 },
              { mes: 'Nov', ing: 1380, gst: 340 },
              { mes: 'Dic', ing: financialTotals.totalVerified, gst: financialTotals.totalGastos },
            ].map((col) => (
              <div key={col.mes} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-600">
                  <span>{col.mes}</span>
                  <span>
                    <strong className="text-emerald-700">B/. {col.ing.toFixed(0)}</strong> ·{' '}
                    <span className="text-rose-600">B/. {col.gst.toFixed(0)}</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
                  <div
                    className="bg-[#ACD638] h-full rounded-l-full"
                    style={{ width: `${(col.ing / 1600) * 100}%` }}
                  />
                  <div
                    className="bg-rose-400 h-full rounded-r-full"
                    style={{ width: `${(col.gst / 1600) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expenses by Category List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-[#1E2B45]">Desglose de Gastos</h3>
              <p className="text-xs text-slate-400">Total: B/. {financialTotals.totalGastos.toFixed(2)}</p>
            </div>
          </div>

          <div className="space-y-3">
            {expensesByCategory.map((exp) => (
              <div key={exp.categoria} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>{exp.categoria}</span>
                  <span className="text-[#1E2B45] font-extrabold">B/. {exp.total.toFixed(2)}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-[#273758] h-full rounded-full"
                    style={{ width: `${exp.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase">Últimos Gastos Registrados</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {gastos.slice(0, 3).map((g) => (
                <div key={g.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-extrabold text-[#1E2B45] block truncate max-w-[160px]">{g.concepto}</span>
                    <span className="text-[10px] text-slate-400">{g.fecha} · {g.categoria}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-rose-600">B/. {g.monto.toFixed(2)}</span>
                    <button
                      type="button"
                      onClick={() => deleteGasto(g.id)}
                      className="text-slate-300 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Movements Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-[#1E2B45]">Tabla Detallada de Movimientos e Ingresos</h3>
            <p className="text-xs text-slate-400">Transacciones de cobro directo registradas por alumnos</p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar alumno o ref..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>

            <select
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value)}
              className="text-xs font-bold rounded-xl border border-slate-200 px-3 py-1.5 bg-slate-50"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Aprobado">Aprobado</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Corrección solicitada">Corrección</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 font-extrabold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Fecha</th>
                <th className="py-3 px-3">Alumno</th>
                <th className="py-3 px-3">Servicio</th>
                <th className="py-3 px-3">Sede</th>
                <th className="py-3 px-3">Método / Ref</th>
                <th className="py-3 px-3 text-right">Importe</th>
                <th className="py-3 px-3 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMovements.map((mov) => (
                <tr key={mov.id} className="hover:bg-slate-50/60 transition">
                  <td className="py-3.5 px-3 font-semibold text-slate-500">{mov.fechaPago}</td>
                  <td className="py-3.5 px-3">
                    <span className="font-extrabold text-[#1E2B45] block">{mov.alumnoNombre}</span>
                    <span className="text-[10px] text-slate-400">{mov.codigoReserva}</span>
                  </td>
                  <td className="py-3.5 px-3 font-medium text-slate-700">{mov.servicioNombre}</td>
                  <td className="py-3.5 px-3 text-slate-500 truncate max-w-[140px]">{mov.sedeNombre}</td>
                  <td className="py-3.5 px-3">
                    <span className="font-bold text-slate-700 block">{mov.metodoPago}</span>
                    <span className="text-[10px] text-slate-400">{mov.referenciaBancaria}</span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-extrabold text-[#1E2B45] tabular-nums">
                    B/. {mov.importeReportado.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        mov.estado === 'Aprobado'
                          ? 'bg-emerald-100 text-emerald-800'
                          : mov.estado === 'Corrección solicitada'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {mov.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Expense */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">Registrar Gasto Profesional</h3>
                <p className="text-xs text-slate-400">Deducible del balance operativo estimado</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddExpenseModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Concepto del Gasto *</label>
                <input
                  type="text"
                  value={expenseConcepto}
                  onChange={(e) => setExpenseConcepto(e.target.value)}
                  placeholder="Ej. Tubos de pelotas Wilson US Open, Alquiler Cancha 2..."
                  required
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Categoría</label>
                  <select
                    value={expenseCategoria}
                    onChange={(e) => setExpenseCategoria(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-medium"
                  >
                    <option value="Pelotas">Pelotas</option>
                    <option value="Alquiler de cancha">Alquiler de cancha</option>
                    <option value="Transporte">Transporte / Combustible</option>
                    <option value="Materiales de enseñanza">Materiales de enseñanza</option>
                    <option value="Equipamiento">Equipamiento</option>
                    <option value="Formación profesional">Formación profesional</option>
                    <option value="Otros gastos">Otros gastos</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Importe (B/.) *</label>
                  <input
                    type="number"
                    step="0.5"
                    value={expenseMonto}
                    onChange={(e) => setExpenseMonto(Number(e.target.value))}
                    required
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Fecha</label>
                  <input
                    type="date"
                    value={expenseFecha}
                    onChange={(e) => setExpenseFecha(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Ref. Comprobante / Factura</label>
                  <input
                    type="text"
                    value={expenseRef}
                    onChange={(e) => setExpenseRef(e.target.value)}
                    placeholder="FAC-9921"
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Notas Adicionales</label>
                <input
                  type="text"
                  value={expenseNotas}
                  onChange={(e) => setExpenseNotas(e.target.value)}
                  placeholder="Detalles sobre el proveedor o uso..."
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddExpenseModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition cursor-pointer shadow-xs"
                >
                  Guardar Gasto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
