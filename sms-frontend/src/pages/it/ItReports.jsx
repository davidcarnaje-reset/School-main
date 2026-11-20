import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { History, BarChart2, Download, RefreshCw } from 'lucide-react';

const ItReports = () => {
  const { API_BASE_URL } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    tickets: { total: 0, resolved: 0, pending: 0 },
    inventory: { total: 0, operational: 0, repair: 0 },
    borrowing: { total: 0, active: 0, returned: 0 },
    software: { total: 0, totalSeats: 0, usedSeats: 0 }
  });
  const [datasets, setDatasets] = useState({
    tickets: [],
    inventory: [],
    borrowing: [],
    software: []
  });

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/it/reports`);
      if (res.data?.success) {
        setSummary(res.data.summary);
        setDatasets(res.data.datasets);
      }
    } catch (err) {
      console.error('Error loading IT reports:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const exportCsv = (filename, rows) => {
    if (!rows || rows.length === 0) {
      alert('No records available to export yet.');
      return;
    }
    const headers = Object.keys(rows[0]);
    const csvLines = [
      headers.join(','),
      ...rows.map((row) =>
        headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(',')
      )
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reports = [
    {
      title: 'Help Desk SLA & Ticket Resolution Report',
      desc: `${summary.tickets.resolved} resolved out of ${summary.tickets.total} total tickets (${summary.tickets.pending} pending).`,
      count: `${summary.tickets.total} Records`,
      filename: 'it_helpdesk_tickets_report.csv',
      rows: datasets.tickets
    },
    {
      title: 'Campus Hardware & Asset Inventory Report',
      desc: `${summary.inventory.operational} operational, ${summary.inventory.repair} under repair across ${summary.inventory.total} assets.`,
      count: `${summary.inventory.total} Records`,
      filename: 'it_hardware_inventory_report.csv',
      rows: datasets.inventory
    },
    {
      title: 'Device Borrowing & Release Log',
      desc: `${summary.borrowing.active} currently borrowed devices, ${summary.borrowing.returned} returned.`,
      count: `${summary.borrowing.total} Records`,
      filename: 'it_asset_borrowing_report.csv',
      rows: datasets.borrowing
    },
    {
      title: 'Software Licenses & Seat Utilization Report',
      desc: `${summary.software.usedSeats} / ${summary.software.totalSeats} seats activated across ${summary.software.total} software titles.`,
      count: `${summary.software.total} Records`,
      filename: 'it_software_licenses_report.csv',
      rows: datasets.software
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <History className="text-blue-600" size={30} />
            IT Performance Reports & Analytics
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Export live CSV statements for support tickets, hardware inventory, borrowing, and licenses.</p>
        </div>
        <button
          onClick={fetchReports}
          className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh Data
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-xl">
        <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">Generated Performance Statements</h3>

        <div className="space-y-4">
          {reports.map((r, i) => (
            <div key={i} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-200 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100 shrink-0">
                  <BarChart2 size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{r.title}</h4>
                  <p className="text-slate-500 text-xs font-semibold mt-1">{r.desc}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-left sm:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Dataset</p>
                  <p className="text-xs font-bold text-slate-600 mt-0.5">{r.count} • CSV</p>
                </div>
                <button
                  onClick={() => exportCsv(r.filename, r.rows)}
                  className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-bold rounded-xl text-xs uppercase tracking-wider transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Download size={13} />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ItReports;
