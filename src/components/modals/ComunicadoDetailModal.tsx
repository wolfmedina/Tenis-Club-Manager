import React from 'react';
import {
  X,
  Paperclip,
  ExternalLink,
  ArrowRight,
  Calendar,
  Tag,
  CheckCircle2,
  Bell,
  Download,
} from 'lucide-react';
import type { Comunicado } from '../../services/comunicacionesState';

interface FormattedBodyProps {
  text: string;
}

const renderInlineTokens = (line: string): React.ReactNode[] => {
  const tokens = line.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-extrabold text-[#1E2B45]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-700">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

export const FormattedComunicadoBody: React.FC<FormattedBodyProps> = ({ text }) => {
  const lines = (text || '').split('\n');
  return (
    <div className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('## ')) {
          return (
            <h4 key={i} className="text-sm font-extrabold text-[#1E2B45] pt-1">
              {renderInlineTokens(trimmed.slice(3))}
            </h4>
          );
        }
        if (trimmed.startsWith('- ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-[#5E8210] font-black mt-0.5">•</span>
              <span>{renderInlineTokens(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineTokens(trimmed)}</p>;
      })}
    </div>
  );
};

interface ComunicadoDetailModalProps {
  comunicado: Comunicado | null;
  onClose: () => void;
  onNavigateInternal?: (hashRoute: string) => void;
  onActionToast?: (msg: string) => void;
}

export const ComunicadoDetailModal: React.FC<ComunicadoDetailModalProps> = ({
  comunicado,
  onClose,
  onNavigateInternal,
  onActionToast,
}) => {
  if (!comunicado) return null;

  const handleCtaOrLink = () => {
    if (comunicado.enlace?.url) {
      if (comunicado.enlace.tipo === 'Interno' && comunicado.enlace.url.startsWith('#')) {
        onNavigateInternal?.(comunicado.enlace.url.slice(1));
        onClose();
        return;
      }
      onActionToast?.(`Enlace abierto: ${comunicado.enlace.url}`);
    } else if (comunicado.ctaTexto) {
      onActionToast?.(`Acción ejecutada: ${comunicado.ctaTexto}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Top Modal Header */}
        <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-bold text-[#5E8210]">{comunicado.tipoComunicado}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-extrabold ${
                  comunicado.prioridad === 'Urgente'
                    ? 'text-rose-600'
                    : comunicado.prioridad === 'Importante'
                      ? 'text-amber-700'
                      : 'text-slate-600'
                }`}
              >
                Prioridad {comunicado.prioridad}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {comunicado.fechaPublicacion} {comunicado.horaPublicacion}
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-[#1E2B45] leading-snug">
              {comunicado.titulo}
            </h3>
            <p className="text-xs text-slate-500">
              Emitido por {comunicado.creadoPorNombre} · {comunicado.clasificacion}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Optional Image */}
        {comunicado.imagenUrl && (
          <div className="px-5 pt-4">
            <div className="rounded-xl overflow-hidden border border-slate-200 max-h-56 bg-slate-100">
              <img
                src={comunicado.imagenUrl}
                alt={comunicado.titulo}
                referrerPolicy="no-referrer"
                className="w-full h-52 object-cover"
              />
            </div>
          </div>
        )}

        {/* Message Body */}
        <div className="p-5 space-y-4">
          <FormattedComunicadoBody text={comunicado.mensaje} />

          {/* Optional Attachment */}
          {comunicado.archivoAdjunto && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#273758]/10 text-[#273758] flex items-center justify-center shrink-0">
                  <Paperclip className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#1E2B45] truncate">
                    {comunicado.archivoAdjunto.nombre}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {comunicado.archivoAdjunto.tipo} · {comunicado.archivoAdjunto.tamano}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onActionToast?.(`Descarga demostrativa de ${comunicado.archivoAdjunto?.nombre}`)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-[#1E2B45] shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Abrir adjunto</span>
              </button>
            </div>
          )}

          {/* Optional Link */}
          {comunicado.enlace?.url && (
            <div className="text-xs text-slate-600 flex items-center gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-200">
              <ExternalLink className="w-4 h-4 text-[#273758] shrink-0" />
              <span className="font-bold text-[#1E2B45]">Enlace {comunicado.enlace.tipo}:</span>
              {comunicado.enlace.tipo === 'Externo' ? (
                <a
                  href={comunicado.enlace.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#5E8210] font-bold hover:underline truncate"
                >
                  {comunicado.enlace.url}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleCtaOrLink}
                  className="text-[#5E8210] font-bold hover:underline truncate cursor-pointer"
                >
                  {comunicado.enlace.url}
                </button>
              )}
            </div>
          )}

          {comunicado.fechaVencimiento && (
            <p className="text-[11px] text-slate-400">
              Vigencia del comunicado hasta: <span className="tabular-nums">{comunicado.fechaVencimiento}</span>
            </p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 rounded-b-2xl">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" />
            <span>Lectura interna registrada en tu perfil</span>
          </div>

          <div className="flex items-center gap-2">
            {(comunicado.ctaTexto || comunicado.enlace?.url) && (
              comunicado.enlace?.tipo === 'Externo' && !comunicado.enlace.url.startsWith('#') ? (
                <a
                  href={comunicado.enlace.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition"
                >
                  <span>{comunicado.ctaTexto || 'Abrir enlace'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleCtaOrLink}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white text-xs font-extrabold transition cursor-pointer"
                >
                  <span>{comunicado.ctaTexto || 'Ir al recurso'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
