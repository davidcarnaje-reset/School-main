import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Wrench, CheckCircle, ArrowRight, PlusCircle, X } from 'lucide-react';

const CustodianMaintenance = () => {
  const { API_BASE_URL, user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    item_name: '',
    item_type: 'Furniture',
    issue: '',
    reported_by: user?.full_name || ''
  });

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/custodian/maintenance`);
      if (res.data?.success) setRequests(res.data.requests || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/custodian/maintenance`, form);
      setForm({ item_name: '', item_type: 'Furniture', issue: '', reported_by: user?.full_name || '' });
      setShowModal(false);
      fetchRequests();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to log repair request.');
    }
  };

  const handleForwardToIt = async (id) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/custodian/maintenance/${id}/forward-it`);
      if (res.data?.success) {
        alert(`Forwarded to IT Support Queue (Ticket ${res.data.ticket_code})!`);
        fetchRequests();
      }
    } catch (err) {
      alert('Failed to forward to IT.');
    }
  };

  const handleResolve = async (id) => {
    try {
      await axios.put(`${API_BASE_URL}/custodian/maintenance/${id}/resolve`);
      fetchRequests();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Wrench className="text-blue-600" size={30} />
            Maintenance & Repair Requests
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Review broken facility reports from staff, resolve desk repairs, and dispatch computing faults to IT.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle size={16} /> Log Repair Request
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Active Repair Reports</h3>
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-colors hover:border-slate-200">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 shrink-0">
                  <Wrench size={18} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400">{r.request_code}</span>
                    <h4 className="text-sm font-bold text-slate-800">{r.item_name} <span className="text-xs font-semibold text-slate-400">({r.item_type})</span></h4>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">Reported by: <span className="text-slate-800 font-bold">{r.reported_by}</span></p>
                  <p className="text-[11px] text-slate-400 font-medium mt-1 leading-normal">Issue Details: "{r.issue}"</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  r.status === 'Resolved'
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                    : r.forwarded_to_it
                    ? 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                    : 'bg-amber-50 text-amber-600 border border-amber-100'
                }`}>
                  {r.status}
                </span>

                {r.item_type?.toLowerCase() === 'it hardware' && !r.forwarded_to_it && r.status !== 'Resolved' && (
                  <button
                    onClick={() => handleForwardToIt(r.id)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                  >
                    Forward to IT <ArrowRight size={12} />
                  </button>
                )}

                {r.status !== 'Resolved' && (
                  <button
                    onClick={() => handleResolve(r.id)}
                    className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-sm cursor-pointer"
                  >
                    <CheckCircle size={12} /> Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
          {!loading && requests.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No repair requests logged yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Log Repair Request</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Item / Facility *</label>
                <input type="text" value={form.item_name} onChange={(e) => setForm({ ...form, item_name: e.target.value })} placeholder="e.g. Dell OptiPlex 3090 / Wooden Desks" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Category</label>
                  <select value={form.item_type} onChange={(e) => setForm({ ...form, item_type: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                    <option value="Furniture">Furniture</option>
                    <option value="IT Hardware">IT Hardware</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Facility">Facility</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Reported By</label>
                  <input type="text" value={form.reported_by} onChange={(e) => setForm({ ...form, reported_by: e.target.value })} placeholder="Staff name" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Issue Description *</label>
                <textarea rows={3} value={form.issue} onChange={(e) => setForm({ ...form, issue: e.target.value })} placeholder="Describe the damage or fault..." className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustodianMaintenance;
