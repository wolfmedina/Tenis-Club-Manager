import React, { useEffect } from 'react';
import { X, Play, Video } from 'lucide-react';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  titulo: string;
  youtubeId: string;
  descripcion?: string;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  onClose,
  titulo,
  youtubeId,
  descripcion,
}) => {
  // Accessibility & Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const embedUrl = `https://www.youtube.com/embed/${youtubeId || 'dQw4w9WgXcQ'}?autoplay=0&rel=0&modestbranding=1`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#121C30] text-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden border border-white/10 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 flex items-center justify-between border-b border-white/10 bg-[#182642]">
          <div className="flex items-center gap-3 min-w-0 pr-4">
            <div className="w-9 h-9 rounded-xl bg-[#ACD638] text-[#121C30] flex items-center justify-center shrink-0 shadow-sm">
              <Video className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-extrabold text-[#ACD638] uppercase tracking-wider">
                Tutorial Oficial · Tennis Club
              </span>
              <h3 id="video-modal-title" className="text-sm md:text-base font-extrabold text-white truncate">
                {titulo}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-rose-600 text-slate-300 hover:text-white transition flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Cerrar video"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 16:9 YouTube Container */}
        <div className="relative w-full bg-black aspect-video">
          <iframe
            src={embedUrl}
            title={titulo}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        {/* Description Footer */}
        {descripcion && (
          <div className="p-5 bg-[#182642]/80 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-300 leading-relaxed max-w-xl">{descripcion}</p>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition shrink-0 cursor-pointer"
            >
              Entendido
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
