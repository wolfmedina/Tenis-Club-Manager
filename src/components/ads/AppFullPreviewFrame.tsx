import React from 'react';
import {
  Award,
  Building2,
  Calendar,
  GraduationCap,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Star,
  Trophy,
} from 'lucide-react';
import {
  AD_PLACEMENTS,
  type AdCampaign,
  type AdPlacementId,
  type AdTargetAudience,
} from '../../services/publicidadState';
import { AdBannerSlot } from './AdBannerSlot';

interface AppFullPreviewFrameProps {
  placementId: AdPlacementId;
  audience?: AdTargetAudience | 'all';
  deviceMode: 'desktop' | 'tablet' | 'mobile';
  reloadSeq: number;
  forcedCampaign?: AdCampaign | null;
  onActionToast?: (msg: string) => void;
  onCampaignClosed?: (campaignId: string) => void;
}

const SCREEN_CONTENT_MAP: Record<
  AdPlacementId,
  {
    headerTitle: string;
    subtitle: string;
    cards: { label: string; value: string; note: string }[];
    listTitle: string;
    listRows: { title: string; meta: string; badge: string }[];
  }
> = {
  app_inicio: {
    headerTitle: 'Inicio · Tenis Club Panamá',
    subtitle: 'Próxima reserva y resumen deportivo del jugador',
    cards: [
      { label: 'Próximo partido', value: 'Hoy · 6:00 p. m.', note: 'Cancha 1 · Costa del Este' },
      { label: 'Ranking Amateur', value: '1,540 Elo', note: 'Posición #6 en Panamá' },
    ],
    listTitle: 'Actividad reciente en tu club',
    listRows: [
      { title: 'Partido abierto · Dobles mixto 3.5+', meta: 'Jueves 19:00 · 3/4 cupos', badge: 'Disponible' },
      { title: 'Clase grupal con Carlos Méndez', meta: 'Viernes 08:00 · Cancha 2', badge: 'Confirmada' },
    ],
  },
  app_canchas: {
    headerTitle: 'Canchas · Explorador de Sedes',
    subtitle: 'Disponibilidad en tiempo real en sedes afiliadas',
    cards: [
      { label: 'Tenis Club Costa del Este', value: '4 canchas', note: 'Dura · Iluminación LED' },
      { label: 'Club Pacífico', value: '2 canchas', note: 'Arcilla · Techada disponible' },
    ],
    listTitle: 'Horarios disponibles hoy',
    listRows: [
      { title: 'Cancha 1 (Dura) · 17:00 – 18:00', meta: 'Tenis Club Panamá', badge: 'B/. 28.00' },
      { title: 'Cancha 2 (Arcilla) · 18:30 – 20:00', meta: 'Club Pacífico', badge: 'B/. 36.00' },
    ],
  },
  app_clases: {
    headerTitle: 'Clases · Entrenadores Certificados',
    subtitle: 'Sesiones individuales, en pareja y clínicas semanales',
    cards: [
      { label: 'Carlos Méndez', value: 'ITF Nivel 2', note: 'Saque y estrategia · B/. 45/h' },
      { label: 'María Fernández', value: 'Senior Coach', note: 'Técnica de revés · B/. 40/h' },
    ],
    listTitle: 'Próximas clínicas abiertas',
    listRows: [
      { title: 'Clínica de volea y juego en red', meta: 'Sábado 09:00 · 6 cupos', badge: 'Abierta' },
      { title: 'Entrenamiento Junior Competición', meta: 'Martes 16:00 · Parque Omar', badge: 'Activa' },
    ],
  },
  app_miclub: {
    headerTitle: 'Mi Club · Expediente Deportivo',
    subtitle: 'Historial de partidos, rivales frecuentes y logros',
    cards: [
      { label: 'Balance temporada', value: '18G · 7P', note: '72% efectividad' },
      { label: 'Asistencia verificada', value: '96%', note: 'Reputación impecable' },
    ],
    listTitle: 'Últimos resultados confirmados',
    listRows: [
      { title: 'Julio Solórzano vs Andrés Vega', meta: '6-4, 3-6, 7-5 · Costa del Este', badge: '+14 Elo' },
      { title: 'Dobles · Solórzano / Díaz', meta: '6-3, 6-2 · Club Pacífico', badge: 'Victoria' },
    ],
  },
  app_academia: {
    headerTitle: 'Academia Digital · Tenis Club',
    subtitle: 'Guías técnicas, biomecánica y seguimiento de progreso',
    cards: [
      { label: 'Módulos completados', value: '7 / 12', note: 'Biomecánica del primer servicio' },
      { label: 'Evaluación activa', value: '4.3 / 5.0', note: 'Consistencia de derecha' },
    ],
    listTitle: 'Contenidos recomendados',
    listRows: [
      { title: 'Análisis de empuñadura semi-western', meta: 'Video técnico · 8 min', badge: 'Nuevo' },
      { title: 'Plan de movilidad lateral en pista dura', meta: 'Rutina · 15 min', badge: 'Incluido' },
    ],
  },
  app_ranking: {
    headerTitle: 'Ranking Oficial Panamá',
    subtitle: 'Clasificación verificada por categoría Junior, Amateur y Pro',
    cards: [
      { label: 'Líder Amateur', value: '1,685 Elo', note: 'Ricardo Morales · 24 partidos' },
      { label: 'Tu posición', value: '#6', note: 'Subiste 2 puestos esta semana' },
    ],
    listTitle: 'Top Categoría Amateur',
    listRows: [
      { title: '#1 Ricardo Morales', meta: 'Panamá · 24G - 4P', badge: '1,685 pts' },
      { title: '#2 Sofía Navarro', meta: 'Costa del Este · 21G - 5P', badge: '1,642 pts' },
    ],
  },
  app_marketplace: {
    headerTitle: 'Marketplace · Pro Shop Oficial',
    subtitle: 'Equipamiento, encordados y comercios afiliados',
    cards: [
      { label: 'Encordado Express', value: 'B/. 18.00', note: 'Entrega en 24h en tu sede' },
      { label: 'Tubo Pelotas Pro (x4)', value: 'B/. 9.50', note: 'Retiro en recepción' },
    ],
    listTitle: 'Destacados del catálogo',
    listRows: [
      { title: 'Overgrip Perforado Pack x3', meta: 'Pro Shop Tenis Club', badge: 'B/. 7.90' },
      { title: 'Raqueta Tour Control 300g', meta: 'Prueba en cancha disponible', badge: 'B/. 215.00' },
    ],
  },
  app_torneos: {
    headerTitle: 'Torneos · Circuito Tenis Club',
    subtitle: 'Inscripciones abiertas, cuadros y horarios oficiales',
    cards: [
      { label: 'Copa Verano Panamá', value: '12–15 Dic', note: 'Amateur B y Dobles Mixto' },
      { label: 'Open Juvenil U16', value: '20 Dic', note: 'Sede Costa Verde' },
    ],
    listTitle: 'Próximos cuadros publicados',
    listRows: [
      { title: 'Cuadro Principal · Amateur Masculino', meta: '32 jugadores · Eliminación directa', badge: 'Inscrito' },
      { title: 'Dobles Femenino Invitacional', meta: '16 parejas · Puntos Elo x1.5', badge: 'Abierto' },
    ],
  },
  app_reservas: {
    headerTitle: 'Mis Reservas · Agenda Activa',
    subtitle: 'Códigos QR de acceso y pagos confirmados',
    cards: [
      { label: 'Reserva TCP-2401', value: 'Confirmada', note: 'Hoy 18:00 · Cancha 1' },
      { label: 'Check-in digital', value: 'QR Listo', note: 'Presentar en recepción' },
    ],
    listTitle: 'Historial reciente',
    listRows: [
      { title: 'Cancha 2 · Club Pacífico', meta: 'Hace 3 días · 90 min', badge: 'Finalizada' },
      { title: 'Cancha 1 · Costa del Este', meta: 'Hace 7 días · 60 min', badge: 'Finalizada' },
    ],
  },
  manager_dashboard: {
    headerTitle: 'Manager · Dashboard de Sede',
    subtitle: 'Ocupación diaria, ingresos y check-in operativo',
    cards: [
      { label: 'Ocupación hoy', value: '86%', note: '19 reservas confirmadas' },
      { label: 'Check-ins pendientes', value: '4', note: 'Turno vespertino' },
    ],
    listTitle: 'Próximos turnos en sede',
    listRows: [
      { title: '17:00 · Cancha 1 · Reserva TCP-2408', meta: 'Julio Solórzano · Yappy', badge: 'Aprobado' },
      { title: '18:00 · Cancha 3 · Clase Grupal', meta: 'Coach Carlos Méndez', badge: 'Activa' },
    ],
  },
  manager_calendario: {
    headerTitle: 'Manager · Calendario de Canchas',
    subtitle: 'Bloques horarios y reservas manuales de recepción',
    cards: [
      { label: 'Horas reservadas', value: '34 h', note: 'Jornada actual' },
      { label: 'Bloqueos activos', value: '1', note: 'Mantenimiento luz Cancha 3' },
    ],
    listTitle: 'Franja vespertina',
    listRows: [
      { title: 'Cancha 1 · 18:00 – 19:30', meta: 'Dobles · 4 jugadores', badge: 'Confirmada' },
      { title: 'Cancha 2 · 19:00 – 20:00', meta: 'Individual · Reserva online', badge: 'Confirmada' },
    ],
  },
  manager_comunidad: {
    headerTitle: 'Manager · Comunidad y Rankings',
    subtitle: 'Partidos abiertos, resultados por validar y tabla Elo',
    cards: [
      { label: 'Resultados por validar', value: '3', note: 'Pendientes de aprobación' },
      { label: 'Partidos abiertos', value: '8', note: 'Esta semana en sedes' },
    ],
    listTitle: 'Marcadores recientes',
    listRows: [
      { title: 'Andrés Vega vs Mateo Ruiz', meta: '6-3, 6-4 · Amateur', badge: 'Confirmado' },
      { title: 'Sofía Navarro vs Lucía Díaz', meta: '7-6, 6-4 · Junior', badge: 'Confirmado' },
    ],
  },
  manager_instructor: {
    headerTitle: 'Manager · Portal del Instructor',
    subtitle: 'Agenda de enseñanza, alumnos y solicitudes pendientes',
    cards: [
      { label: 'Clases hoy', value: '5', note: '4 individuales · 1 grupal' },
      { label: 'Solicitudes nuevas', value: '2', note: 'Por confirmar horario' },
    ],
    listTitle: 'Próximas sesiones del día',
    listRows: [
      { title: '16:00 · Evaluación técnica · Andrés Vega', meta: 'Cancha 2 · Costa del Este', badge: 'Confirmada' },
      { title: '17:30 · Clínica saque · Grupo B', meta: 'Cancha 1 · 4 alumnos', badge: 'Confirmada' },
    ],
  },
};

