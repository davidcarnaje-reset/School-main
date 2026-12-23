import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { HelpCircle, PlusCircle, CheckCircle2, X } from 'lucide-react';

const CustodianLostFound = () => {
  const { API_BASE_URL } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    item_name: '',
    location: '',
    found_date: new Date().toISOString().split('T')[0]
  });

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/custodian/lost-found`);
      if (res.data?.success) setItems(res.data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/custodian/lost-found`, form);
      setForm({ item_name: '', location: '', found_date: new Date().toISOString().split('T')[0] });
      setShowModal(false);
      fetchItems();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to log found item.');
    }
  };

  const handleClaim = async (id) => {
    const claimedBy = window.prompt('Enter name of claimant:');
    if (!claimedBy) return;
    try {
      await axios.put(`${API_BASE_URL}/custodian/lost-found/${id}/claim`, { claimed_by: claimedBy });
      fetchItems();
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
            <HelpCircle className="text-blue-600" size={30} />
            Lost & Found Registry
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Log lost items, search descriptions, and process claim signatures.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <PlusCircle size={16} />
          Report Found Item
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Logged Items Queue</h3>
        <div className="space-y-4">
          {items.map((i) => (
            <div key={i.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 shrink-0">
                  <HelpCircle size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400">{i.item_code}</span>
                    <h4 className="text-sm font-bold text-slate-800">{i.item_name}</h4>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">
                    Found at: <span className="text-slate-800 font-bold">{i.location}</span>
                    {i.claimed_by ? ` • Claimed by: ${i.claimed_by}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-slate-500">{fmtDate(i.found_date)}</span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${i.status === 'Claimed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                  {i.status}
                </span>
                {i.status !== 'Claimed' && (
                  <button
                    onClick={() => handleClaim(i.id)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 size={12} /> Mark Claimed
                  </button>
                )}
              </div>
            </div>
          ))}
          {!loading && items.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No lost & found items logged yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Report Found Item</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Item Description *</label>
                <input type="text" value={form.item_name} onChange={(e) => setForm({ ...form, item_name: e.target.value })} placeholder="e.g. Casio Scientific Calculator" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Location Found *</label>
                  <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Room 302 Desk" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Date Found</label>
                  <input type="date" value={form.found_date} onChange={(e) => setForm({ ...form, found_date: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustodianLostFound;
