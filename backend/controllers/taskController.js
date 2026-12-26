const Task = require('../models/Task');
const { broadcast } = require('../sockets/socket');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

const isMember = async (projectId, uid) => {
  const p = await Project.findById(projectId);
  if (!p) return null;
  if (p.owner.toString() === uid.toString() || p.members.map((m) => m.toString()).includes(uid.toString())) return p;
  return null;
};

exports.list = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    const filter = projectId ? { project: projectId } : {};
    const tasks = await Task.find(filter).populate('assignedTo', 'name email avatar').populate('createdBy', 'name email avatar').populate('project', 'name').sort({ createdAt: -1 });
    // filter by membership
    const allowed = [];
    for (const t of tasks) {
      const p = await Project.findById(t.project._id || t.project);
      if (p && (p.owner.toString() === req.user._id.toString() || p.members.map((m) => m.toString()).includes(req.user._id.toString()))) allowed.push(t);
    }
    res.json(allowed);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { title, description, project, assignedTo, priority, status, dueDate, startDate, labels } = req.body;
    const p = await isMember(project, req.user._id);
    if (!p) return res.status(403).json({ message: 'Forbidden' });
    const task = await Task.create({ title, description, project, assignedTo: assignedTo || [], createdBy: req.user._id, priority, status, dueDate, startDate, labels });
    await task.populate('assignedTo', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');
    await task.populate('project', 'name');
    const io = req.app.get('io');
    if (io) io.to(`project:${task.project._id || task.project}`).emit('taskCreated', task);
    // notifications for assigned users
    for (const uid of (assignedTo || [])) {
      if (uid.toString() !== req.user._id.toString()) {
        await Notification.create({ recipient: uid, sender: req.user._id, project, task: task._id, message: `You were assigned task "${task.title}"`, type: 'task_assigned' });
      }
    }
    res.status(201).json(task);
  } catch (e) { next(e); }
};

exports.get = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('assignedTo', 'name email avatar').populate('createdBy', 'name email avatar').populate('project', 'name');
    if (!task) return res.status(404).json({ message: 'Not found' });
    const p = await isMember(task.project._id || task.project, req.user._id);
    if (!p) return res.status(403).json({ message: 'Forbidden' });
    res.json(task);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Not found' });
    const p = await isMember(task.project, req.user._id);
    if (!p) return res.status(403).json({ message: 'Forbidden' });
    const prevStatus = task.status;
    const prevAssigned = task.assignedTo.map((a) => a.toString());
    const fields = ['title', 'description', 'assignedTo', 'priority', 'status', 'dueDate', 'startDate', 'labels'];
    for (const f of fields) if (req.body[f] !== undefined) task[f] = req.body[f];
    await task.save();
    await task.populate('assignedTo', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');
    await task.populate('project', 'name');
    const io2 = req.app.get('io');
    if (io2) io2.to(`project:${task.project._id || task.project}`).emit('taskUpdated', task);
    if (req.body.status && req.body.status !== prevStatus) {
      for (const uid of task.assignedTo.map((a) => a._id || a)) {
        if (uid.toString() !== req.user._id.toString()) await Notification.create({ recipient: uid, sender: req.user._id, project: task.project._id || task.project, task: task._id, message: `Task "${task.title}" moved to ${task.status}`, type: 'status_change' });
      }
    }
    if (req.body.assignedTo) {
      for (const uid of req.body.assignedTo) {
        if (!prevAssigned.includes(uid.toString()) && uid.toString() !== req.user._id.toString()) {
          await Notification.create({ recipient: uid, sender: req.user._id, project: task.project._id || task.project, task: task._id, message: `You were assigned task "${task.title}"`, type: 'task_assigned' });
        }
      }
    }
    res.json(task);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Not found' });
    const p = await Project.findById(task.project);
    if (!p || (p.owner.toString() !== req.user._id.toString() && task.createdBy.toString() !== req.user._id.toString())) return res.status(403).json({ message: 'Forbidden' });
    await Comment.deleteMany({ task: task._id });
    await task.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
};

exports.myTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id }).populate('assignedTo', 'name email avatar').populate('project', 'name').sort({ dueDate: 1 });
    res.json(tasks);
  } catch (e) { next(e); }
};