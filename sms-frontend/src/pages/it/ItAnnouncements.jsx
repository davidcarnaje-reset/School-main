import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Megaphone, PlusCircle, AlertCircle, Trash2, X } from 'lucide-react';

const ItAnnouncements = () => {
  const { API_BASE_URL, user } = useAuth();
  const [bulletins, setBulletins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    title: '',
    content: '',
    alert_type: 'notice'
  });

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/announcements`);
      if (res.data?.success) {
        setBulletins(res.data.bulletins || []);
      }
    } catch (err) {
      console.error('Error loading IT announcements:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/it/announcements`, {
        ...form,
        posted_by: user?.full_name || 'IT Department',
        user_id: user?.id
      });
      setForm({ title: '', content: '', alert_type: 'notice' });
      setShowModal(false);
      fetchAnnouncements();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to publish announcement.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this IT announcement?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/it/announcements/${id}`);
      fetchAnnouncements();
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
            <Megaphone className="text-blue-600" size={30} />
            IT Announcements & Alerts
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Broadcast system maintenance schedules, outage updates, and security notices to staff and students.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <PlusCircle size={16} />
          Publish Announcement
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-6">Active Bulletins</h3>
        <div className="space-y-6">
          {bulletins.map((b) => (
            <div key={b.id} className="p-6 border border-slate-100 rounded-3xl bg-slate-50/50 flex items-start gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border shadow-inner ${
                b.alert_type === 'outage' ? 'bg-red-50 text-red-500 border-red-100' : b.alert_type === 'maintenance' ? 'bg-amber-50 text-amber-500 border-amber-100' : 'bg-blue-50 text-blue-500 border-blue-100'
              }`}>
                <AlertCircle size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-4 flex-wrap">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{b.alert_type} • Posted by {b.posted_by}</span>
                    <h4 className="text-base font-black text-slate-800 tracking-tight leading-tight mt-0.5">{b.title}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 font-mono bg-white border border-slate-100 px-2.5 py-1 rounded-full">{fmtDate(b.created_at)}</span>
                    <button
                      onClick={() => handleDelete(b.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <p className="text-slate-600 text-sm font-medium mt-2 leading-relaxed">{b.content}</p>
              </div>
            </div>
          ))}
          {!loading && bulletins.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No active IT announcements.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Publish IT Announcement</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Alert Type</label>
                <select
                  value={form.alert_type}
                  onChange={(e) => setForm({ ...form, alert_type: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="notice">General Notice</option>
                  <option value="maintenance">Scheduled Maintenance</option>
                  <option value="outage">Service Outage</option>
                  <option value="security">Security Advisory</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Scheduled LMS System Upgrade"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Message Content *</label>
                <textarea
                  rows={4}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Provide details, affected systems, and timeframe..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Publish</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItAnnouncements;
