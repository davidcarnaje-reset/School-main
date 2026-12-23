import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { AlertCircle, ShieldAlert, PlusCircle, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const HrDisciplinary = () => {
  const { branding, API_BASE_URL } = useAuth();
  const themeColor = branding?.theme_color || '#2563eb';
  const [infractions, setInfractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    employee_name: '',
    incident: '',
    action_taken: '',
    incident_date: new Date().toISOString().split('T')[0],
    status: 'Open'
  });

  const fetchDisciplinary = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/hr/disciplinary`);
      if (res.data?.success) setInfractions(res.data.infractions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchDisciplinary();
  }, [fetchDisciplinary]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/hr/disciplinary`, form);
      setForm({ employee_name: '', incident: '', action_taken: '', incident_date: new Date().toISOString().split('T')[0], status: 'Open' });
      setShowModal(false);
      fetchDisciplinary();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to log disciplinary case.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`${API_BASE_URL}/hr/disciplinary/${id}`, { status });
      fetchDisciplinary();
    } catch (err) {
      console.error(err);
    }
  };

  const fmtDate = (d) => (!d ? '' : new Date(d).toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <AlertCircle className="text-blue-600" size={30} style={{ color: themeColor }} />
            Disciplinary Logs & Cases
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Review internal code of conduct complaints, log incident warnings, and record resolution notes.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          style={{ backgroundColor: themeColor }}
        >
          <PlusCircle size={16} />
          Report Infraction
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Conduct Incident Ledger</h3>
        <div className="space-y-4">
          {!loading && infractions.length === 0 ? (
            <div className="py-12 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
              No conduct infractions or disciplinary logs registered.
            </div>
          ) : (
            infractions.map((inf) => (
              <div key={inf.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center border border-red-100 shrink-0">
                    <ShieldAlert size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400">{inf.case_code}</span>
                      <h4 className="text-sm font-bold text-slate-800">{inf.employee_name}</h4>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-semibold">Incident: <span className="text-slate-700 font-bold">"{inf.incident}"</span></p>
                    <p className="text-[10px] text-slate-400 font-medium mt-1">Action: {inf.action_taken} • {fmtDate(inf.incident_date)}</p>
                  </div>
                </div>

                <select
                  value={inf.status}
                  onChange={(e) => handleStatusChange(inf.id, e.target.value)}
                  className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-full border cursor-pointer focus:outline-none ${
                    inf.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : inf.status === 'Under Review' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-amber-50 text-amber-600 border-amber-200'
                  }`}
                >
                  <option value="Open">Open</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Report Conduct Infraction</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Employee Name *</label>
                <input type="text" value={form.employee_name} onChange={(e) => setForm({ ...form, employee_name: e.target.value })} placeholder="Full name of employee" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Incident Details *</label>
                <textarea rows={3} value={form.incident} onChange={(e) => setForm({ ...form, incident: e.target.value })} placeholder="Describe the infraction or policy violation..." className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Action Taken *</label>
                  <input type="text" value={form.action_taken} onChange={(e) => setForm({ ...form, action_taken: e.target.value })} placeholder="e.g. Verbal Warning / NTE" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Date</label>
                  <input type="date" value={form.incident_date} onChange={(e) => setForm({ ...form, incident_date: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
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

export default HrDisciplinary;
