import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Shield, CheckCircle2, PlusCircle, X } from 'lucide-react';

const CustodianInspection = () => {
  const { API_BASE_URL, user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    room_name: '',
    inspector: user?.full_name || '',
    audit_date: new Date().toISOString().split('T')[0],
    status: 'Pass (All clean & secure)'
  });

  const fetchInspections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/custodian/inspections`);
      if (res.data?.success) setRooms(res.data.rooms || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchInspections();
  }, [fetchInspections]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/custodian/inspections`, form);
      setForm({ room_name: '', inspector: user?.full_name || '', audit_date: new Date().toISOString().split('T')[0], status: 'Pass (All clean & secure)' });
      setShowModal(false);
      fetchInspections();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to log inspection.');
    }
  };

  const fmtDate = (d) => (!d ? '' : new Date(d).toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Shield className="text-blue-600" size={30} />
            Facilities & Property Inspections
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Review campus room lock audits, hazard checks, and physical inspections checklists.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle size={16} /> Log Inspection
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Inspection Logs</h3>
        <div className="space-y-4">
          {rooms.map((r) => (
            <div key={r.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 shrink-0">
                  <Shield size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{r.room_name}</h4>
                  <p className="text-slate-400 text-xs font-semibold mt-1">Inspector: {r.inspector}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Audit Date</p>
                  <p className="text-xs font-bold text-slate-600 mt-0.5">{fmtDate(r.audit_date)}</p>
                </div>

                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                  r.status?.toLowerCase().includes('fail') || r.status?.toLowerCase().includes('issue')
                    ? 'bg-rose-50 text-rose-600 border-rose-100'
                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                }`}>
                  <CheckCircle2 size={12} />
                  {r.status}
                </span>
              </div>
            </div>
          ))}
          {!loading && rooms.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No facility inspections logged yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Log Room Inspection</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Room / Facility *</label>
                <input type="text" value={form.room_name} onChange={(e) => setForm({ ...form, room_name: e.target.value })} placeholder="e.g. Computer Laboratory 1" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Inspector</label>
                  <input type="text" value={form.inspector} onChange={(e) => setForm({ ...form, inspector: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Audit Date</label>
                  <input type="date" value={form.audit_date} onChange={(e) => setForm({ ...form, audit_date: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Inspection Result</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                  <option value="Pass (All clean & secure)">Pass (All clean & secure)</option>
                  <option value="Pass (Hazard lock checked)">Pass (Hazard lock checked)</option>
                  <option value="Needs Attention (Minor issue)">Needs Attention (Minor issue)</option>
                  <option value="Fail (Safety hazard found)">Fail (Safety hazard found)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Log</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustodianInspection;