function getPlacementIcon(id: AdPlacementId) {
  if (id === 'app_canchas' || id === 'manager_dashboard') return Building2;
  if (id === 'app_clases' || id === 'manager_instructor') return GraduationCap;
  if (id === 'app_ranking' || id === 'app_torneos') return Trophy;
  if (id === 'app_marketplace') return ShoppingBag;
  if (id === 'app_academia') return Award;
  if (id === 'app_reservas' || id === 'manager_calendario') return Calendar;
  return Star;
}

export const AppFullPreviewFrame: React.FC<AppFullPreviewFrameProps> = ({
  placementId,
  audience = 'all',
  deviceMode,
  reloadSeq,
  forcedCampaign = null,
  onActionToast,
  onCampaignClosed,
}) => {
  const screen = SCREEN_CONTENT_MAP[placementId];
  const placementDef = AD_PLACEMENTS.find((p) => p.id === placementId);
  const Icon = getPlacementIcon(placementId);

  const widthClass =
    deviceMode === 'mobile'
      ? 'max-w-[390px]'
      : deviceMode === 'tablet'
        ? 'max-w-[680px]'
        : 'max-w-full';

  return (
    <div className="bg-slate-100 rounded-2xl p-3 sm:p-5 border border-slate-200 flex justify-center overflow-x-auto">
      <div
        className={`w-full ${widthClass} transition-all duration-200 bg-[#F4F6F9] rounded-2xl border border-slate-300 shadow-sm overflow-hidden`}
      >
        {/* Top Simulated App Header */}
        <div className="bg-[#18243E] text-white px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#ACD638] text-[#121C30] flex items-center justify-center font-extrabold text-xs shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-extrabold tracking-wide block truncate">
                {screen.headerTitle}
              </span>
              <span className="text-[10px] text-slate-300 block truncate">
                {placementDef?.entorno === 'Manager' ? 'Manager Full' : 'Tennis Club App Full (PWA)'}
              </span>
            </div>
          </div>

          <span className="text-[10px] font-bold text-[#ACD638] shrink-0 flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            <span>Panamá</span>
          </span>
        </div>

        {/* Representative App Content Flow */}
        <div className="p-3.5 sm:p-4 space-y-3">
          {/* Top screen context cards */}
          <div className={`grid gap-2.5 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {screen.cards.map((card, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-3 border border-slate-200/80 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="text-[10.5px] font-semibold text-slate-400 block truncate">
                    {card.label}
                  </span>
                  <span className="text-sm font-extrabold text-[#1E2B45] block">
                    {card.value}
                  </span>
                </div>
                <span className="text-[10.5px] text-slate-500 text-right">{card.note}</span>
              </div>
            ))}
          </div>

          {/* LIVE OFFICIAL AD BANNER SLOT — Collapses immediately with 0px gap when X is clicked */}
          <AdBannerSlot
            placementId={placementId}
            audience={audience}
            currentSection={placementId}
            reloadSeq={reloadSeq}
            deviceMode={deviceMode}
            forcedCampaign={forcedCampaign}
            onActionToast={onActionToast}
            onCampaignClosed={onCampaignClosed}
          />

          {/* Lower screen list that moves up seamlessly when X closes the banner */}
          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#1E2B45]">{screen.listTitle}</span>
              <span className="text-[10.5px] text-slate-400 flex items-center gap-1">
                <RefreshCw className="w-3 h-3" />
                <span>Carga #{reloadSeq}</span>
              </span>
            </div>
            <div className="space-y-2">
              {screen.listRows.map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px]"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[#1E2B45] block truncate">{row.title}</span>
                    <span className="text-slate-500 block truncate">{row.meta}</span>
                  </div>
                  <span className="font-extrabold text-[#5E8210] shrink-0">{row.badge}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
