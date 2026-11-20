import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Laptop, PlusCircle, Calendar, CheckCircle, X } from 'lucide-react';

const ItBorrowing = () => {
  const { API_BASE_URL, user } = useAuth();
  const [borrowers, setBorrowers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    asset_name: '',
    borrower_name: '',
    department: '',
    borrowed_date: new Date().toISOString().split('T')[0],
    expected_return: ''
  });

  const fetchBorrowing = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/borrowing`);
      if (res.data?.success) {
        setBorrowers(res.data.borrowers || []);
      }
    } catch (err) {
      console.error('Error loading borrowing logs:', err);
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
      await axios.post(`${API_BASE_URL}/it/borrowing`, { ...form, user_id: user?.id });
      setForm({
        asset_name: '',
        borrower_name: '',
        department: '',
        borrowed_date: new Date().toISOString().split('T')[0],
        expected_return: ''
      });
      setShowModal(false);
      fetchBorrowing();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to save borrowing log.');
    }
  };

  const handleMarkReturned = async (id) => {
    try {
      await axios.put(`${API_BASE_URL}/it/borrowing/${id}`, { status: 'Returned', user_id: user?.id });
      fetchBorrowing();
    } catch (err) {
      console.error(err);
    }
  };

  const fmtDate = (d) => {
    if (!d) return 'N/A';
    return new Date(d).toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Laptop className="text-blue-600" size={30} />
            Asset Borrowing & Requests
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Monitor release logs and return schedules for faculty laptops and projectors.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <PlusCircle size={16} />
          New Borrowing Log
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Device Release Queue</h3>
        <div className="space-y-4">
          {borrowers.map((b) => (
            <div key={b.id} className="p-4 border border-slate-100 hover:border-slate-200 bg-slate-50/50 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-all">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 shrink-0">
                  <Laptop size={18} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black text-slate-400 font-mono">{b.borrow_code}</span>
                    <span className="text-xs font-bold text-slate-700">{b.asset_name}</span>
                  </div>
                  <p className="text-slate-500 text-xs font-semibold mt-1">
                    Borrower: <span className="text-slate-800 font-bold">{b.borrower_name}</span>
                    {b.department ? ` (${b.department})` : ''}
                  </p>
                  <p className="text-[10px] font-medium text-slate-400 mt-0.5">Borrowed on: {fmtDate(b.borrowed_date)}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Expected Return</p>
                  <p className="text-xs font-bold text-slate-600 flex items-center gap-1 mt-0.5">
                    <Calendar size={12} className="text-slate-400" /> {fmtDate(b.expected_return)}
                  </p>
                </div>

                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${b.status === 'Returned' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${b.status === 'Returned' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                  {b.status}
                </span>

                {b.status !== 'Returned' && (
                  <button
                    onClick={() => handleMarkReturned(b.id)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black flex items-center gap-1 shadow-sm cursor-pointer"
                  >
                    <CheckCircle size={12} /> Mark Returned
                  </button>
                )}
              </div>
            </div>
          ))}
          {!loading && borrowers.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No borrowing records yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Log Device Borrowing</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Asset / Device Name *</label>
                <input
                  type="text"
                  value={form.asset_name}
                  onChange={(e) => setForm({ ...form, asset_name: e.target.value })}
                  placeholder="e.g. Lenovo ThinkPad L14 (#042)"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Borrower Name *</label>
                  <input
                    type="text"
                    value={form.borrower_name}
                    onChange={(e) => setForm({ ...form, borrower_name: e.target.value })}
                    placeholder="e.g. Prof. Del Rosario"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Department</label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="e.g. Academics / Registrar"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Date Borrowed</label>
                  <input
                    type="date"
                    value={form.borrowed_date}
                    onChange={(e) => setForm({ ...form, borrowed_date: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Expected Return</label>
                  <input
                    type="date"
                    value={form.expected_return}
                    onChange={(e) => setForm({ ...form, expected_return: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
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

export default ItBorrowing;
