import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { BarChart2, Calendar, FileText, Send, PlusCircle, X } from 'lucide-react';

const CustodianReports = () => {
  const { API_BASE_URL } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    report_date: new Date().toISOString().split('T')[0]
  });

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/custodian/reports`);
      if (res.data?.success) setReports(res.data.reports || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/custodian/reports`, form);
      setForm({ title: '', description: '', report_date: new Date().toISOString().split('T')[0] });
      setShowModal(false);
      fetchReports();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to create audit report.');
    }
  };

  const handleDispatchReport = async (id, title) => {
    try {
      await axios.post(`${API_BASE_URL}/custodian/reports/${id}/dispatch`);
      alert(`Audit report "${title}" dispatched to School Administration.`);
      fetchReports();
    } catch (err) {
      alert('Failed to dispatch report.');
    }
  };

  const fmtDate = (d) => (!d ? '' : new Date(d).toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <BarChart2 className="text-blue-600" size={30} />
            Facilities Audit & Reports
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Generate structural condition audits and dispatch replacement files directly to School Administration.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle size={16} /> New Audit Report
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Institutional Audits Directory</h3>

        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-200 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 shrink-0">
                  <FileText size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400">{r.report_code}</span>
                    <h4 className="text-sm font-bold text-slate-800">{r.title}</h4>
                  </div>
                  <p className="text-slate-400 text-xs font-semibold mt-1">{r.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Date Logged</p>
                  <p className="text-xs font-bold text-slate-600 mt-0.5 flex items-center gap-1">
                    <Calendar size={12} className="text-slate-400" /> {fmtDate(r.report_date)}
                  </p>
                </div>

                {r.dispatched ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                    Sent to Admin
                  </span>
                ) : (
                  <button
                    onClick={() => handleDispatchReport(r.id, r.title)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                  >
                    <Send size={10} /> Send to Admin
                  </button>
                )}
              </div>
            </div>
          ))}
          {!loading && reports.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No facility audit reports logged yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Create Facilities Audit Report</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Report Title *</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Gymnasium Structural Audit" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Findings / Summary</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Summarize inspection findings and recommendations..." className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Audit Date</label>
                <input type="date" value={form.report_date} onChange={(e) => setForm({ ...form, report_date: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Report</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustodianReports;
