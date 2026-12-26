import { useEffect, useState } from 'react';
import api from '../services/api';
import { Bell } from 'lucide-react';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const load = () => api.get('/notifications').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const markAll = async () => { await api.put('/notifications/read-all'); load(); };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
        <button onClick={markAll} className="text-sm text-indigo-600">Mark all read</button>
      </div>
      <div className="space-y-2">
        {items.map((n) => (
          <div key={n._id} onClick={() => api.put(`/notifications/${n._id}/read`).then(load)} className={`bg-white rounded-xl p-4 border ${n.isRead ? 'border-slate-100' : 'border-indigo-200'} cursor-pointer`}>
            <div className="flex items-center gap-2"><Bell size={16} className="text-indigo-600" /><span className="text-sm text-slate-800">{n.message}</span></div>
            <div className="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
          </div>
        ))}
        {items.length === 0 && <p className="text-slate-400 text-sm">No notifications.</p>}
      </div>
    </div>
  );
}