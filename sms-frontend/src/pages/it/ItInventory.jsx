import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Package, PlusCircle, Search, Trash2, X } from 'lucide-react';

const ItInventory = () => {
  const { API_BASE_URL, user } = useAuth();
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    asset_code: '',
    name: '',
    asset_type: 'Network Hardware',
    serial_number: '',
    location: '',
    status: 'Operational'
  });

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/inventory`);
      if (res.data?.success) {
        setItems(res.data.items || []);
      }
    } catch (err) {
      console.error('Error loading IT inventory:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/it/inventory`, { ...form, user_id: user?.id });
      setForm({ asset_code: '', name: '', asset_type: 'Network Hardware', serial_number: '', location: '', status: 'Operational' });
      setShowModal(false);
      fetchInventory();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to register asset.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`${API_BASE_URL}/it/inventory/${id}`, { status });
      fetchInventory();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this asset from IT inventory?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/it/inventory/${id}`);
      fetchInventory();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredItems = items.filter((i) =>
    (i.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (i.asset_type || '').toLowerCase().includes(search.toLowerCase()) ||
    (i.asset_code || '').toLowerCase().includes(search.toLowerCase()) ||
    (i.location || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Package className="text-blue-600" size={30} />
            Hardware & Supply Inventory
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Track and manage network assets, servers, computers, and peripheral stocks.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <PlusCircle size={16} />
          Register New Asset
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 p-4 shadow-xl flex items-center gap-3">
        <Search className="text-slate-400" size={20} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by asset code, name, hardware type, or location..."
          className="w-full text-sm bg-transparent focus:outline-none placeholder-slate-400 font-medium text-slate-700"
        />
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Code</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Description Name</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Type</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Serial Number</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 pr-4">
                    <span className="text-xs font-mono font-bold text-slate-400">{item.asset_code}</span>
                  </td>
                  <td className="py-4 pr-4">
                    <p className="text-sm font-bold text-slate-700">{item.name}</p>
                  </td>
                  <td className="py-4 pr-4">
                    <span className="text-xs font-semibold text-slate-500">{item.asset_type}</span>
                  </td>
                  <td className="py-4 pr-4">
                    <span className="text-xs font-mono text-slate-500">{item.serial_number}</span>
                  </td>
                  <td className="py-4 pr-4">
                    <span className="text-xs font-semibold text-slate-600">{item.location}</span>
                  </td>
                  <td className="py-4 pr-4">
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      className={`text-[11px] font-black uppercase px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none ${
                        item.status === 'Operational'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : item.status === 'Under Repair'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <option value="Operational">Operational</option>
                      <option value="Under Repair">Under Repair</option>
                      <option value="Borrowed">Borrowed</option>
                      <option value="Retired">Retired</option>
                    </select>
                  </td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete Asset"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && filteredItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-400 font-semibold">
                    No hardware assets recorded yet. Click "Register New Asset" to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Register IT Hardware Asset</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Asset Code (Auto if blank)</label>
                  <input
                    type="text"
                    value={form.asset_code}
                    onChange={(e) => setForm({ ...form, asset_code: e.target.value })}
                    placeholder="e.g. EQ-1001"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Asset Type *</label>
                  <select
                    value={form.asset_type}
                    onChange={(e) => setForm({ ...form, asset_type: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  >
                    <option value="Network Hardware">Network Hardware</option>
                    <option value="Server Node">Server Node</option>
                    <option value="Laptop / Desktop">Laptop / Desktop</option>
                    <option value="Wireless AP">Wireless AP</option>
                    <option value="Printer / Scanner">Printer / Scanner</option>
                    <option value="Peripherals">Peripherals</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Asset Name / Model *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Dell PowerEdge R740 Server"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Serial Number</label>
                  <input
                    type="text"
                    value={form.serial_number}
                    onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
                    placeholder="e.g. SN-9081290"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Server Room A"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Asset</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItInventory;
