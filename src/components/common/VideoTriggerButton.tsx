import React, { useState } from 'react';
import { Play, Video } from 'lucide-react';
import { VideoModal } from '../modals/VideoModal';
import { loadVideoTutorials, loadVideoSettings } from '../../services/videoTutorialsState';

interface VideoTriggerButtonProps {
  ubicacionEspecifica: string;
  defaultTitulo?: string;
  defaultYoutubeId?: string;
  defaultTexto?: string;
  className?: string;
}

export const VideoTriggerButton: React.FC<VideoTriggerButtonProps> = ({
  ubicacionEspecifica,
  defaultTitulo = 'Video Tutorial Oficial',
  defaultYoutubeId = 'dQw4w9WgXcQ',
  defaultTexto = 'Cómo funciona',
  className = '',
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  // Check master and individual settings
  const settings = loadVideoSettings();
  if (!settings.masterHabilitado) return null;

  const videos = loadVideoTutorials();
  const video = videos.find((v) => v.ubicacionEspecifica === ubicacionEspecifica && v.activo);

  // If no specific video configured for this location, we can fallback to default if desired or hide
  const titulo = video ? video.tituloVisible : defaultTitulo;
  const youtubeId = video ? video.youtubeId : defaultYoutubeId;
  const textoBoton = video ? video.textoBoton : defaultTexto;
  const descripcion = video ? video.descripcion : undefined;

  if (video && !video.activo) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#ACD638] hover:text-[#121C30] text-slate-700 text-xs font-extrabold transition shadow-2xs border border-slate-200 cursor-pointer shrink-0 ${className}`}
        title={titulo}
      >
        <span className="w-5 h-5 rounded-lg bg-[#121C30] text-[#ACD638] flex items-center justify-center shrink-0">
          <Play className="w-2.5 h-2.5 fill-current" />
        </span>
        <span className="truncate">{textoBoton}</span>
      </button>

      <VideoModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        titulo={titulo}
        youtubeId={youtubeId}
        descripcion={descripcion}
      />
    </>
  );
};
