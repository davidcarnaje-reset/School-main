import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Trash2, ShieldAlert, PlusCircle, CheckCircle2, X } from 'lucide-react';

const CustodianDisposal = () => {
  const { API_BASE_URL } = useAuth();
  const [obsolete, setObsolete] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    item_name: '',
    reason: '',
    disposal_date: new Date().toISOString().split('T')[0],
    action_type: 'E-waste disposal'
  });

  const fetchDisposals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/custodian/disposal`);
      if (res.data?.success) setObsolete(res.data.obsolete || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchDisposals();
  }, [fetchDisposals]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/custodian/disposal`, form);
      setForm({ item_name: '', reason: '', disposal_date: new Date().toISOString().split('T')[0], action_type: 'E-waste disposal' });
      setShowModal(false);
      fetchDisposals();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to add disposal record.');
    }
  };

  const handleComplete = async (id) => {
    try {
      await axios.put(`${API_BASE_URL}/custodian/disposal/${id}/complete`);
      fetchDisposals();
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
            <Trash2 className="text-blue-600" size={30} />
            Disposal & Obsolete Management
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Review obsolete inventory items, track e-waste disposal steps, and log auction schedules.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle size={16} /> Log Obsolete Item
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Disposal Ledger</h3>
        <div className="space-y-4">
          {obsolete.map((o) => (
            <div key={o.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center border border-red-100 shrink-0">
                  <Trash2 size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{o.item_name}</h4>
                  <p className="text-slate-400 text-xs font-semibold mt-1">Reason: "{o.reason}"</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Disposal Date</p>
                  <p className="text-xs font-bold text-slate-600 mt-0.5">{fmtDate(o.disposal_date)}</p>
                </div>

                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                  o.status === 'Disposed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
                }`}>
                  <ShieldAlert size={12} />
                  {o.action_type} ({o.status})
                </span>

                {o.status !== 'Disposed' && (
                  <button
                    onClick={() => handleComplete(o.id)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 size={12} /> Mark Disposed
                  </button>
                )}
              </div>
            </div>
          ))}
          {!loading && obsolete.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No obsolete items in disposal queue.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Log Item for Disposal</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Item Name & Quantity *</label>
                <input type="text" value={form.item_name} onChange={(e) => setForm({ ...form, item_name: e.target.value })} placeholder="e.g. Old CRT Monitors (10 units)" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Reason *</label>
                <input type="text" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="e.g. Obsolete / Non-functional" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Action Type</label>
                  <select value={form.action_type} onChange={(e) => setForm({ ...form, action_type: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                    <option value="E-waste disposal">E-waste disposal</option>
                    <option value="Auction / Scrap">Auction / Scrap</option>
                    <option value="Recycling">Recycling</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Scheduled Date</label>
                  <input type="date" value={form.disposal_date} onChange={(e) => setForm({ ...form, disposal_date: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustodianDisposal;
