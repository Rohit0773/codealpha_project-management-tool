const User = require('../models/User');

exports.search = async (req, res, next) => {
  try {
    const q = req.query.q || '';
    const users = await User.find({ $or: [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }] }).select('name email avatar').limit(20);
    res.json(users);
  } catch (e) { next(e); }
};

exports.profile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('name email avatar createdAt');
    if (!user) return res.status(404).json({ message: 'Not found' });
    res.json(user);
  } catch (e) { next(e); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (req.body.name) user.name = req.body.name;
    if (req.body.avatar !== undefined) user.avatar = req.body.avatar;
    if (req.body.password) user.password = req.body.password;
    await user.save();
    res.json(user.toPublic());
  } catch (e) { next(e); }
};

exports.dashboard = async (req, res, next) => {
  try {
    const Project = require('../models/Project');
    const Task = require('../models/Task');
    const projects = await Project.find({ $or: [{ owner: req.user._id }, { members: req.user._id }] });
    const projectIds = projects.map((p) => p._id);
    const tasks = await Task.find({ project: { $in: projectIds } });
    const now = new Date();
    const stats = {
      totalProjects: projects.length,
      totalTasks: tasks.length,
      completedTasks: tasks.filter((t) => t.status === 'Completed').length,
      pendingTasks: tasks.filter((t) => t.status !== 'Completed').length,
      overdueTasks: tasks.filter((t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Completed').length,
      assignedToMe: tasks.filter((t) => t.assignedTo.map((a) => a.toString()).includes(req.user._id.toString())).length,
    };
    const recentProjects = projects.slice(0, 5);
    const upcoming = tasks.filter((t) => t.dueDate && new Date(t.dueDate) >= now).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 5);
    res.json({ stats, recentProjects, upcoming });
  } catch (e) { next(e); }
};