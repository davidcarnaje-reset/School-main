import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import {
  LifeBuoy,
  AlertTriangle,
  PlusCircle,
  CheckCircle,
  RefreshCw,
  X,
  Image as ImageIcon,
  Upload,
  Star,
  FileText
} from 'lucide-react';

const ROLE_LABELS = {
  teacher: 'Faculty',
  super_admin: 'Super Admin',
  admin: 'Admin',
  registrar: 'Registrar',
  cashier: 'Cashier',
  hr: 'HR',
  it: 'IT',
  school_admin: 'School Admin',
  custodian: 'Custodian',
  guidance: 'Guidance',
  nurse: 'Clinic / Nurse'
};

const ItHelpDesk = ({ mode = 'auto' }) => {
  const { API_BASE_URL, user } = useAuth();
  const isItOrAdmin = ['it', 'admin', 'super_admin'].includes(user?.role);
  const isManageOnly = mode === 'manage' || (mode === 'auto' && user?.role === 'it');

  const lockedRequesterLabel = useMemo(() => {
    const name = user?.full_name || user?.name || user?.username || 'Staff User';
    const roleLabel = ROLE_LABELS[user?.role] || (user?.role || 'Staff').toUpperCase();
    return `${name} (${roleLabel})`;
  }, [user]);

  const [tickets, setTickets] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('active'); // 'active' | 'history'
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  // Create Ticket Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('Hardware');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Ticket Detail / Status + Report Modal State
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [editStatus, setEditStatus] = useState('Open');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);

  // Rating State
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingHover, setRatingHover] = useState(0);
  const [ratingFeedback, setRatingFeedback] = useState('');
  const [savingRating, setSavingRating] = useState(false);

  // Photo Lightbox & Incident Modal
  const [previewImageUrl, setPreviewImageUrl] = useState(null);
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incTitle, setIncTitle] = useState('');
  const [incImpact, setIncImpact] = useState('Medium');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/tickets`);
      if (res.data?.success) {
        setTickets(res.data.tickets || []);
        setIncidents(res.data.incidents || []);
      }
    } catch (err) {
      console.error('Error fetching helpdesk data:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Photo size must be 5MB or less.');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('requester_name', lockedRequesterLabel);
      formData.append('requester_role', user?.role || 'staff');
      formData.append('category', category);
      formData.append('priority', priority);
      if (user?.id) formData.append('user_id', user.id);
      if (photoFile) formData.append('photo', photoFile);

      const res = await axios.post(`${API_BASE_URL}/it/tickets`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success) {
        setTitle('');
        setDescription('');
        clearPhoto();
        fetchData();
      }
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to submit ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const openTicketModal = (ticket) => {
    setSelectedTicket(ticket);
    setEditStatus(ticket.status || 'Open');
    setResolutionNotes(ticket.resolution_notes || '');
    setRatingValue(ticket.rating || 5);
    setRatingFeedback(ticket.rating_feedback || '');
  };

  const handleSaveTicketUpdate = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    if ((editStatus === 'Resolved' || editStatus === 'Closed') && !resolutionNotes.trim()) {
      alert('Please enter a detailed resolution report before resolving or closing this ticket.');
      return;
    }
    setSavingUpdate(true);
    try {
      await axios.put(`${API_BASE_URL}/it/tickets/${selectedTicket.id}`, {
        status: editStatus,
        resolution_notes: resolutionNotes.trim(),
        resolved_by: user?.full_name || user?.name || 'IT Support',
        user_id: user?.id
      });
      setSelectedTicket(null);
      fetchData();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to update ticket.');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setSavingRating(true);
    try {
      await axios.post(`${API_BASE_URL}/it/tickets/${selectedTicket.id}/rate`, {
        rating: ratingValue,
        rating_feedback: ratingFeedback.trim(),
        user_id: user?.id
      });
      setSelectedTicket(null);
      fetchData();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to submit rating.');
    } finally {
      setSavingRating(false);
    }
  };

  const handleCreateIncident = async (e) => {
    e.preventDefault();
    if (!incTitle.trim()) return;
    try {
      await axios.post(`${API_BASE_URL}/it/incidents`, {
        title: incTitle.trim(),
        impact: incImpact,
        status: 'Investigating',
        user_id: user?.id
      });
      setIncTitle('');
      setShowIncidentModal(false);
      fetchData();
    } catch (err) {
      alert('Failed to log incident.');
    }
  };

  const handleResolveIncident = async (id) => {
    try {
      await axios.put(`${API_BASE_URL}/it/incidents/${id}`, { status: 'Resolved' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const isClosedOrResolved = (st) => st === 'Resolved' || st === 'Closed';

  // Scope tickets: IT Manage view sees all; staff / My Tickets sees own tickets
  const scopedTickets = useMemo(() => {
    if (isManageOnly) return tickets;
    return tickets.filter(
      (t) =>
        (user?.id && String(t.requester_user_id) === String(user.id)) ||
        t.requester_name === lockedRequesterLabel
    );
  }, [tickets, isManageOnly, user, lockedRequesterLabel]);

  const activeTickets = useMemo(
    () =>
      scopedTickets.filter((t) => {
        if (!isClosedOrResolved(t.status)) return true;
        // Keep unrated resolved/closed tickets in requester's active view until rated
        return !isManageOnly && !t.rating;
      }),
    [scopedTickets, isManageOnly]
  );

  const historyTickets = useMemo(
    () => scopedTickets.filter((t) => isClosedOrResolved(t.status)),
    [scopedTickets]
  );

  const availableDepartments = useMemo(() => {
    const roles = Array.from(
      new Set(
        historyTickets.map((t) => ROLE_LABELS[t.requester_role] || (t.requester_role || 'Staff').toUpperCase())
      )
    );
    return roles.sort();
  }, [historyTickets]);

  const visibleTickets = useMemo(() => {
    const poolList = viewMode === 'history' ? historyTickets : activeTickets;
    return poolList.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && (t.category || 'General') !== categoryFilter) return false;
      if (viewMode === 'history' && departmentFilter !== 'All') {
        const deptLabel = ROLE_LABELS[t.requester_role] || (t.requester_role || 'Staff').toUpperCase();
        if (deptLabel !== departmentFilter) return false;
      }
      return true;
    });
  }, [viewMode, activeTickets, historyTickets, statusFilter, categoryFilter, departmentFilter]);

  const fmtDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <LifeBuoy className="text-blue-600" size={30} />
            {mode === 'submit' ? 'My Support Tickets' : 'Help Desk & Support Tickets'}
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            {isManageOnly
              ? 'Click any ticket to review details, log a resolution report, and update status.'
              : 'Submit IT support requests, track updates, and rate resolved tickets.'}
          </p>
        </div>
        <button
          onClick={fetchData}
          className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className={`grid grid-cols-1 ${isManageOnly ? '' : 'lg:grid-cols-3'} gap-8`}>
        <div className={`${isManageOnly ? '' : 'lg:col-span-2'} space-y-6`}>
          <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
            <div className="flex flex-col gap-4 mb-5">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl">
                  <button
                    onClick={() => { setViewMode('active'); setStatusFilter('All'); }}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      viewMode === 'active' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Active Queue ({activeTickets.length})
                  </button>
                  <button
                    onClick={() => { setViewMode('history'); setStatusFilter('All'); }}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      viewMode === 'history' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Closed / History ({historyTickets.length})
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(viewMode === 'history' ? ['All', 'Resolved', 'Closed'] : ['All', 'Open', 'In Progress']).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setStatusFilter(tab)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                        statusFilter === tab
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:outline-none focus:border-blue-500"
                >
                  <option value="All">All Categories</option>
                  <option value="Hardware">Hardware</option>
                  <option value="Network">Network / Wi-Fi</option>
                  <option value="Software">Software / Portal</option>
                  <option value="Account">Account / Access</option>
                  <option value="General">General</option>
                </select>

                {viewMode === 'history' && isManageOnly && (
                  <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:outline-none focus:border-blue-500"
                  >
                    <option value="All">All Departments / Users</option>
                    {availableDepartments.map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {visibleTickets.map((t) => {
                const canRate =
                  !isManageOnly &&
                  isClosedOrResolved(t.status) &&
                  !t.rating &&
                  ((user?.id && String(t.requester_user_id) === String(user.id)) ||
                    t.requester_name === lockedRequesterLabel);

                return (
                  <div
                    key={t.id}
                    onClick={() => openTicketModal(t)}
                    className="p-4 border border-slate-100 hover:border-blue-300 bg-slate-50/50 hover:bg-blue-50/20 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-all cursor-pointer group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-black text-slate-400 font-mono">{t.ticket_code}</span>
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                          t.priority === 'High' || t.priority === 'Critical'
                            ? 'bg-red-50 text-red-500'
                            : t.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-600'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {t.priority} Priority
                        </span>
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">{t.category || 'General'}</span>
                        {t.rating && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-600">
                            <Star size={10} className="fill-amber-400 text-amber-400" /> {t.rating}/5
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors mt-1.5">{t.title}</h4>
                      {t.description && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{t.description}</p>}
                      {t.resolution_notes && (
                        <p className="text-xs text-emerald-700 bg-emerald-50/80 border border-emerald-100 rounded-xl px-3 py-1.5 mt-2 font-medium flex items-start gap-1.5">
                          <FileText size={13} className="shrink-0 mt-0.5" />
                          <span><strong>IT Report:</strong> {t.resolution_notes}</span>
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 mt-2">
                        <p className="text-slate-400 text-xs font-semibold">
                          Requested by: <span className="text-slate-600 font-bold">{t.requester_name}</span> • {fmtDate(t.created_at)}
                        </p>
                        {t.attachment_url && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewImageUrl(`${API_BASE_URL}${t.attachment_url}`);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-black text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-lg cursor-pointer"
                          >
                            <ImageIcon size={12} /> View Photo
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        isClosedOrResolved(t.status)
                          ? 'bg-emerald-50 text-emerald-600'
                          : t.status === 'In Progress'
                          ? 'bg-blue-50 text-blue-600'
                          : 'bg-amber-50 text-amber-600'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          isClosedOrResolved(t.status)
                            ? 'bg-emerald-500'
                            : t.status === 'In Progress'
                            ? 'bg-blue-500'
                            : 'bg-amber-500'
                        }`}></span>
                        {t.status}
                      </span>

                      {canRate && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openTicketModal(t);
                          }}
                          className="px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-slate-900 rounded-xl text-[11px] font-black flex items-center gap-1 shadow-sm cursor-pointer"
                        >
                          <Star size={12} className="fill-slate-900" /> Rate Support
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {!loading && visibleTickets.length === 0 && (
                <div className="py-10 text-center text-sm text-slate-400 font-semibold">
                  No support tickets found in this view.
                </div>
              )}
            </div>
          </div>

          {isManageOnly && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-black text-slate-800 tracking-tight">Critical Infrastructure Incidents</h3>
                {isItOrAdmin && (
                  <button
                    onClick={() => setShowIncidentModal(true)}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <PlusCircle size={14} /> Log Incident
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {incidents.map((inc) => (
                  <div key={inc.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className={`shrink-0 mt-0.5 ${inc.impact === 'High' || inc.impact === 'Critical' ? 'text-red-500' : 'text-amber-500'}`} size={20} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-slate-400">{inc.incident_code}</span>
                          <span className="text-xs font-black text-slate-700">{inc.title}</span>
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${inc.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>{inc.status}</span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-400 mt-1">Impact Level: {inc.impact} • Logged: {inc.time_log || fmtDate(inc.created_at)}</p>
                      </div>
                    </div>
                    {isItOrAdmin && inc.status !== 'Resolved' && (
                      <button
                        onClick={() => handleResolveIncident(inc.id)}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-[11px] font-black flex items-center gap-1 self-start sm:self-center cursor-pointer"
                      >
                        <CheckCircle size={12} /> Resolve
                      </button>
                    )}
                  </div>
                ))}
                {!loading && incidents.length === 0 && (
                  <p className="text-sm text-slate-400 font-medium text-center py-6">No critical incidents reported.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* SUBMIT TICKET FORM (Hidden on IT's Manage Queue; visible on My Tickets & other staff Help Desk) */}
        {!isManageOnly && (
          <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl h-fit">
            <h3 className="text-lg font-black text-slate-800 tracking-tight flex items-center gap-2 mb-6">
              <PlusCircle className="text-blue-600" size={22} />
              Log Support Request
            </h3>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">Subject / Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Brief summary of concern"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">User / Department *</label>
                <input
                  type="text"
                  value={lockedRequesterLabel}
                  readOnly
                  className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 cursor-not-allowed focus:outline-none"
                  title="Automatically locked to your logged-in account"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  >
                    <option value="Hardware">Hardware</option>
                    <option value="Network">Network / Wi-Fi</option>
                    <option value="Software">Software / Portal</option>
                    <option value="Account">Account / Access</option>
                    <option value="General">General</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-3 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">Details *</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the error, room number, or asset affected..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">Attach Photo / Screenshot (Optional)</label>
                {photoPreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <img src={photoPreview} alt="Ticket attachment preview" className="w-full h-36 object-cover" />
                    <button
                      type="button"
                      onClick={clearPhoto}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 cursor-pointer"
                      title="Remove photo"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-300 rounded-xl text-xs font-bold text-slate-500 cursor-pointer transition-colors">
                    <Upload size={15} />
                    <span>Upload Screenshot or Photo (Max 5MB)</span>
                    <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                  </label>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-200 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* TICKET DETAIL, IT RESOLUTION REPORT & RATING MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-xl max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start gap-4 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-black text-blue-600">{selectedTicket.ticket_code}</span>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{selectedTicket.category}</span>
                </div>
                <h3 className="text-lg font-black text-slate-800 mt-1">{selectedTicket.title}</h3>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  Requested by {selectedTicket.requester_name} • {fmtDate(selectedTicket.created_at)}
                </p>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Reported Concern Details</p>
                <p className="text-sm text-slate-700 font-medium whitespace-pre-wrap">{selectedTicket.description || 'No description provided.'}</p>
                {selectedTicket.attachment_url && (
                  <button
                    type="button"
                    onClick={() => setPreviewImageUrl(`${API_BASE_URL}${selectedTicket.attachment_url}`)}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-blue-600 hover:bg-blue-50 cursor-pointer"
                  >
                    <ImageIcon size={14} /> View Attached Screenshot / Photo
                  </button>
                )}
              </div>

              {/* IT MANAGEMENT FORM (Status + Detailed Report) */}
              {isItOrAdmin && isManageOnly && (
                <form onSubmit={handleSaveTicketUpdate} className="space-y-4 border-t border-slate-100 pt-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">Update Ticket Status *</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">
                      Detailed Action / Resolution Report {(editStatus === 'Resolved' || editStatus === 'Closed') ? '*' : '(Optional)'}
                    </label>
                    <textarea
                      rows={4}
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      placeholder="Explain root cause, troubleshooting steps taken, or fix applied..."
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                      required={editStatus === 'Resolved' || editStatus === 'Closed'}
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      When marked as Resolved or Closed, the requester will be notified to rate IT support.
                    </p>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setSelectedTicket(null)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingUpdate}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {savingUpdate ? 'Saving...' : 'Save Status & Report'}
                    </button>
                  </div>
                </form>
              )}

              {/* VIEW RESOLUTION REPORT FOR REQUESTER */}
              {(!isItOrAdmin || !isManageOnly) && selectedTicket.resolution_notes && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700 mb-1">
                    IT Resolution Report {selectedTicket.resolved_by ? `• By ${selectedTicket.resolved_by}` : ''}
                  </p>
                  <p className="text-sm text-emerald-900 font-medium whitespace-pre-wrap">{selectedTicket.resolution_notes}</p>
                </div>
              )}

              {/* RATING DISPLAY OR SUBMISSION FOR CLOSED/RESOLVED TICKETS */}
              {isClosedOrResolved(selectedTicket.status) && (
                <div className="border-t border-slate-100 pt-4">
                  {selectedTicket.rating ? (
                    <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
                      <p className="text-[10px] font-black uppercase tracking-wider text-amber-700 mb-1">Requester Support Rating</p>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={18}
                            className={star <= selectedTicket.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
                          />
                        ))}
                        <span className="ml-2 text-xs font-black text-amber-800">{selectedTicket.rating} / 5</span>
                      </div>
                      {selectedTicket.rating_feedback && (
                        <p className="text-xs text-slate-700 font-medium mt-2">"{selectedTicket.rating_feedback}"</p>
                      )}
                    </div>
                  ) : (
                    !isManageOnly && (
                      <form onSubmit={handleSubmitRating} className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3">
                        <p className="text-xs font-black text-slate-800">Rate Our IT Support</p>
                        <div className="flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() => setRatingHover(star)}
                              onMouseLeave={() => setRatingHover(0)}
                              onClick={() => setRatingValue(star)}
                              className="p-1 cursor-pointer transition-transform hover:scale-110"
                            >
                              <Star
                                size={24}
                                className={
                                  star <= (ratingHover || ratingValue)
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-300'
                                }
                              />
                            </button>
                          ))}
                          <span className="ml-2 text-xs font-bold text-slate-600">{ratingValue} / 5 Stars</span>
                        </div>
                        <textarea
                          rows={2}
                          value={ratingFeedback}
                          onChange={(e) => setRatingFeedback(e.target.value)}
                          placeholder="Share optional feedback on how IT handled your request..."
                          className="w-full px-3.5 py-2.5 bg-white border border-amber-200 rounded-xl text-xs focus:outline-none focus:border-amber-400"
                        />
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={savingRating}
                            className="px-5 py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 rounded-xl text-xs font-black cursor-pointer"
                          >
                            {savingRating ? 'Submitting...' : 'Submit Rating'}
                          </button>
                        </div>
                      </form>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PHOTO LIGHTBOX MODAL */}
      {previewImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImageUrl(null)}
        >
          <div className="relative max-w-3xl max-h-[calc(100vh-2rem)] bg-white rounded-2xl p-2 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setPreviewImageUrl(null)}
              className="absolute -top-3 -right-3 p-2 rounded-full bg-slate-900 text-white shadow-lg cursor-pointer"
            >
              <X size={16} />
            </button>
            <img src={previewImageUrl} alt="Ticket attachment" className="max-h-[calc(100vh-4rem)] w-auto rounded-xl object-contain" />
          </div>
        </div>
      )}

      {showIncidentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Log Critical Incident</h3>
              <button onClick={() => setShowIncidentModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateIncident} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-2">Incident Summary *</label>
                <input
                  type="text"
                  value={incTitle}
                  onChange={(e) => setIncTitle(e.target.value)}
                  placeholder="e.g. Primary Fiber ISP Outage"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-2">Impact Level</label>
                <select
                  value={incImpact}
                  onChange={(e) => setIncImpact(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowIncidentModal(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer">Log Incident</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItHelpDesk;
