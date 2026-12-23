import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Calendar, PlusCircle, Trash2, X } from 'lucide-react';

const HrTraining = () => {
  const { API_BASE_URL } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    title: '',
    training_date: new Date().toISOString().split('T')[0],
    participants: '',
    facilitator: '',
    status: 'Scheduled'
  });

  const fetchTraining = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/hr/training`);
      if (res.data?.success) setCourses(res.data.courses || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchTraining();
  }, [fetchTraining]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/hr/training`, form);
      setForm({ title: '', training_date: new Date().toISOString().split('T')[0], participants: '', facilitator: '', status: 'Scheduled' });
      setShowModal(false);
      fetchTraining();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to schedule training.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`${API_BASE_URL}/hr/training/${id}`, { status });
      fetchTraining();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this training session?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/hr/training/${id}`);
      fetchTraining();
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
            <BookOpen className="text-blue-600" size={30} />
            Training & Staff Seminars
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Configure professional seminars, register employees for LMS onboarding courses, and track compliance.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle size={16} /> Schedule Seminar
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Development Program Schedule</h3>
        <div className="space-y-4">
          {courses.map((c) => (
            <div key={c.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-200 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 shrink-0">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{c.title}</h4>
                  <p className="text-slate-400 text-xs font-semibold mt-1">
                    Participants: {c.participants} {c.facilitator ? `• Facilitator: ${c.facilitator}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Seminar Date</p>
                  <p className="text-xs font-bold text-slate-600 flex items-center gap-1 mt-0.5">
                    <Calendar size={12} className="text-slate-400" /> {fmtDate(c.training_date)}
                  </p>
                </div>

                <select
                  value={c.status}
                  onChange={(e) => handleStatusChange(c.id, e.target.value)}
                  className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border cursor-pointer focus:outline-none ${
                    c.status === 'Completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : c.status === 'Active' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-amber-50 text-amber-600 border-amber-200'
                  }`}
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>

                <button
                  onClick={() => handleDelete(c.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
          {!loading && courses.length === 0 && (
            <p className="text-sm text-slate-400 font-medium text-center py-8">No training seminars scheduled yet.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Schedule Staff Training</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Seminar / Course Title *</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Faculty LMS Onboarding Seminar" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Date *</label>
                  <input type="date" value={form.training_date} onChange={(e) => setForm({ ...form, training_date: e.target.value })} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Facilitator</label>
                  <input type="text" value={form.facilitator} onChange={(e) => setForm({ ...form, facilitator: e.target.value })} placeholder="Speaker / Lead" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">Target Participants *</label>
                <input type="text" value={form.participants} onChange={(e) => setForm({ ...form, participants: e.target.value })} placeholder="e.g. 12 Teachers / All Staff" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">Save Seminar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HrTraining;
