import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Plus, FolderKanban } from 'lucide-react';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const nav = useNavigate();
  const load = () => api.get('/projects').then((r) => setProjects(r.data));
  useEffect(() => { load(); }, []);
  const create = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.post('/projects', { name });
    setName('');
    load();
  };
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
      </div>
      <form onSubmit={create} className="flex gap-2">
        <input className="flex-1 border rounded-lg px-3 py-2" placeholder="New project name" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="bg-indigo-600 text-white px-4 rounded-lg flex items-center gap-1"><Plus size={16} /> Create</button>
      </form>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((p) => (
          <div key={p._id} onClick={() => nav(`/projects/${p._id}`)} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition">
            <div className="flex items-center gap-2 mb-2"><FolderKanban size={18} className="text-indigo-600" /><h3 className="font-semibold text-slate-900">{p.name}</h3></div>
            <p className="text-sm text-slate-500 line-clamp-2">{p.description || 'No description'}</p>
            <div className="text-xs text-slate-400 mt-3">{p.members?.length || 0} members</div>
          </div>
        ))}
      </div>
    </div>
  );
}