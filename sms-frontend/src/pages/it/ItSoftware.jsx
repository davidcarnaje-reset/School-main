import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Layers, ShieldCheck, PlusCircle, Trash2, X } from 'lucide-react';

const ItSoftware = () => {
  const { API_BASE_URL, user } = useAuth();
  const [software, setSoftware] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'Operating System',
    license_key: '',
    seats_total: 10,
    seats_used: 0,
    status: 'Active'
  });

  const fetchSoftware = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/software`);
      if (res.data?.success) {
        setSoftware(res.data.software || []);
      }
    } catch (err) {
      console.error('Error loading software licenses:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchSoftware();
  }, [fetchSoftware]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/it/software`, { ...form, user_id: user?.id });
      setForm({ name: '', category: 'Operating System', license_key: '', seats_total: 10, seats_used: 0, status: 'Active' });
      setShowModal(false);
      fetchSoftware();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to add software license.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this software license entry?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/it/software/${id}`);
      fetchSoftware();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Layers className="text-blue-600" size={30} />
            Software Licensing & Catalog
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Manage institutional operating systems, developer licenses, security licenses, and active seat counts.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <PlusCircle size={16} />
          Add Software License
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Software Item</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">License Key / Access</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Seat Activations</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {software.map((sw) => (
                <tr key={sw.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 pr-4">
                    <p className="text-sm font-bold text-slate-700">{sw.name}</p>
                    <span className="text-[10px] font-mono text-slate-400">{sw.software_code}</span>
                  </td>
                  <td className="py-4 pr-4">
                    <span className="text-xs font-semibold text-slate-500">{sw.category}</span>
                  </td>
                  <td className="py-4 pr-4">
                    <span className="text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">{sw.license_key}</span>
                  </td>
                  <td className="py-4 pr-4">
                    <span className="text-xs font-semibold text-slate-600">{sw.seats_used} / {sw.seats_total} Seats</span>
                  </td>
                  <td className="py-4 pr-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      sw.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : sw.status === 'Expiring Soon' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                    }`}>
                      <ShieldCheck size={12} />
                      {sw.status}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => handleDelete(sw.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && software.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-400 font-semibold">
                    No software licenses registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Add Software License</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Software Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Microsoft 365 Education"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="Operating System">Operating System</option>
                  <option value="Productivity Suite">Productivity Suite</option>
                  <option value="Security Endpoint Protection">Security Endpoint Protection</option>
                  <option value="Design Tools Suite">Design Tools Suite</option>
                  <option value="Database / Dev Tools">Database / Dev Tools</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">License Key / Portal Access</label>
                <input
                  type="text"
                  value={form.license_key}
                  onChange={(e) => setForm({ ...form, license_key: e.target.value })}
                  placeholder="e.g. XXXXX-XXXXX-XXXXX"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Seats Used</label>
                  <input
                    type="number"
                    min="0"
                    value={form.seats_used}
                    onChange={(e) => setForm({ ...form, seats_used: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Total Seats</label>
                  <input
                    type="number"
                    min="1"
                    value={form.seats_total}
                    onChange={(e) => setForm({ ...form, seats_total: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save License</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItSoftware;
