import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Calendar, CheckCircle2, Laptop, PlusCircle, X } from 'lucide-react';

const CustodianBorrowing = () => {
  const { API_BASE_URL } = useAuth();
  const [borrowed, setBorrowed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    asset_name: '',
    staff_name: '',
    borrowed_date: new Date().toISOString().split('T')[0],
    expected_return: ''
  });

  const fetchBorrowing = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/custodian/borrowing`);
      if (res.data?.success) setBorrowed(res.data.borrowed || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchBorrowing();
  }, [fetchBorrowing]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/custodian/borrowing`, form);
      setForm({ asset_name: '', staff_name: '', borrowed_date: new Date().toISOString().split('T')[0], expected_return: '' });
      setShowModal(false);
      fetchBorrowing();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to save borrowing log.');
    }
  };

  const handleMarkReturned = async (id) => {
    try {
      await axios.put(`${API_BASE_URL}/custodian/borrowing/${id}`, { status: 'Returned' });
      fetchBorrowing();
    } catch (err) {
      console.error(err);
    }
  };

  const fmtDate = (d) => (!d ? 'N/A' : new Date(d).toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Laptop className="text-blue-600" size={30} />
            Equipment Borrowing Logs
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Track temporary release of extension cords, projectors, and audio accessories to teachers.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle size={16} /> New Borrowing Log
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Release Audit Queue</h3>
        <div className="space-y-4">
          {borrowed.map((b) => (
            <div key={b.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-200 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 shrink-0">
                  <Laptop size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400">{b.borrow_code}</span>
                    <h4 className="text-sm font-bold text-slate-800">{b.asset_name}</h4>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">Borrower: <span className="text-slate-800 font-bold">{b.staff_name}</span> • {fmtDate(b.borrowed_date)}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Return Target</p>
                  <p className="text-xs font-bold text-slate-600 flex items-center gap-1 mt-0.5">
                    <Calendar size={12} className="text-slate-400" /> {fmtDate(b.expected_return)}
                  </p>
                </div>

                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${b.status === 'Returned' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${b.status === 'Returned' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                  {b.status}
                </span>

                {b.status !== 'Returned' && (
                  <button
                    onClick={() => handleMarkReturned(b.id)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 size={12} /> Mark Returned
                  </button>
                )}
              </div>
            </div>
          ))}
          {!loading && borrowed.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No borrowing logs recorded yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Log Equipment Borrowing</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Equipment / Asset *</label>
                <input type="text" value={form.asset_name} onChange={(e) => setForm({ ...form, asset_name: e.target.value })} placeholder="e.g. Epson Projector (AST-201)" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Staff / Borrower *</label>
                <input type="text" value={form.staff_name} onChange={(e) => setForm({ ...form, staff_name: e.target.value })} placeholder="e.g. Prof. Lopez (Science Dept)" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Borrowed Date</label>
                  <input type="date" value={form.borrowed_date} onChange={(e) => setForm({ ...form, borrowed_date: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Return Target</label>
                  <input type="date" value={form.expected_return} onChange={(e) => setForm({ ...form, expected_return: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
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

export default CustodianBorrowing;
