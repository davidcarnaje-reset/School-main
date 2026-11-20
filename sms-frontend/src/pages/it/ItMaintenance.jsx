import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Wrench, Clock, Play, PlusCircle, X, CheckCircle } from 'lucide-react';

const ItMaintenance = () => {
  const { API_BASE_URL, user } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [runningBackup, setRunningBackup] = useState(false);
  const [backupMessage, setBackupMessage] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    title: '',
    task_type: 'Scheduled Backup',
    schedule_label: '',
    status: 'Pending'
  });

  const fetchMaintenance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/maintenance`);
      if (res.data?.success) {
        setSchedules(res.data.schedules || []);
      }
    } catch (err) {
      console.error('Error loading maintenance schedules:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchMaintenance();
  }, [fetchMaintenance]);

  const handleRunBackup = async (taskId = null) => {
    setRunningBackup(true);
    setBackupMessage('');
    try {
      const res = await axios.post(`${API_BASE_URL}/it/maintenance/run-backup`, {
        id: taskId,
        user_id: user?.id
      });
      if (res.data?.success) {
        setBackupMessage(`Database verification & snapshot check completed (${res.data.verified_tables} tables verified).`);
        fetchMaintenance();
      }
    } catch (err) {
      alert(err?.response?.data?.message || 'Backup check failed.');
    } finally {
      setRunningBackup(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/it/maintenance`, form);
      setForm({ title: '', task_type: 'Scheduled Backup', schedule_label: '', status: 'Pending' });
      setShowModal(false);
      fetchMaintenance();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to add maintenance schedule.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Wrench className="text-blue-600" size={30} />
            IT Maintenance & Backups
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Schedule and review automated database backups, node updates, and optimizations.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowModal(true)}
            className="px-5 py-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-2xl text-xs uppercase tracking-wider shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle size={15} />
            Add Schedule
          </button>
          <button
            onClick={() => handleRunBackup(null)}
            disabled={runningBackup}
            className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Play size={14} />
            {runningBackup ? 'Running...' : 'Run Backup Check Now'}
          </button>
        </div>
      </div>

      {backupMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle size={16} className="text-emerald-600 shrink-0" />
          {backupMessage}
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Maintenance Schedules</h3>

        <div className="space-y-4">
          {schedules.map((s) => (
            <div key={s.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-500 flex items-center justify-center border border-violet-100 shrink-0">
                  <Wrench size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400">{s.task_code}</span>
                    <h4 className="text-sm font-bold text-slate-800">{s.title}</h4>
                  </div>
                  <p className="text-slate-400 text-xs font-semibold mt-1">
                    Type: {s.task_type} {s.notes ? `• ${s.notes}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Schedule / Last Check</p>
                  <p className="text-xs font-bold text-slate-600 flex items-center gap-1 mt-0.5">
                    <Clock size={12} className="text-slate-400" /> {s.schedule_label}
                  </p>
                </div>

                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  s.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : s.status === 'Active' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    s.status === 'Completed' ? 'bg-emerald-500' : s.status === 'Active' ? 'bg-blue-500' : 'bg-amber-500'
                  }`}></span>
                  {s.status}
                </span>

                {s.status !== 'Completed' && (
                  <button
                    onClick={() => handleRunBackup(s.id)}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-[11px] font-black cursor-pointer"
                  >
                    Run Now
                  </button>
                )}
              </div>
            </div>
          ))}
          {!loading && schedules.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No maintenance schedules logged yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Add Maintenance Task</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Task Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. SSL Certificate Renewal"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Task Type *</label>
                <select
                  value={form.task_type}
                  onChange={(e) => setForm({ ...form, task_type: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="Scheduled Backup">Scheduled Backup</option>
                  <option value="Security System Update">Security System Update</option>
                  <option value="Performance Tuning">Performance Tuning</option>
                  <option value="Hardware Preventive Check">Hardware Preventive Check</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Schedule Date / Interval</label>
                <input
                  type="text"
                  value={form.schedule_label}
                  onChange={(e) => setForm({ ...form, schedule_label: e.target.value })}
                  placeholder="e.g. Every Sunday at 02:00 AM"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItMaintenance;
