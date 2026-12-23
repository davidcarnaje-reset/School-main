import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Heart, PlusCircle, Trash2, X } from 'lucide-react';

const HrBenefits = () => {
  const { API_BASE_URL } = useAuth();
  const [benefits, setBenefits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    title: '',
    coverage: '',
    provider: '',
    status: 'Active'
  });

  const fetchBenefits = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/hr/benefits`);
      if (res.data?.success) setBenefits(res.data.benefits || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchBenefits();
  }, [fetchBenefits]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/hr/benefits`, form);
      setForm({ title: '', coverage: '', provider: '', status: 'Active' });
      setShowModal(false);
      fetchBenefits();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to add benefit policy.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`${API_BASE_URL}/hr/benefits/${id}`, { status });
      fetchBenefits();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this benefit policy?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/hr/benefits/${id}`);
      fetchBenefits();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Heart className="text-blue-600" size={30} />
            Employee Benefits & HMO
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Review SSS allocations, health insurance policies, and statutory contribution logs.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle size={16} /> Add Benefit Policy
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Benefits Policies List</h3>
        <div className="space-y-4">
          {benefits.map((b) => (
            <div key={b.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center border border-pink-100 shrink-0">
                  <Heart size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{b.title}</h4>
                  <p className="text-slate-400 text-xs font-semibold mt-1">
                    Coverage Scope: {b.coverage} {b.provider ? `• Provider: ${b.provider}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={b.status}
                  onChange={(e) => handleStatusChange(b.id, e.target.value)}
                  className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border cursor-pointer focus:outline-none ${
                    b.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-amber-50 text-amber-600 border-amber-200'
                  }`}
                >
                  <option value="Active">Active</option>
                  <option value="Pending Review">Pending Review</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
          {!loading && benefits.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No benefit policies added yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Add Benefit / HMO Policy</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Policy Title *</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Institutional Maxicare HMO Plan" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Coverage Scope *</label>
                <input type="text" value={form.coverage} onChange={(e) => setForm({ ...form, coverage: e.target.value })} placeholder="e.g. All Regular Faculty & Staff" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Provider (Optional)</label>
                <input type="text" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} placeholder="e.g. Maxicare / SSS / PhilHealth" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Policy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HrBenefits;
