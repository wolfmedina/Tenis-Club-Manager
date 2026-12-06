import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, X } from 'lucide-react';
import {
  evaluateCampaignsForPlacement,
  loadAdCampaigns,
  PUBLICIDAD_EVENT,
  recordAdClick,
  recordAdDismiss,
  recordAdImpression,
  resolveAccessibleBannerColors,
  sanitizeExternalUrl,
  type AdCampaign,
  type AdPlacementId,
  type AdTargetAudience,
} from '../../services/publicidadState';

function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(22, 34, 59, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface OfficialAdBannerCardProps {
  campaign: AdCampaign;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
  miniature?: boolean;
  interactive?: boolean;
  onOpenLink?: () => void;
  onClose?: () => void;
  className?: string;
}

export const OfficialAdBannerCard: React.FC<OfficialAdBannerCardProps> = ({
  campaign,
  deviceMode = 'desktop',
  miniature = false,
  interactive = true,
  onOpenLink,
  onClose,
  className = '',
}) => {
  const colors = resolveAccessibleBannerColors(campaign.estiloVisual);
  const gradientAlpha = Math.max(0.45, Math.min(0.96, campaign.estiloVisual.intensidadDegradado / 100));
  const photo = campaign.imagenUrl;
  const bgPhoto = campaign.fondoImagenUrl;
  const crop = campaign.encuadreFoto;

  // Small permanent official sponsor logo strip (not a conventional commercial banner)
  if (campaign.tipo === 'patrocinador_permanente') {
    const initials = campaign.anunciante
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    return (
      <div
        role="complementary"
        aria-label={`Patrocinador oficial: ${campaign.anunciante}`}
        className={`rounded-xl border px-3.5 py-2 flex items-center justify-between gap-3 ${className}`}
        style={{
          background: `linear-gradient(120deg, ${colors.safePrincipal} 0%, ${colors.safeSecundario} 100%)`,
          borderColor: colors.safeBorde,
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {campaign.logoUrl ? (
            <img
              src={campaign.logoUrl}
              alt={campaign.anunciante}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-contain bg-white/95 p-0.5 shrink-0"
            />
          ) : (
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-extrabold shrink-0"
              style={{ backgroundColor: colors.safeBoton, color: colors.buttonText }}
            >
              {initials || 'PO'}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] truncate">
              <span className="font-bold" style={{ color: colors.kickerText }}>
                {campaign.etiquetaPublicitaria}
              </span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="font-extrabold text-white truncate">{campaign.anunciante}</span>
            </div>
            {!miniature && deviceMode !== 'mobile' && (
              <p className="text-[11px] text-slate-300 truncate">{campaign.titulo}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => interactive && onOpenLink?.()}
          className="text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer hover:underline"
          style={{ color: colors.kickerText }}
        >
          <span>{campaign.ctaTexto}</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    );
  }

  // Official Horizontal Commercial Banner Template
  const isMobile = deviceMode === 'mobile';
  const isLeftPhoto = crop.ubicacionFoto === 'izquierda';
  const isFullBgPhoto = crop.ubicacionFoto === 'fondo_completo';

  const initials = campaign.anunciante
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <div
      role="region"
      aria-label={`Anuncio: ${campaign.anunciante}`}
      className={`relative rounded-2xl overflow-hidden border shadow-sm transition-all select-none ${
        miniature ? 'min-h-[108px]' : isMobile ? 'min-h-[138px]' : 'min-h-[126px]'
      } ${className}`}
      style={{
        background: `linear-gradient(125deg, ${colors.safePrincipal} 0%, ${colors.safeSecundario} 100%)`,
        borderColor: colors.safeBorde,
      }}
    >
      {/* Optional subtle artistic background texture */}
      {bgPhoto && (
        <img
          src={bgPhoto}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
        />
      )}

      {/* Commercial photography integrated cleanly with dark gradient */}
      {photo && isFullBgPhoto && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
          <img
            src={photo}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              objectPosition: `${crop.posX}% ${crop.posY}%`,
              transform: `scale(${crop.zoom})`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(95deg, ${hexToRgba(
                colors.safePrincipal,
                Math.min(0.97, gradientAlpha + 0.08)
              )} 0%, ${hexToRgba(colors.safePrincipal, gradientAlpha * 0.85)} 55%, ${hexToRgba(
                colors.safeSecundario,
                Math.max(0.35, gradientAlpha * 0.55)
              )} 100%)`,
            }}
          />
        </div>
      )}

      {photo && !isFullBgPhoto && (
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 pointer-events-none overflow-hidden ${
            isMobile ? 'inset-x-0 opacity-35' : isLeftPhoto ? 'left-0 w-[44%]' : 'right-0 w-[44%]'
          }`}
        >
          <img
            src={photo}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              objectPosition: `${crop.posX}% ${crop.posY}%`,
              transform: `scale(${crop.zoom})`,
            }}
          />
          {/* Automatic dark blend mask integrating photo smoothly with canvas */}
          <div
            className="absolute inset-0"
            style={{
              background: isMobile
                ? `linear-gradient(180deg, ${hexToRgba(colors.safePrincipal, 0.5)} 0%, ${hexToRgba(
                    colors.safePrincipal,
                    gradientAlpha
                  )} 100%)`
                : isLeftPhoto
                  ? `linear-gradient(270deg, ${colors.safePrincipal} 0%, ${hexToRgba(
                      colors.safePrincipal,
                      gradientAlpha * 0.88
                    )} 35%, ${hexToRgba(colors.safePrincipal, 0.12)} 100%)`
                  : `linear-gradient(90deg, ${colors.safePrincipal} 0%, ${hexToRgba(
                      colors.safePrincipal,
                      gradientAlpha * 0.88
                    )} 35%, ${hexToRgba(colors.safePrincipal, 0.12)} 100%)`,
            }}
          />
        </div>
      )}

      {/* Subtle top scrim behind X button for guaranteed contrast */}
      {!miniature && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            if (interactive) onClose?.();
          }}
          aria-label="Cerrar banner temporalmente"
          title="Cerrar anuncio"
          className="absolute top-0 right-0 z-20 min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center rounded-bl-xl bg-black/25 hover:bg-black/50 text-white/90 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 transition cursor-pointer"
        >
          <X className="w-4 h-4 pointer-events-none" />
        </button>
      )}

      {/* Content Container */}
      <div
        onClick={() => interactive && onOpenLink?.()}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={(e) => {
          if (interactive && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onOpenLink?.();
          }
        }}
        className={`relative z-10 flex ${
          isMobile || miniature
            ? 'flex-col justify-between gap-2.5'
            : 'flex-row items-center justify-between gap-4'
        } ${miniature ? 'p-3.5' : isMobile ? 'p-4 pr-12' : 'px-5 py-4 pr-14'} ${
          !isMobile && isLeftPhoto && photo ? 'sm:pl-[36%]' : ''
        } ${interactive ? 'cursor-pointer' : ''}`}
      >
        {/* Left/Main Text Block */}
        <div
          className={`min-w-0 space-y-1 ${
            !isMobile && !isLeftPhoto && !isFullBgPhoto && photo ? 'max-w-[66%]' : 'max-w-full'
          }`}
        >
          {/* Kicker & Brand Identification */}
          <div className="flex items-center gap-2 min-w-0">
            {campaign.logoUrl ? (
              <img
                src={campaign.logoUrl}
                alt={campaign.anunciante}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-md object-contain bg-white/95 p-0.5 shrink-0"
              />
            ) : (
              <span
                className="w-5 h-5 rounded-md text-[9px] font-extrabold flex items-center justify-center shrink-0"
                style={{ backgroundColor: hexToRgba('#FFFFFF', 0.14), color: '#FFFFFF' }}
              >
                {initials || 'TC'}
              </span>
            )}
            <div className="flex items-center gap-1.5 text-[11px] min-w-0 truncate">
              <span className="font-bold shrink-0" style={{ color: colors.kickerText }}>
                {campaign.etiquetaPublicitaria}
              </span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="font-semibold text-slate-200 truncate">
                {campaign.anunciante || 'Anunciante'}
              </span>
            </div>
          </div>

          {/* Headline */}
          <h4
            className={`font-extrabold tracking-tight text-white leading-snug ${
              miniature ? 'text-xs line-clamp-1' : isMobile ? 'text-sm line-clamp-2' : 'text-base line-clamp-1'
            }`}
          >
            {campaign.titulo || 'Titular del anuncio'}
          </h4>

          {/* Description */}
          {!miniature && (
            <p
              className={`text-slate-200/90 leading-relaxed ${
                isMobile ? 'text-[11px] line-clamp-2' : 'text-xs line-clamp-2'
              }`}
            >
              {campaign.descripcion || 'Descripción breve de la promoción o alianza deportiva.'}
            </p>
          )}
        </div>

        {/* CTA Button */}
        <div className="shrink-0 flex items-center">
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl font-extrabold shadow-sm transition whitespace-nowrap shrink-0 ${
              miniature ? 'px-2.5 py-1 text-[10px]' : 'px-3.5 py-2 text-xs'
            }`}
            style={{
              backgroundColor: colors.safeBoton,
              color: colors.buttonText,
            }}
          >
            <span>{campaign.ctaTexto || 'Ver más'}</span>
            <ArrowRight className={miniature ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          </span>
        </div>
      </div>
    </div>
  );
};

// ==================== LIVE SLOT WITH PER-VISIT EPHEMERAL X DISMISSAL (§9) ====================

interface AdBannerSlotProps {
  placementId: AdPlacementId;
  audience?: AdTargetAudience | 'all';
  currentSection: string;
  reloadSeq?: number;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
  forcedCampaign?: AdCampaign | null;
  onActionToast?: (message: string) => void;
  onCampaignClosed?: (campaignId: string) => void;
  className?: string;
}

export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({
  placementId,
  audience = 'all',
  currentSection,
  reloadSeq = 1,
  deviceMode = 'desktop',
  forcedCampaign = null,
  onActionToast,
  onCampaignClosed,
  className = '',
}) => {
  const [campaigns, setCampaigns] = useState<AdCampaign[]>(() => loadAdCampaigns());
  // §9: Dismissal state lives ONLY in ephemeral component memory for the current visit to this screen.
  // Never persisted in localStorage or sessionStorage!
  const [dismissedIdsInVisit, setDismissedIdsInVisit] = useState<string[]>([]);
  const dismissedHistoryRef = useRef<Set<string>>(new Set());
  const [visitGeneration, setVisitGeneration] = useState<number>(1);

  useEffect(() => {
    const sync = () => setCampaigns(loadAdCampaigns());
    window.addEventListener(PUBLICIDAD_EVENT, sync);
    return () => window.removeEventListener(PUBLICIDAD_EVENT, sync);
  }, []);

  // §9: When changing screen/section or reloading app, reset visit dismissal so the banner reappears
  useEffect(() => {
    setDismissedIdsInVisit([]);
    setVisitGeneration((g) => g + 1);
  }, [currentSection, placementId, reloadSeq]);

  const { commercial, sponsor } = useMemo(() => {
    if (forcedCampaign) {
      const hidden =
        forcedCampaign.tipo === 'banner_comercial' &&
        dismissedIdsInVisit.includes(forcedCampaign.id);
      return {
        commercial:
          forcedCampaign.tipo === 'banner_comercial' && !hidden ? forcedCampaign : null,
        sponsor:
          forcedCampaign.tipo === 'patrocinador_permanente' ? forcedCampaign : null,
      };
    }

    return evaluateCampaignsForPlacement(campaigns, {
      placementId,
      audience,
      dismissedIdsInVisit,
    });
  }, [campaigns, placementId, audience, dismissedIdsInVisit, forcedCampaign]);

  // Record real impression once per visit (avoiding artificial duplicates on re-renders)
  useEffect(() => {
    if (forcedCampaign) return;
    const visitToken = `${placementId}::${currentSection}::${reloadSeq}::${visitGeneration}`;
    if (commercial) {
      const wasDismissedPreviously = dismissedHistoryRef.current.has(commercial.id);
      recordAdImpression(commercial.id, visitToken, wasDismissedPreviously);
      if (wasDismissedPreviously) {
        dismissedHistoryRef.current.delete(commercial.id);
      }
    }
    if (sponsor) {
      recordAdImpression(sponsor.id, visitToken, false);
    }
  }, [commercial, sponsor, placementId, currentSection, reloadSeq, visitGeneration, forcedCampaign]);

  // §9: Recover full space immediately when dismissed; leave zero empty space
  if (!commercial && !sponsor) {
    return null;
  }

  const handleOpenLink = (campaign: AdCampaign) => {
    if (!forcedCampaign) {
      recordAdClick(campaign.id);
    }
    const safeUrl = sanitizeExternalUrl(campaign.enlaceUrl);
    onActionToast?.(
      `Enlace publicitario (${campaign.anunciante}): ${safeUrl !== '#' ? safeUrl : campaign.titulo}`
    );
  };

  const handleCloseBanner = (campaign: AdCampaign) => {
    dismissedHistoryRef.current.add(campaign.id);
    setDismissedIdsInVisit((prev) =>
      prev.includes(campaign.id) ? prev : [...prev, campaign.id]
    );
    if (!forcedCampaign) {
      recordAdDismiss(campaign.id);
    }
    onCampaignClosed?.(campaign.id);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {commercial && (
        <OfficialAdBannerCard
          campaign={commercial}
          deviceMode={deviceMode}
          onOpenLink={() => handleOpenLink(commercial)}
          onClose={() => handleCloseBanner(commercial)}
        />
      )}

      {sponsor && (
        <OfficialAdBannerCard
          campaign={sponsor}
          deviceMode={deviceMode}
          onOpenLink={() => handleOpenLink(sponsor)}
        />
      )}
    </div>
  );
};
