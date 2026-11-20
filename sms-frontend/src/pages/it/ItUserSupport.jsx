import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { HelpCircle, CheckCircle, Clock, PlusCircle, X } from 'lucide-react';

const ItUserSupport = () => {
  const { API_BASE_URL } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    requester_name: '',
    requester_email: '',
    request_type: 'Account Recovery',
    description: ''
  });

  const fetchSupport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/support`);
      if (res.data?.success) {
        setRequests(res.data.requests || []);
      }
    } catch (err) {
      console.error('Error loading user support:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchSupport();
  }, [fetchSupport]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/it/support`, form);
      setForm({ requester_name: '', requester_email: '', request_type: 'Account Recovery', description: '' });
      setShowModal(false);
      fetchSupport();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to log support inquiry.');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`${API_BASE_URL}/it/support/${id}`, { status });
      fetchSupport();
    } catch (err) {
      console.error(err);
    }
  };

  const fmtDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <HelpCircle className="text-blue-600" size={30} />
            User Support & Consultations
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Review questions, remote configurations requests, and accounts recovery queries.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle size={16} />
          Log User Inquiry
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Support Inquiries</h3>
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">{r.request_type}</span>
                  <h4 className="text-sm font-bold text-slate-800">
                    {r.requester_name} {r.requester_email ? <span className="text-xs font-semibold text-slate-400 font-mono">({r.requester_email})</span> : null}
                  </h4>
                </div>
                <p className="text-xs text-slate-600 mt-1.5 font-medium">{r.description}</p>
                <p className="text-[10px] text-slate-400 font-medium mt-1">Received on: {fmtDate(r.created_at)}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  r.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600' : r.status === 'In Progress' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {r.status === 'Resolved' ? <CheckCircle size={12} /> : <Clock size={12} />}
                  {r.status}
                </span>
                {r.status !== 'Resolved' && (
                  <button
                    onClick={() => handleStatusUpdate(r.id, 'Resolved')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))}
          {!loading && requests.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No user support inquiries logged yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Log User Support Inquiry</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Requester Name *</label>
                <input
                  type="text"
                  value={form.requester_name}
                  onChange={(e) => setForm({ ...form, requester_name: e.target.value })}
                  placeholder="e.g. Juan Dela Cruz (Faculty)"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Email</label>
                  <input
                    type="email"
                    value={form.requester_email}
                    onChange={(e) => setForm({ ...form, requester_email: e.target.value })}
                    placeholder="user@school.edu"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Inquiry Type</label>
                  <select
                    value={form.request_type}
                    onChange={(e) => setForm({ ...form, request_type: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  >
                    <option value="Account Recovery">Account Recovery</option>
                    <option value="Password Reset">Password Reset</option>
                    <option value="Software Access">Software Access</option>
                    <option value="Remote Config">Remote Config</option>
                    <option value="General Support">General Support</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Description *</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the consultation or recovery request..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Inquiry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItUserSupport;
