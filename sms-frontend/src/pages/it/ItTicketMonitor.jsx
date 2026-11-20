import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Monitor,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RefreshCw,
  AlertTriangle,
  Clock,
  CheckCircle2,
  LifeBuoy,
  Pause,
  Play,
  ArrowRight
} from 'lucide-react';

// Soft chime using Web Audio API (no external sound file needed)
const playAlertChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5 -> E5 -> G5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.12);
      osc.stop(ctx.currentTime + idx * 0.12 + 0.38);
    });
  } catch (_) {}
};

const ItTicketMonitor = () => {
  const { API_BASE_URL } = useAuth();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const knownOpenIdsRef = useRef(null);

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [newAlertBanner, setNewAlertBanner] = useState(false);
  const [clockText, setClockText] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  // Live Philippine clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleString('en-PH', {
          timeZone: 'Asia/Manila',
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      );
    };
    updateClock();
    const t = setInterval(updateClock, 1000);
    return () => clearInterval(t);
  }, []);

  const fetchTickets = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/it/tickets`);
      if (res.data?.success) {
        const all = res.data.tickets || [];
        const openIds = new Set(all.filter((t) => t.status === 'Open').map((t) => t.id));

        if (knownOpenIdsRef.current !== null) {
          let hasNew = false;
          for (const id of openIds) {
            if (!knownOpenIdsRef.current.has(id)) {
              hasNew = true;
              break;
            }
          }
          if (hasNew) {
            setNewAlertBanner(true);
            if (soundEnabled) playAlertChime();
            setTimeout(() => setNewAlertBanner(false), 8000);
          }
        }
        knownOpenIdsRef.current = openIds;
        setTickets(all);
        setLastUpdated(
          new Date().toLocaleTimeString('en-PH', {
            timeZone: 'Asia/Manila',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          })
        );
      }
    } catch (err) {
      console.error('Monitor fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, soundEnabled]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(fetchTickets, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [autoRefresh, fetchTickets]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (_) {}
  };

  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const mins = Math.max(0, Math.floor(diffMs / 60000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ${mins % 60}m ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const openTickets = tickets.filter((t) => t.status === 'Open');
  const inProgressTickets = tickets.filter((t) => t.status === 'In Progress');
  const activeQueue = [...openTickets, ...inProgressTickets];
  const highPriorityCount = activeQueue.filter((t) => t.priority === 'High' || t.priority === 'Critical').length;

  const todayPh = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
  const resolvedTodayCount = tickets.filter((t) => {
    if (t.status !== 'Resolved' && t.status !== 'Closed') return false;
    const updatedPh = new Date(t.updated_at || t.created_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
    return updatedPh === todayPh;
  }).length;

  return (
    <div
      ref={containerRef}
      className={`space-y-6 animate-in fade-in duration-500 ${
        isFullscreen ? 'bg-slate-950 p-6 sm:p-8 min-h-screen overflow-y-auto' : ''
      }`}
    >
      {/* WALLBOARD TOP BAR */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 rounded-[2rem] p-6 text-white shadow-2xl border border-slate-800 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <Monitor size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">IT Live Ticket Monitor</h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                <span className={`w-2 h-2 rounded-full bg-emerald-400 ${autoRefresh ? 'animate-ping' : ''}`}></span>
                {autoRefresh ? 'LIVE' : 'PAUSED'}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-400 mt-1">
              {clockText} {lastUpdated ? `• Synced ${lastUpdated}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
            title="Toggle sound alert for new tickets"
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {soundEnabled ? 'Sound On' : 'Muted'}
          </button>

          <button
            onClick={() => setAutoRefresh((a) => !a)}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
              autoRefresh
                ? 'bg-blue-500/15 border-blue-500/30 text-blue-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {autoRefresh ? <Pause size={14} /> : <Play size={14} />}
            {autoRefresh ? 'Auto 10s' : 'Paused'}
          </button>

          <button
            onClick={fetchTickets}
            className="px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Sync
          </button>

          <button
            onClick={toggleFullscreen}
            className="px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white shadow-lg cursor-pointer"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen TV'}
          </button>
        </div>
      </div>

      {/* NEW TICKET FLASH BANNER */}
      {newAlertBanner && (
        <div className="bg-rose-600 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-3 font-black text-sm sm:text-base">
            <AlertTriangle size={22} />
            NEW SUPPORT TICKET RECEIVED! Please check the queue below.
          </div>
          <button
            onClick={() => setNewAlertBanner(false)}
            className="px-3 py-1 bg-white/20 rounded-lg text-xs font-bold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* LIVE METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className={`rounded-[2rem] p-6 border shadow-xl ${
          openTickets.length > 0
            ? 'bg-amber-500 text-slate-950 border-amber-400'
            : 'bg-slate-900 text-white border-slate-800'
        }`}>
          <p className={`text-[10px] font-black uppercase tracking-widest ${openTickets.length > 0 ? 'text-slate-900/70' : 'text-slate-400'}`}>
            Waiting / Open
          </p>
          <div className="flex items-end justify-between mt-2">
            <h2 className="text-4xl sm:text-5xl font-black leading-none">{openTickets.length}</h2>
            <LifeBuoy size={26} className="opacity-60" />
          </div>
        </div>

        <div className="bg-slate-900 text-white rounded-[2rem] p-6 border border-slate-800 shadow-xl">
          <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">In Progress</p>
          <div className="flex items-end justify-between mt-2">
            <h2 className="text-4xl sm:text-5xl font-black leading-none">{inProgressTickets.length}</h2>
            <Clock size={26} className="text-blue-400 opacity-70" />
          </div>
        </div>

        <div className={`rounded-[2rem] p-6 border shadow-xl ${
          highPriorityCount > 0
            ? 'bg-rose-600 text-white border-rose-500'
            : 'bg-slate-900 text-white border-slate-800'
        }`}>
          <p className={`text-[10px] font-black uppercase tracking-widest ${highPriorityCount > 0 ? 'text-rose-100' : 'text-slate-400'}`}>
            High / Critical
          </p>
          <div className="flex items-end justify-between mt-2">
            <h2 className="text-4xl sm:text-5xl font-black leading-none">{highPriorityCount}</h2>
            <AlertTriangle size={26} className="opacity-80" />
          </div>
        </div>

        <div className="bg-slate-900 text-white rounded-[2rem] p-6 border border-slate-800 shadow-xl">
          <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Resolved Today</p>
          <div className="flex items-end justify-between mt-2">
            <h2 className="text-4xl sm:text-5xl font-black leading-none">{resolvedTodayCount}</h2>
            <CheckCircle2 size={26} className="text-emerald-400 opacity-70" />
          </div>
        </div>
      </div>

      {/* LIVE QUEUE WALLBOARD */}
      <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 p-6 md:p-8 shadow-2xl text-white">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          <div>
            <h2 className="text-xl font-black tracking-tight">Incoming & Active Support Queue</h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Auto-updates every 10 seconds. Click "Open in Help Desk" to respond.</p>
          </div>
          {!isFullscreen && (
            <button
              onClick={() => navigate('/it/helpdesk')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              Manage in Help Desk <ArrowRight size={14} />
            </button>
          )}
        </div>

        <div className="space-y-3">
          {activeQueue.map((t) => {
            const isCritical = t.priority === 'High' || t.priority === 'Critical';
            return (
              <div
                key={t.id}
                onClick={() => !isFullscreen && navigate('/it/helpdesk')}
                className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                  !isFullscreen ? 'cursor-pointer hover:border-blue-500/60' : ''
                } ${
                  t.status === 'Open' && isCritical
                    ? 'bg-rose-950/60 border-rose-500/50'
                    : t.status === 'Open'
                    ? 'bg-amber-950/30 border-amber-500/40'
                    : 'bg-slate-800/70 border-slate-700'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded-lg bg-slate-800 text-blue-300 border border-slate-700">
                      {t.ticket_code}
                    </span>
                    <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                      isCritical ? 'bg-rose-500 text-white' : t.priority === 'Medium' ? 'bg-amber-400 text-slate-950' : 'bg-slate-700 text-slate-300'
                    }`}>
                      {t.priority}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {t.category || 'General'}
                    </span>
                    <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                      <Clock size={12} /> {timeAgo(t.created_at)}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white mt-2">{t.title}</h3>
                  <p className="text-sm text-slate-300 font-medium mt-0.5 line-clamp-1">{t.description}</p>
                  <p className="text-xs font-bold text-slate-400 mt-1.5">
                    From: <span className="text-slate-200">{t.requester_name}</span>
                  </p>
                </div>

                <div className="shrink-0">
                  <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider ${
                    t.status === 'Open'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${t.status === 'Open' ? 'bg-slate-950 animate-ping' : 'bg-blue-400'}`}></span>
                    {t.status}
                  </span>
                </div>
              </div>
            );
          })}

          {!loading && activeQueue.length === 0 && (
            <div className="py-16 text-center space-y-2">
              <CheckCircle2 size={44} className="mx-auto text-emerald-400 opacity-80" />
              <p className="text-lg font-black text-slate-200">All Clear! No Pending Tickets</p>
              <p className="text-xs font-medium text-slate-400">New tickets from staff will appear here automatically.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItTicketMonitor;
