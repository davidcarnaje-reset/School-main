import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Activity, Globe, Wifi, Server, PlusCircle, RefreshCw, Trash2, X } from 'lucide-react';

const ItNetwork = () => {
  const { API_BASE_URL } = useAuth();
  const [nodes, setNodes] = useState([]);
  const [dbPingMs, setDbPingMs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    node_type: 'Gateway',
    ip_address: '',
    bandwidth: '100 Mbps',
    status: 'Active'
  });

  const fetchNetwork = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/network`);
      if (res.data?.success) {
        setNodes(res.data.nodes || []);
        setDbPingMs(res.data.dbPingMs ?? 0);
      }
    } catch (err) {
      console.error('Error loading network nodes:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchNetwork();
  }, [fetchNetwork]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/it/network`, form);
      setForm({ name: '', node_type: 'Gateway', ip_address: '', bandwidth: '100 Mbps', status: 'Active' });
      setShowModal(false);
      fetchNetwork();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to add network node.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`${API_BASE_URL}/it/network/${id}`, { status });
      fetchNetwork();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this network node?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/it/network/${id}`);
      fetchNetwork();
    } catch (err) {
      console.error(err);
    }
  };

  const activeCount = nodes.filter((n) => n.status === 'Active').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Activity className="text-blue-600" size={30} />
            Network Monitoring & Gateways
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Real-time gateway pings, wireless access points status, and ISP load metrics.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchNetwork}
            className="px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-2xl text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Ping Check
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle size={15} />
            Add Node
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-100 shrink-0">
            <Wifi size={22} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Active Nodes</p>
            <h3 className="text-xl font-black text-slate-800 mt-0.5">{activeCount} / {nodes.length} Online</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 shrink-0">
            <Globe size={22} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Cloud DB Gateway Latency</p>
            <h3 className="text-xl font-black text-slate-800 mt-0.5">{dbPingMs} ms</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-500 flex items-center justify-center border border-violet-100 shrink-0">
            <Server size={22} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Registered Gateways</p>
            <h3 className="text-xl font-black text-slate-800 mt-0.5">{nodes.length} Endpoints</h3>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Core Gateway Terminals</h3>
        <div className="space-y-4">
          {nodes.map((net) => (
            <div key={net.id} className="p-4 border border-slate-100 hover:border-slate-200 bg-slate-50/50 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-all">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">{net.node_type}</span>
                  <h4 className="text-sm font-bold text-slate-800">{net.name}</h4>
                  {net.ip_address && <span className="text-xs font-mono text-slate-400">({net.ip_address})</span>}
                </div>
                <p className="text-slate-400 text-xs font-semibold mt-1">Latency: <span className="text-slate-700 font-mono">{net.ping_ms ?? 0}ms</span></p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Bandwidth Load</p>
                  <p className="text-xs font-black text-slate-700 mt-0.5">{net.bandwidth}</p>
                </div>

                <select
                  value={net.status}
                  onChange={(e) => handleStatusChange(net.id, e.target.value)}
                  className={`text-[11px] font-black uppercase px-3 py-1 rounded-full border cursor-pointer focus:outline-none ${
                    net.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : net.status === 'Standby' ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  <option value="Active">Active</option>
                  <option value="Standby">Standby</option>
                  <option value="Degraded">Degraded</option>
                  <option value="Offline">Offline</option>
                </select>

                <button
                  onClick={() => handleDelete(net.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
          {!loading && nodes.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No network gateways registered yet. Click "Add Node" to monitor one.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Register Network Node</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Node Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Primary Gateway Router"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Node Type</label>
                  <select
                    value={form.node_type}
                    onChange={(e) => setForm({ ...form, node_type: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  >
                    <option value="Gateway">Gateway</option>
                    <option value="ISP">ISP Line</option>
                    <option value="Access Point">Access Point</option>
                    <option value="Server">Server</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">IP Address</label>
                  <input
                    type="text"
                    value={form.ip_address}
                    onChange={(e) => setForm({ ...form, ip_address: e.target.value })}
                    placeholder="192.168.1.1"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Bandwidth Capacity</label>
                <input
                  type="text"
                  value={form.bandwidth}
                  onChange={(e) => setForm({ ...form, bandwidth: e.target.value })}
                  placeholder="e.g. 500 Mbps"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Node</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItNetwork;
