import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, Clock, Search, RefreshCw } from 'lucide-react';

const ItAuditLogs = () => {
  const { API_BASE_URL } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (roleFilter) params.append('user_role', roleFilter);

      const res = await axios.get(`${API_BASE_URL}/admin/audit-logs?${params.toString()}`);
      if (res.data?.success) {
        setLogs(res.data.logs || []);
      }
    } catch (err) {
      console.error('Error loading audit logs:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, search, roleFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const fmtTime = (t) => {
    if (!t) return '';
    return new Date(t).toLocaleString('en-PH', {
      timeZone: 'Asia/Manila',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <ShieldCheck className="text-blue-600" size={30} />
            IT System Security & Audit Logs
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Audit active sysadmin logins, critical automation tasks, and authentication events.</p>
        </div>
        <button
          onClick={fetchLogs}
          className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* FILTERS */}
      <div className="bg-white rounded-[2rem] border border-slate-100 p-4 shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-3 flex-1">
          <Search className="text-slate-400 shrink-0" size={20} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action type, description, or IP address..."
            className="w-full text-sm bg-transparent focus:outline-none placeholder-slate-400 font-medium text-slate-700"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
        >
          <option value="">All Roles</option>
          <option value="it">IT</option>
          <option value="admin">Admin</option>
          <option value="super_admin">Super Admin</option>
          <option value="registrar">Registrar</option>
          <option value="teacher">Teacher</option>
          <option value="cashier">Cashier</option>
          <option value="student">Student</option>
        </select>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-6">Security Event Timeline</h3>
        <div className="space-y-4">
          {logs.slice(0, 100).map((log) => (
            <div key={log.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-200 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border bg-emerald-50 text-emerald-500 border-emerald-100">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">{log.action_type}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">{log.user_role}</span>
                    {log.actor_name && <span className="text-xs font-bold text-slate-600">{log.actor_name}</span>}
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 mt-1">{log.description}</h4>
                  <p className="text-slate-400 text-xs font-semibold mt-1">IP Host: <span className="text-slate-700 font-mono font-bold">{log.ip_address || 'Unknown'}</span></p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <Clock size={12} className="text-slate-400" />
                  {fmtTime(log.timestamp)}
                </span>
              </div>
            </div>
          ))}
          {!loading && logs.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No audit logs matched your filter.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItAuditLogs;
