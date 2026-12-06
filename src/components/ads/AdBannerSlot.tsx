import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import {
  evaluateAdVisibility,
  getInitialBrowserReloadSeq,
  loadAdCampaigns,
  PUBLICIDAD_EVENT,
  recordAdClick,
  recordAdDismiss,
  recordAdImpression,
  sanitizeExternalUrl,
  type AdCampaign,
  type AdCampaignType,
  type AdPlacementId,
  type AdUserPlan,
  type AdVisibilityEvaluation,
} from '../../services/publicidadState';

interface AdBannerSlotProps {
  placementId: AdPlacementId;
  userPlan: AdUserPlan;
  scopeKey: string;
  currentSection: string;
  reloadSeq?: number;
  virtualTimeOffsetMs?: number;
  filterType?: AdCampaignType | 'all';
  compact?: boolean;
  onActionToast?: (message: string) => void;
  className?: string;
}

interface ResolvedBannerItem {
  campaign: AdCampaign;
  evaluation: AdVisibilityEvaluation;
}

export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({
  placementId,
  userPlan,
  scopeKey,
  currentSection,
  reloadSeq: reloadSeqProp,
  virtualTimeOffsetMs = 0,
  filterType = 'all',
  compact = false,
  onActionToast,
  className = '',
}) => {
  const [tick, setTick] = useState(0);
  const reloadSeq = reloadSeqProp ?? getInitialBrowserReloadSeq();
  const effectiveNowMs = Date.now() + virtualTimeOffsetMs;

  useEffect(() => {
    const onUpdate = () => setTick((t) => t + 1);
    window.addEventListener(PUBLICIDAD_EVENT, onUpdate);
    return () => window.removeEventListener(PUBLICIDAD_EVENT, onUpdate);
  }, []);

  const evaluatedList = useMemo<ResolvedBannerItem[]>(() => {
    const campaigns = loadAdCampaigns();
    return campaigns
      .filter((c) => filterType === 'all' || c.tipo === filterType)
      .map((campaign) => ({
        campaign,
        evaluation: evaluateAdVisibility(campaign, {
          placementId,
          userPlan,
          scopeKey,
          currentSection,
          reloadSeq,
          nowMs: effectiveNowMs,
        }),
      }));
  }, [placementId, userPlan, scopeKey, currentSection, reloadSeq, effectiveNowMs, filterType, tick]);

  const visibleCommercial = useMemo(() => {
    return evaluatedList.find(
      (item) => item.campaign.tipo === 'banner_comercial' && item.evaluation.visible
    );
  }, [evaluatedList]);

  const visibleSponsor = useMemo(() => {
    return evaluatedList.find(
      (item) => item.campaign.tipo === 'patrocinador_permanente' && item.evaluation.visible
    );
  }, [evaluatedList]);

  // Schedule re-evaluation automatically if a commercial banner has an active wait timer
  useEffect(() => {
    if (visibleCommercial) return;
    const waitingCandidates = evaluatedList
      .filter(
        (item) =>
          item.campaign.tipo === 'banner_comercial' &&
          !item.evaluation.visible &&
          item.evaluation.nextEligibleInSec > 0
      )
      .sort((a, b) => a.evaluation.nextEligibleInSec - b.evaluation.nextEligibleInSec);

    const nextCandidate = waitingCandidates[0];
    if (!nextCandidate) return;

    const waitMs = Math.min(nextCandidate.evaluation.nextEligibleInSec * 1000 + 80, 60000);
    const timer = window.setTimeout(() => {
      setTick((t) => t + 1);
    }, waitMs);

    return () => window.clearTimeout(timer);
  }, [evaluatedList, visibleCommercial]);

  // Record real non-duplicated impressions when visible banners appear in a fresh context
  useEffect(() => {
    const targets = [visibleCommercial, visibleSponsor].filter(
      (x): x is ResolvedBannerItem => Boolean(x)
    );
    for (const item of targets) {
      recordAdImpression(item.campaign.id, {
        scopeKey,
        currentSection,
        reloadSeq,
        userPlan,
        isReappearance: item.evaluation.isReappearance,
        nowMs: effectiveNowMs,
      });
    }
  }, [visibleCommercial, visibleSponsor, scopeKey, currentSection, reloadSeq, userPlan, effectiveNowMs]);

  // Recover full space immediately when no ads or sponsors are visible (zero empty containers)
  if (!visibleCommercial && !visibleSponsor) {
    return null;
  }

  const handleOpenAd = (campaign: AdCampaign) => {
    recordAdClick(campaign.id, userPlan);
    const safeUrl = sanitizeExternalUrl(campaign.enlaceUrl);
    onActionToast?.(
      `Enlace publicitario (${campaign.anunciante}): ${safeUrl !== '#' ? safeUrl : campaign.titulo}`
    );
  };

  const handleDismissBanner = (
    e: React.MouseEvent<HTMLButtonElement>,
    campaign: AdCampaign
  ) => {
    // Prevent opening advertiser link, skip confirmation, and do NOT count as click
    e.stopPropagation();
    e.preventDefault();
    recordAdDismiss(campaign.id, {
      scopeKey,
      currentSection,
      reloadSeq,
      userPlan,
      nowMs: effectiveNowMs,
    });
    setTick((t) => t + 1);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Commercial Banner (Compact, responsive, >= 44x44px top-right X close button) */}
      {visibleCommercial && (
        <div
          role="region"
          aria-label={`Publicidad: ${visibleCommercial.campaign.anunciante}`}
          className="relative bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden transition-opacity duration-150"
        >
          {/* Close button: min 44x44 CSS px touch target on top-right corner */}
          {visibleCommercial.evaluation.canClose && (
            <button
              type="button"
              onClick={(e) => handleDismissBanner(e, visibleCommercial.campaign)}
              aria-label="Cerrar banner publicitario"
              title="Cerrar anuncio"
              className="absolute top-0 right-0 z-20 min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center rounded-bl-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#273758] transition cursor-pointer"
            >
              <X className="w-4 h-4 pointer-events-none" />
            </button>
          )}

          <div
            onClick={() => handleOpenAd(visibleCommercial.campaign)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpenAd(visibleCommercial.campaign);
              }
            }}
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/70 transition ${
              compact ? 'p-3' : 'px-4 py-3'
            } ${visibleCommercial.evaluation.canClose ? 'pr-12' : ''}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {visibleCommercial.campaign.imagenUrl && !compact ? (
                <div className="w-14 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 hidden sm:block">
                  <img
                    src={visibleCommercial.campaign.imagenUrl}
                    alt={visibleCommercial.campaign.anunciante}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-extrabold shrink-0"
                  style={{ backgroundColor: visibleCommercial.campaign.marcaColor }}
                >
                  {visibleCommercial.campaign.marcaIniciales}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="font-bold text-[#273758]">Contenido patrocinado</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{visibleCommercial.campaign.anunciante}</span>
                </div>
                <p className="text-xs sm:text-sm font-extrabold text-[#1E2B45] leading-snug truncate">
                  {visibleCommercial.campaign.titulo}
                </p>
                {!compact && (
                  <p className="text-[11px] text-slate-600 truncate mt-0.5">
                    {visibleCommercial.campaign.descripcion}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#273758] hover:bg-[#1b2843] text-white text-xs font-bold whitespace-nowrap shrink-0 transition">
                <span>{visibleCommercial.campaign.ctaTexto}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Official Sponsor Strip (Compact, discreet, NO close button) */}
      {visibleSponsor && (
        <div
          role="complementary"
          aria-label={`Patrocinador oficial: ${visibleSponsor.campaign.anunciante}`}
          className="bg-slate-50/95 border border-slate-200/80 rounded-xl px-3 py-2 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] font-extrabold shrink-0"
              style={{ backgroundColor: visibleSponsor.campaign.marcaColor }}
            >
              {visibleSponsor.campaign.marcaIniciales}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 min-w-0 truncate">
              <span className="font-bold text-[#273758] shrink-0">Patrocinador oficial</span>
              <span aria-hidden="true">·</span>
              <span className="font-extrabold text-[#1E2B45] truncate">
                {visibleSponsor.campaign.anunciante}
              </span>
              {!compact && (
                <>
                  <span aria-hidden="true" className="hidden md:inline">
                    ·
                  </span>
                  <span className="hidden md:inline text-slate-500 truncate">
                    {visibleSponsor.campaign.titulo}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleOpenAd(visibleSponsor.campaign)}
            className="text-[11px] font-bold text-[#273758] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{visibleSponsor.campaign.ctaTexto}</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
