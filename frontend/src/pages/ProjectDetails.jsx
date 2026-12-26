import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const cols = ['To Do', 'In Progress', 'In Review', 'Completed'];

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const load = async () => {
    const [p, t] = await Promise.all([api.get(`/projects/${id}`), api.get(`/tasks?projectId=${id}`)]);
    setProject(p.data);
    setTasks(t.data);
  };
  useEffect(() => { load(); }, [id]);
  const createTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await api.post('/tasks', { title, project: id, status: 'To Do' });
    setTitle('');
    load();
  };
  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const newStatus = destination.droppableId;
    await api.put(`/tasks/${draggableId}`, { status: newStatus });
    load();
  };
  if (!project) return <div className="text-slate-500">Loading...</div>;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
          <p className="text-slate-500 text-sm">{project.description}</p>
        </div>
        <Link to="/projects" className="text-indigo-600 text-sm">Back</Link>
      </div>
      <form onSubmit={createTask} className="flex gap-2">
        <input className="flex-1 border rounded-lg px-3 py-2" placeholder="New task" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="bg-indigo-600 text-white px-4 rounded-lg">Add</button>
      </form>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid md:grid-cols-4 gap-4">
          {cols.map((col) => (
            <Droppable droppableId={col} key={col}>
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="bg-slate-100 rounded-xl p-3 min-h-[300px]">
                  <h3 className="font-semibold text-sm text-slate-700 mb-2">{col}</h3>
                  {tasks.filter((t) => t.status === col).map((t, idx) => (
                    <Draggable draggableId={t._id} index={idx} key={t._id}>
                      {(prov) => (
                        <div ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps} className="bg-white rounded-lg p-3 mb-2 shadow-sm border border-slate-200">
                          <div className="font-medium text-sm text-slate-800">{t.title}</div>
                          <div className="text-xs text-slate-400 mt-1">{t.priority}</div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}