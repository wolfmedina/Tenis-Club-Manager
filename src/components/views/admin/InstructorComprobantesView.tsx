import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  Search,
  Eye,
  Check,
  X,
  MessageCircle,
  FileText,
  DollarSign,
  User,
  Building2,
  Calendar,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  useInstructorState,
  ComprobantePago,
} from '../../../services/instructorState';

interface InstructorComprobantesViewProps {
  instructorId: string;
}

export const InstructorComprobantesView: React.FC<InstructorComprobantesViewProps> = ({ instructorId }) => {
  const { currentUser, showToast } = useApp();
  const {
    comprobantes,
    approveReceipt,
    rejectReceipt,
    requestCorrection,
    addReceiptObservation,
  } = useInstructorState(instructorId);

  // Tabs
  const [activeTab, setActiveTab] = useState<'Pendiente' | 'Aprobado' | 'Rechazado' | 'Corrección solicitada' | 'Todos'>('Pendiente');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected receipt for detailed preview modal
  const [viewingReceipt, setViewingReceipt] = useState<ComprobantePago | null>(null);

  // Reason Modal for Reject or Request Correction
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [reasonAction, setReasonAction] = useState<'rechazar' | 'correccion'>('rechazar');
  const [reasonTargetReceipt, setReasonTargetReceipt] = useState<ComprobantePago | null>(null);
  const [reasonText, setReasonText] = useState('');

  // Internal Observation Modal
  const [showObservationModal, setShowObservationModal] = useState(false);
  const [observationText, setObservationText] = useState('');

  // Counts for badge
  const counts = useMemo(() => {
    return {
      Pendiente: comprobantes.filter((c) => c.estado === 'Pendiente').length,
      Aprobado: comprobantes.filter((c) => c.estado === 'Aprobado').length,
      Rechazado: comprobantes.filter((c) => c.estado === 'Rechazado').length,
      Correccion: comprobantes.filter((c) => c.estado === 'Corrección solicitada').length,
      Todos: comprobantes.length,
    };
  }, [comprobantes]);

  // Filtered receipts
  const filteredReceipts = useMemo(() => {
    return comprobantes.filter((c) => {
      const matchesTab = activeTab === 'Todos' || c.estado === activeTab;
      const matchesSearch =
        c.alumnoNombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.codigoReserva.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.referenciaBancaria.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.servicioNombre.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [comprobantes, activeTab, searchQuery]);

  // Actions
  const handleApprove = (receipt: ComprobantePago) => {
    if (receipt.estado === 'Aprobado') {
      showToast('Este comprobante ya ha sido aprobado anteriormente', 'info');
      return;
    }
    approveReceipt(receipt.id, currentUser.nombre);
    showToast(`Comprobante ${receipt.id} aprobado. Se han acreditado B/. ${receipt.importeReportado.toFixed(2)} a tus ingresos verificados.`, 'success');
    if (viewingReceipt?.id === receipt.id) {
      setViewingReceipt({ ...viewingReceipt, estado: 'Aprobado' });
    }
  };

  const openReasonModal = (receipt: ComprobantePago, action: 'rechazar' | 'correccion') => {
    setReasonTargetReceipt(receipt);
    setReasonAction(action);
    setReasonText('');
    setShowReasonModal(true);
  };

  const handleConfirmReason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reasonText.trim()) {
      showToast('Es obligatorio ingresar el motivo de la decisión', 'error');
      return;
    }
    if (!reasonTargetReceipt) return;

    if (reasonAction === 'rechazar') {
      rejectReceipt(reasonTargetReceipt.id, reasonText.trim(), currentUser.nombre);
      showToast(`Comprobante ${reasonTargetReceipt.id} rechazado`, 'info');
    } else {
      requestCorrection(reasonTargetReceipt.id, reasonText.trim(), currentUser.nombre);
      showToast(`Corrección solicitada al alumno para el comprobante ${reasonTargetReceipt.id}`, 'info');
    }

    setShowReasonModal(false);
    if (viewingReceipt?.id === reasonTargetReceipt.id) {
      setViewingReceipt(null);
    }
  };

  const handleSaveObservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!observationText.trim() || !viewingReceipt) return;
    addReceiptObservation(viewingReceipt.id, observationText.trim(), currentUser.nombre);
    setShowObservationModal(false);
    setObservationText('');
    showToast('Observación interna guardada en el historial', 'success');
  };

  const handleWhatsAppContact = (receipt: ComprobantePago) => {
    const cleanPhone = receipt.alumnoTelefono.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(
      `Hola ${receipt.alumnoNombre}, te saluda el Prof. ${currentUser.nombre} de Tenis Club Panamá respecto al comprobante ${receipt.referenciaBancaria} de tu clase ${receipt.servicioNombre}.`
    );
    const waUrl = `https://wa.me/${cleanPhone}?text=${message}`;
    window.open(waUrl, '_blank');
    showToast(`Abriendo chat de WhatsApp con ${receipt.alumnoNombre}`, 'info');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider">
              BANDEJA DE VALIDACIÓN DOCUMENTAL
            </span>
            <span className="text-xs text-slate-400 font-medium">Revisión de Pagos Directos de Alumnos</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1.5">
            Mis Comprobantes de Pago
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Valida los comprobantes directos recibidos vía Yappy, transferencias bancarias o depósitos. Al aprobar, se acreditan los ingresos verificados sin alterar el estado de agenda de la clase.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 bg-emerald-50 px-4 py-2.5 rounded-2xl border border-emerald-200">
          <Clock className="w-4 h-4 text-emerald-700" />
          <span className="text-xs font-extrabold text-emerald-800">
            {counts.Pendiente} comprobantes pendientes de validación
          </span>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'Pendiente', label: 'Pendientes', count: counts.Pendiente, color: 'bg-amber-100 text-amber-800' },
            { id: 'Aprobado', label: 'Aprobados', count: counts.Aprobado, color: 'bg-emerald-100 text-emerald-800' },
            { id: 'Corrección solicitada', label: 'Correcciones', count: counts.Correccion, color: 'bg-blue-100 text-blue-800' },
            { id: 'Rechazado', label: 'Rechazados', count: counts.Rechazado, color: 'bg-rose-100 text-rose-800' },
            { id: 'Todos', label: 'Todos', count: counts.Todos, color: 'bg-slate-200 text-slate-700' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#273758] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${activeTab === tab.id ? 'bg-white/20 text-white' : tab.color}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por alumno, ref o código..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none"
          />
        </div>
      </div>

      {/* Receipts Cards List */}
      <div className="space-y-3.5">
        {filteredReceipts.length > 0 ? (
          filteredReceipts.map((rec) => (
            <div
              key={rec.id}
              className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-slate-300 transition"
            >
              {/* Left Info */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#ACD638] text-[#121C30] font-extrabold text-base flex items-center justify-center shrink-0 shadow-xs">
                  {rec.alumnoNombre.charAt(0)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-[#1E2B45]">{rec.alumnoNombre}</span>
                    <span className="text-xs text-slate-400 font-medium">({rec.alumnoTelefono})</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {rec.codigoReserva}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        rec.estado === 'Aprobado'
                          ? 'bg-emerald-100 text-emerald-800'
                          : rec.estado === 'Corrección solicitada'
                            ? 'bg-amber-100 text-amber-800'
                            : rec.estado === 'Rechazado'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {rec.estado}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-medium">
                    Servicio: <strong>{rec.servicioNombre}</strong> ({rec.tipoClase}) · Fecha clase:{' '}
                    <strong>{rec.fechaClase} a las {rec.horaClase}</strong>
                  </p>

                  <div className="flex items-center gap-3 text-xs text-slate-500 pt-0.5 flex-wrap">
                    <span>Método: <strong>{rec.metodoPago}</strong></span>
                    <span>•</span>
                    <span>Ref: <strong>{rec.referenciaBancaria}</strong></span>
                    <span>•</span>
                    <span>Fecha pago: {rec.fechaPago}</span>
                  </div>

                  {rec.notaAlumno && (
                    <p className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded-xl mt-1 border border-slate-100">
                      &quot;{rec.notaAlumno}&quot;
                    </p>
                  )}

                  {rec.motivoRechazo && (
                    <p className="text-xs text-rose-700 bg-rose-50 p-2 rounded-xl mt-1 border border-rose-200">
                      <strong>Motivo:</strong> {rec.motivoRechazo}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:gap-4 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                <div className="text-left lg:text-right">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">
                    Importe Reportado
                  </span>
                  <span className="text-2xl font-extrabold text-[#1E2B45] tabular-nums block">
                    B/. {rec.importeReportado.toFixed(2)}
                  </span>
                  {rec.importeEsperado !== rec.importeReportado && (
                    <span className="text-[10px] text-amber-600 font-bold block">
                      Esperado: B/. {rec.importeEsperado.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setViewingReceipt(rec)}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-[#273758] transition cursor-pointer"
                    title="Inspeccionar voucher ampliado"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWhatsAppContact(rec)}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-emerald-50 text-emerald-600 transition cursor-pointer"
                    title="Contactar al alumno por WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>

                  {rec.estado !== 'Aprobado' && (
                    <button
                      type="button"
                      onClick={() => handleApprove(rec)}
                      className="px-3.5 py-2 rounded-xl bg-[#5E8210] hover:bg-[#4d6a0d] text-white text-xs font-extrabold transition cursor-pointer shadow-xs flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Aprobar</span>
                    </button>
                  )}

                  {rec.estado === 'Pendiente' && (
                    <>
                      <button
                        type="button"
                        onClick={() => openReasonModal(rec, 'correccion')}
                        className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition cursor-pointer"
                      >
                        Corrección
                      </button>

                      <button
                        type="button"
                        onClick={() => openReasonModal(rec, 'rechazar')}
                        className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer"
                      >
                        Rechazar
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-400 space-y-2">
            <CreditCard className="w-10 h-10 mx-auto text-slate-300" />
            <h3 className="text-sm font-extrabold text-slate-600">No hay comprobantes en esta pestaña</h3>
            <p className="text-xs">Todos los comprobantes han sido revisados o no coinciden con los filtros aplicados.</p>
          </div>
        )}
      </div>

      {/* Modal: View Receipt Detail Voucher Modal */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-[#5E8210] tracking-wider block">
                  EXPEDIENTE DE COMPROBANTE DE PAGO
                </span>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Voucher: {viewingReceipt.referenciaBancaria}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingReceipt(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Mobile Voucher Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-[#182642] text-white space-y-4 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-[#ACD638] uppercase tracking-wider">
                  {viewingReceipt.metodoPago.toUpperCase()}
                </span>
                <span className="text-xs text-slate-300">{viewingReceipt.fechaPago}</span>
              </div>

              <div className="text-center py-2 space-y-1">
                <span className="text-xs text-slate-400 block font-medium">Monto transferido</span>
                <span className="text-3xl font-extrabold text-[#ACD638] tabular-nums">
                  B/. {viewingReceipt.importeReportado.toFixed(2)}
                </span>
                <span className="text-[11px] text-slate-300 block">
                  Ref: <strong>{viewingReceipt.referenciaBancaria}</strong>
                </span>
              </div>

              <div className="pt-3 border-t border-white/10 space-y-1 text-xs text-slate-300">
                <p>• Alumno: <strong>{viewingReceipt.alumnoNombre}</strong> ({viewingReceipt.alumnoTelefono})</p>
                <p>• Servicio: <strong>{viewingReceipt.servicioNombre}</strong> ({viewingReceipt.tipoClase})</p>
                <p>• Reserva: <strong>{viewingReceipt.codigoReserva}</strong></p>
                <p>• Sede: {viewingReceipt.sedeNombre}</p>
                <p>• Archivo: <span className="underline">{viewingReceipt.archivoAdjuntoNombre}</span></p>
              </div>
            </div>

            {/* Revision History Log */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-400 uppercase">Historial de Auditoría del Pago</h4>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {viewingReceipt.historial.map((h, i) => (
                  <div key={i} className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
                    <span className="font-extrabold text-[#1E2B45]">{h.fecha}:</span> {h.accion} ({h.usuario})
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions Footer inside modal */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleWhatsAppContact(viewingReceipt)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-emerald-700 hover:bg-emerald-50 flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Contactar Alumno</span>
              </button>

              <div className="flex items-center gap-2">
                {viewingReceipt.estado !== 'Aprobado' && (
                  <button
                    type="button"
                    onClick={() => handleApprove(viewingReceipt)}
                    className="px-4 py-2 rounded-xl bg-[#5E8210] hover:bg-[#4d6a0d] text-white text-xs font-extrabold transition cursor-pointer shadow-xs"
                  >
                    Aprobar Pago
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewingReceipt(null)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Mandatory Reason for Reject or Correction */}
      {showReasonModal && reasonTargetReceipt && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  {reasonAction === 'rechazar' ? 'Rechazar Comprobante' : 'Solicitar Corrección al Alumno'}
                </h3>
                <p className="text-xs text-slate-400">
                  Alumno: {reasonTargetReceipt.alumnoNombre} · {reasonTargetReceipt.referenciaBancaria}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReasonModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmReason} className="space-y-4">
              <div>
                <label className="text-xs font-extrabold text-[#1E2B45] block mb-1">
                  Motivo Obligatorio *
                </label>
                <textarea
                  rows={3}
                  value={reasonText}
                  onChange={(e) => setReasonText(e.target.value)}
                  placeholder={
                    reasonAction === 'rechazar'
                      ? 'Explica por qué se rechaza el pago (ej. No aparece en la cuenta bancaria, comprobante duplicado...)'
                      : 'Indica qué dato o captura debe corregir el alumno (ej. El monto no coincide con la tarifa, comprobante ilegible...)'
                  }
                  required
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs bg-white focus:ring-2 focus:ring-[#273758] outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReasonModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-xl text-white text-xs font-extrabold shadow-xs transition cursor-pointer ${
                    reasonAction === 'rechazar' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {reasonAction === 'rechazar' ? 'Confirmar Rechazo' : 'Enviar Solicitud de Corrección'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
