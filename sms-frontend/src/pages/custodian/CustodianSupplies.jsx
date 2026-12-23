import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Package, Send, PlusCircle, X } from 'lucide-react';

const CustodianSupplies = () => {
  const { API_BASE_URL } = useAuth();
  const [supplies, setSupplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    stock: 10,
    unit: 'Boxes',
    threshold: 10
  });

  const fetchSupplies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/custodian/supplies`);
      if (res.data?.success) setSupplies(res.data.supplies || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchSupplies();
  }, [fetchSupplies]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/custodian/supplies`, form);
      setForm({ name: '', stock: 10, unit: 'Boxes', threshold: 10 });
      setShowModal(false);
      fetchSupplies();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to add supply item.');
    }
  };

  const handleProcureRequest = async (id, name) => {
    try {
      await axios.post(`${API_BASE_URL}/custodian/supplies/${id}/procure`);
      alert(`Purchase request for "${name}" sent to Finance / Cashier.`);
      fetchSupplies();
    } catch (err) {
      alert('Failed to send purchase request.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Package className="text-blue-600" size={30} />
            Office & Classroom Supplies Stocks
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Audit consumable stock quantities, check threshold levels, and trigger purchase requests to Finance.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle size={16} /> Add Supply Item
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Stock Ledger</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Supply Code</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Item Description</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Stock</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Safety Threshold</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Procurement Actions</th>
              </tr>
            </thead>
            <tbody>
              {supplies.map((s) => {
                const lowStock = s.stock < s.threshold;
                return (
                  <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 pr-4">
                      <span className="text-xs font-mono font-bold text-slate-400">{s.supply_code}</span>
                    </td>
                    <td className="py-4 pr-4">
                      <p className="text-sm font-bold text-slate-700">{s.name}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <span className={`text-xs font-bold ${lowStock ? 'text-red-500' : 'text-slate-600'}`}>{s.stock} {s.unit}</span>
                      {lowStock && <span className="text-[9px] text-red-500 font-bold block mt-0.5">Reorder point reached</span>}
                    </td>
                    <td className="py-4 pr-4">
                      <span className="text-xs font-semibold text-slate-500">{s.threshold} {s.unit}</span>
                    </td>
                    <td className="py-4">
                      {s.request_sent ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
                          Sent to Finance
                        </span>
                      ) : (
                        <button
                          onClick={() => handleProcureRequest(s.id, s.name)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                        >
                          <Send size={10} /> Purchase Request
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!loading && supplies.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-400 font-semibold">No supply items recorded yet.</td>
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
              <h3 className="text-lg font-black text-slate-800">Add Supply Stock</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Supply Name *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Whiteboard Markers" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Stock</label>
                  <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Unit</label>
                  <input type="text" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="Boxes" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Threshold</label>
                  <input type="number" min="1" value={form.threshold} onChange={(e) => setForm({ ...form, threshold: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Supply</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustodianSupplies;
