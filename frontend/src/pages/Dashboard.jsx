import { useEffect, useState } from 'react';
import api from '../services/api';
import { LayoutDashboard, FolderKanban, CheckSquare, AlertTriangle, Clock, Sparkles } from 'lucide-react';

const getDemoData = () => {
  const inDays = (days) => new Date(Date.now() + days * 86400000).toISOString();
  return {
    stats: {
      totalProjects: 4,
      totalTasks: 18,
      completedTasks: 11,
      pendingTasks: 7,
      overdueTasks: 2,
      assignedToMe: 6,
    },
    recentProjects: [
      { _id: 'demo-website', name: 'Website Redesign', createdAt: inDays(-2) },
      { _id: 'demo-mobile', name: 'Mobile App Launch', createdAt: inDays(-5) },
      { _id: 'demo-marketing', name: 'Marketing Campaign', createdAt: inDays(-8) },
    ],
    upcoming: [
      { _id: 'demo-task-1', title: 'Review homepage prototype', dueDate: inDays(1) },
      { _id: 'demo-task-2', title: 'Prepare app store screenshots', dueDate: inDays(3) },
      { _id: 'demo-task-3', title: 'Schedule campaign posts', dueDate: inDays(5) },
    ],
  };
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => {
    let active = true;
    api.get('/users/dashboard')
      .then((r) => {
        if (!active) return;
        const hasProjects = r.data?.stats?.totalProjects > 0;
        setData(hasProjects ? r.data : getDemoData());
      })
      .catch(() => {
        if (active) setData(getDemoData());
      });
    return () => { active = false; };
  }, []);
  if (!data) return <div className="text-slate-500">Loading...</div>;
  const { stats, recentProjects, upcoming } = data;
  const isDemo = stats.totalProjects === 4 && recentProjects[0]?._id?.startsWith('demo-');
  const cards = [
    { label: 'Total Projects', value: stats.totalProjects, icon: FolderKanban, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Total Tasks', value: stats.totalTasks, icon: CheckSquare, color: 'text-violet-600 bg-violet-50' },
    { label: 'Completed', value: stats.completedTasks, icon: CheckSquare, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Pending', value: stats.pendingTasks, icon: Clock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Overdue', value: stats.overdueTasks, icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
    { label: 'Assigned to me', value: stats.assignedToMe, icon: LayoutDashboard, color: 'text-blue-600 bg-blue-50' },
  ];
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-sm text-indigo-100">Your workspace at a glance</p>
            <h1 className="text-2xl font-bold">Welcome to TaskFlow</h1>
            <p className="mt-2 max-w-xl text-sm text-indigo-100">
              Keep projects moving, track priorities, and see your upcoming work in one place.
            </p>
          </div>
          {isDemo && (
            <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              <Sparkles size={14} /> Sample overview
            </span>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className={`w-9 h-9 rounded-lg ${c.color} flex items-center justify-center mb-3`}><c.icon size={18} /></div>
            <div className="text-2xl font-bold text-slate-900">{c.value}</div>
            <div className="text-xs text-slate-500">{c.label}</div>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h2 className="font-semibold mb-3">Recent Projects</h2>
          {recentProjects.length === 0 && <p className="text-slate-400 text-sm">No projects yet.</p>}
          <ul className="space-y-2">
            {recentProjects.map((p) => (
              <li key={p._id} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-medium text-slate-800">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  {p.name}
                </span>
                <span className="text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h2 className="font-semibold mb-3">Upcoming Deadlines</h2>
          {upcoming.length === 0 && <p className="text-slate-400 text-sm">No upcoming tasks.</p>}
          <ul className="space-y-2">
            {upcoming.map((t) => (
              <li key={t._id} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-medium text-slate-800">
                  <span className="h-2 w-2 rounded-full bg-violet-500" />
                  {t.title}
                </span>
                <span className="shrink-0 text-slate-400">{new Date(t.dueDate).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}