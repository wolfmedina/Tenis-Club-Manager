import React, { useState } from 'react';
import {
  Trophy,
  Users,
  Shield,
  Star,
  Award,
  Activity,
  Flame,
  Zap,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const AdminMiClubDeportivoView: React.FC = () => {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState<'expediente' | 'partidos' | 'ranking' | 'logros'>('expediente');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(state.usuarios[0]?.id || '');

  const players = state.usuarios.filter((u) => u.rol === 'jugador');
  const activePlayer = players.find((p) => p.id === selectedPlayerId) || players[0];

  const getPlayerName = (userId: string) => {
    const usr = state.usuarios.find((u) => u.id === userId);
    return usr ? usr.nombre : 'Jugador';
  };

  const getSedeName = (sedeId: string) => {
    const s = state.sedes.find((sede) => sede.id === sedeId);
    return s ? s.nombre : 'Sede Tenis Club';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold uppercase tracking-wider">
              Mi Club V2 (Contrato Oficial)
            </span>
            <span className="text-xs text-slate-400 font-medium">Dashboard Deportivo Personal y Expediente</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight mt-1">
            Gestión de Mi Club & Expediente Deportivo
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Consulta unificada de expedientes de jugadores, historial de partidos, rivales, dobles, ranking autorizado y logros.
          </p>
        </div>

        {/* Player Selector */}
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-2xl border border-slate-200/80 shadow-xs">
          <Users className="w-4 h-4 text-[#273758]" />
          <span className="text-xs font-bold text-slate-600">Miembro:</span>
          <select
            value={selectedPlayerId}
            onChange={(e) => setSelectedPlayerId(e.target.value)}
            className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-[#1E2B45] outline-none"
          >
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} ({p.categoria} - {p.nivel})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Segmented Sub-tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-white rounded-2xl border border-slate-200/80 shadow-xs w-fit flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('expediente')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'expediente'
              ? 'bg-[#273758] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#1E2B45] hover:bg-slate-50'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>E01-E02: Expediente & Evolución</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('partidos')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'partidos'
              ? 'bg-[#273758] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#1E2B45] hover:bg-slate-50'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>E03: Rivales y Dobles</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ranking')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'ranking'
              ? 'bg-[#273758] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#1E2B45] hover:bg-slate-50'
          }`}
        >
          <Star className="w-3.5 h-3.5" />
          <span>Rankings Oficiales</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('logros')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'logros'
              ? 'bg-[#273758] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#1E2B45] hover:bg-slate-50'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>E08: Logros & Insignias</span>
        </button>
      </div>

      {/* Main Content Area */}
      {activePlayer && (
        <div className="space-y-6">
          {/* Top Player Summary Banner */}
          <div className="bg-gradient-to-r from-[#182642] to-[#273758] rounded-3xl p-6 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#ACD638] text-[#121C30] flex items-center justify-center font-extrabold text-2xl shadow-md shrink-0">
                {activePlayer.nombre.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold">{activePlayer.nombre}</h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#ACD638] text-[#121C30] text-[10px] font-extrabold">
                    {activePlayer.categoria}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  {activePlayer.distrito}, {activePlayer.provincia} · Nivel: {activePlayer.nivel} · Elo: {activePlayer.elo[activePlayer.categoria]}
                </p>
                <div className="flex items-center gap-4 mt-3 text-xs text-slate-200">
                  <span>Tel: {activePlayer.telefono}</span>
                  <span>·</span>
                  <span>Email: {activePlayer.email}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 w-full md:w-auto text-center bg-black/20 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Victorias</span>
                <span className="text-xl font-extrabold text-[#ACD638] tabular-nums">{activePlayer.ganados}</span>
              </div>
              <div className="border-x border-white/10 px-4">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Derrotas</span>
                <span className="text-xl font-extrabold text-white tabular-nums">{activePlayer.perdidos}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Efectividad</span>
                <span className="text-xl font-extrabold text-white tabular-nums">
                  {activePlayer.ganados + activePlayer.perdidos > 0
                    ? Math.round((activePlayer.ganados / (activePlayer.ganados + activePlayer.perdidos)) * 100)
                    : 0}%
                </span>
              </div>
            </div>
          </div>

          {activeTab === 'expediente' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Recent Match History & Evolution */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="text-base font-extrabold text-[#1E2B45]">Historial de Partidos Oficiales (E02)</h3>
                    <span className="text-xs text-slate-400 font-medium">Resultados autorizados</span>
                  </div>

                  <div className="space-y-3">
                    {state.partidos
                      .filter((p) => p.equipoAIds.includes(activePlayer.id) || p.equipoBIds.includes(activePlayer.id))
                      .slice(0, 5)
                      .map((partido) => {
                        const isEquipoA = partido.equipoAIds.includes(activePlayer.id);
                        const namesA = partido.equipoAIds.map(id => getPlayerName(id)).join(' / ');
                        const namesB = partido.equipoBIds.map(id => getPlayerName(id)).join(' / ');
                        const won = (partido.ganadorEquipo === 'A' && isEquipoA) || (partido.ganadorEquipo === 'B' && !isEquipoA);

                        return (
                          <div key={partido.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-xs text-[#273758]">
                                {partido.modalidad === 'Individual' ? 'IND' : 'DOB'}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-[#1E2B45]">{namesA} vs {namesB}</span>
                                  <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${partido.estado === 'Confirmado' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                    {partido.estado}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  {partido.fecha} · {getSedeName(partido.sedeId)} ({partido.marcadorSets})
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-extrabold text-[#273758] bg-slate-100 px-3 py-1 rounded-lg">
                              {won ? '🏆 Victoria' : 'Derrota'}
                            </span>
                          </div>
                        );
                      })}
                    {state.partidos.filter((p) => p.equipoAIds.includes(activePlayer.id) || p.equipoBIds.includes(activePlayer.id)).length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-6">No hay partidos registrados para este miembro en la temporada actual.</p>
                    )}
                  </div>
                </div>

                {/* Training & Coach Sessions */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="text-base font-extrabold text-[#1E2B45]">Clases y Asistencia (E05)</h3>
                    <span className="text-xs font-bold text-[#5E8210]">Score Asistencia: {activePlayer.asistenciaScore}%</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {state.clases.slice(0, 2).map((clase) => {
                      const instructor = state.instructores.find(i => i.id === clase.instructorId);
                      return (
                        <div key={clase.id} className="p-3.5 rounded-xl border border-slate-200/60 bg-slate-50/50 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-[#1E2B45]">{clase.titulo}</span>
                            <span className="px-2 py-0.5 rounded-full bg-[#ACD638] text-[#121C30] text-[10px] font-bold">{clase.tipo}</span>
                          </div>
                          <p className="text-[11px] text-slate-500">Instructor: {instructor ? instructor.nombre : 'Coach Pro'}</p>
                          <p className="text-[11px] text-slate-500">Horario: {clase.fecha}, {clase.horaInicio}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Col: Stats & Privacy Note */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
                  <h3 className="text-base font-extrabold text-[#1E2B45]">Indicadores de Rendimiento</h3>
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                      <span className="text-slate-600 font-medium">Categoría Oficial</span>
                      <span className="font-extrabold text-[#1E2B45]">{activePlayer.categoria}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                      <span className="text-slate-600 font-medium">Rating Elo</span>
                      <span className="font-extrabold text-[#273758] tabular-nums">{activePlayer.elo[activePlayer.categoria]}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                      <span className="text-slate-600 font-medium">Reputación Asistencia</span>
                      <span className="font-extrabold text-emerald-700 tabular-nums">{activePlayer.asistenciaScore}%</span>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-amber-900 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-extrabold">
                    <Shield className="w-4 h-4 text-amber-700" />
                    <span>Nota de Privacidad (Mi Club V2)</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-amber-800">
                    Las metas personales, equipamiento y notas privadas del jugador permanecen estrictamente confidenciales y no son accesibles desde el panel administrativo.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'partidos' && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-base font-extrabold text-[#1E2B45]">Análisis de Rivales y Dobles (E03)</h3>
              <p className="text-xs text-slate-500">
                Estadísticas de enfrentamientos directos contra otros miembros de Tenis Club Panamá, con desglose por modalidad Individual y Dobles.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {players.filter((p) => p.id !== activePlayer.id).slice(0, 3).map((rival, idx) => (
                  <div key={rival.id} className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#273758] text-white flex items-center justify-center font-bold text-sm">
                        {rival.nombre.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-[#1E2B45]">{rival.nombre}</h4>
                        <span className="text-[10px] text-slate-400">Categoría {rival.categoria}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60 font-semibold">
                      <span className="text-slate-600">Enfrentamientos: {idx + 2}</span>
                      <span className="text-[#273758]">Record: {idx === 0 ? '2-1' : '1-1'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'ranking' && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-base font-extrabold text-[#1E2B45]">Rankings Oficiales por Categoría</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                      <th className="pb-2">Pos</th>
                      <th className="pb-2">Jugador</th>
                      <th className="pb-2">Categoría</th>
                      <th className="pb-2">Nivel</th>
                      <th className="pb-2 text-right">Elo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {players
                      .sort((a, b) => b.elo[b.categoria] - a.elo[a.categoria])
                      .map((p, idx) => (
                        <tr key={p.id} className={p.id === activePlayer.id ? 'bg-[#ACD638]/10 font-bold' : ''}>
                          <td className="py-3 text-slate-500 font-mono">#{idx + 1}</td>
                          <td className="py-3 text-[#1E2B45] font-bold">{p.nombre}</td>
                          <td className="py-3 text-slate-600">{p.categoria}</td>
                          <td className="py-3 text-slate-600">{p.nivel}</td>
                          <td className="py-3 text-right text-[#273758] font-extrabold tabular-nums">{p.elo[p.categoria]}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'logros' && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-base font-extrabold text-[#1E2B45]">Logros e Insignias Deportivas (E08)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/50 space-y-2 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center mx-auto shadow-md">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <h4 className="text-xs font-extrabold text-amber-900">Primera Victoria</h4>
                  <p className="text-[10px] text-amber-700">Obtenida en partido oficial de temporada.</p>
                </div>
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-2 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
                    <Flame className="w-6 h-6" />
                  </div>
                  <h4 className="text-xs font-extrabold text-emerald-900">Racha de 3 Victorias</h4>
                  <p className="text-[10px] text-emerald-700">Constancia superior en torneos.</p>
                </div>
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/50 space-y-2 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-md">
                    <Zap className="w-6 h-6" />
                  </div>
                  <h4 className="text-xs font-extrabold text-blue-900">Asistencia Impecable</h4>
                  <p className="text-[10px] text-blue-700">95%+ de puntualidad en clases y reservas.</p>
                </div>
                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/50 space-y-2 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center mx-auto shadow-md">
                    <Star className="w-6 h-6" />
                  </div>
                  <h4 className="text-xs font-extrabold text-purple-900">Top 10 Categoría</h4>
                  <p className="text-[10px] text-purple-700">Posicionado en el ranking élite del club.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
