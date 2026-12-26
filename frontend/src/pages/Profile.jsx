import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', avatar: user?.avatar || '' });
  const [msg, setMsg] = useState('');
  const save = async (e) => {
    e.preventDefault();
    await api.put('/users/profile', form);
    setMsg('Saved');
  };
  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
      <form onSubmit={save} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-3">
        <input className="w-full border rounded-lg px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" />
        <input className="w-full border rounded-lg px-3 py-2" value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} placeholder="Avatar URL" />
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg">Save</button>
        {msg && <span className="text-emerald-600 text-sm ml-2">{msg}</span>}
      </form>
    </div>
  );
}