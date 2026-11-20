import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Server, Activity, Laptop, LifeBuoy, CheckCircle, RefreshCw, Package, HelpCircle } from 'lucide-react';

const ItDashboard = () => {
  const { API_BASE_URL } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    serverUptime: '0h 0m',
    dbPingMs: 0,
    openTickets: 0,
    highPriorityTickets: 0,
    borrowedAssets: 0,
    totalInventory: 0,
    underRepair: 0,
    pendingSupport: 0
  });
  const [nodes, setNodes] = useState([]);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/dashboard`);
      if (res.data?.success && res.data.data) {
        setStats(res.data.data.stats);
        setNodes(res.data.data.nodes || []);
      }
    } catch (err) {
      console.error('Failed to load IT dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* BRANDING CARD */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 rounded-[2.5rem] p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-slate-700">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-none">IT Admin Command Center</h1>
          <p className="mt-2 text-slate-300 font-medium text-sm">Monitor live database health, active support tickets, and hardware assets.</p>
        </div>
        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="px-5 py-3 bg-white/10 hover:bg-white/20 disabled:opacity-60 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center gap-2 border border-white/10 shadow-lg active:scale-95 cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh Stats
        </button>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/30 flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">API & DB Latency</p>
              <h3 className="text-2xl font-black text-slate-800 mt-1">{stats.dbPingMs} ms</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-100">
              <Server size={18} />
            </div>
          </div>
          <p className="text-xs text-emerald-500 font-bold flex items-center gap-1.5">
            <CheckCircle size={12} /> Uptime: {stats.serverUptime}
          </p>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/30 flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Open Tickets</p>
              <h3 className="text-2xl font-black text-slate-800 mt-1">{stats.openTickets} {stats.openTickets === 1 ? 'Ticket' : 'Tickets'}</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100">
              <LifeBuoy size={18} />
            </div>
          </div>
          <p className="text-xs text-blue-500 font-bold">{stats.highPriorityTickets} High/Critical pending</p>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/30 flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Borrowed Assets</p>
              <h3 className="text-2xl font-black text-slate-800 mt-1">{stats.borrowedAssets} {stats.borrowedAssets === 1 ? 'Device' : 'Devices'}</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-500 flex items-center justify-center border border-violet-100">
              <Laptop size={18} />
            </div>
          </div>
          <p className="text-xs text-violet-500 font-bold flex items-center gap-1.5">
            <Package size={12} /> {stats.totalInventory} total assets ({stats.underRepair} repair)
          </p>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/30 flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Support Inquiries</p>
              <h3 className="text-2xl font-black text-slate-800 mt-1">{stats.pendingSupport} Pending</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center border border-amber-100">
              <HelpCircle size={18} />
            </div>
          </div>
          <p className="text-xs text-slate-500 font-bold flex items-center gap-1.5">
            <Activity size={12} /> Active service queue
          </p>
        </div>
      </div>

      {/* SYSTEMS REPLICAS TABLE */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Active Infrastructure & Network Nodes</h2>
            <p className="text-slate-400 text-xs font-medium mt-1">Live database ping, API runtime status, and registered network gateways.</p>
          </div>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-100">IT Secured</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Service Node</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Uptime Metric</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ping Latency</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Health</th>
              </tr>
            </thead>
            <tbody>
              {nodes.map((node, i) => (
                <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 pr-4">
                    <p className="text-sm font-bold text-slate-700">{node.name}</p>
                  </td>
                  <td className="py-4 pr-4">
                    <span className="text-xs font-semibold text-slate-500">{node.uptime}</span>
                  </td>
                  <td className="py-4 pr-4">
                    <span className="text-xs font-mono text-slate-500">{node.ping}</span>
                  </td>
                  <td className="py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      node.statusType === 'success'
                        ? 'bg-emerald-50 text-emerald-600'
                        : node.statusType === 'warning'
                        ? 'bg-amber-50 text-amber-600'
                        : 'bg-red-50 text-red-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        node.statusType === 'success'
                          ? 'bg-emerald-500'
                          : node.statusType === 'warning'
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                      }`}></span>
                      {node.status}
                    </span>
                  </td>
                </tr>
              ))}
              {!loading && nodes.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm text-slate-400 font-medium">No nodes available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ItDashboard;
