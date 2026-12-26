import { useEffect, useState } from 'react';
import api from '../services/api';

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  useEffect(() => { api.get('/tasks/my').then((r) => setTasks(r.data)); }, []);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="text-left p-3">Title</th><th className="text-left p-3">Project</th><th className="text-left p-3">Status</th><th className="text-left p-3">Priority</th><th className="text-left p-3">Due</th></tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t._id} className="border-t border-slate-100">
                <td className="p-3 font-medium">{t.title}</td>
                <td className="p-3">{t.project?.name}</td>
                <td className="p-3">{t.status}</td>
                <td className="p-3">{t.priority}</td>
                <td className="p-3">{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {tasks.length === 0 && <p className="p-6 text-slate-400 text-sm">No tasks assigned.</p>}
      </div>
    </div>
  );
}