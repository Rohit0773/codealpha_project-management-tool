const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const Notification = require('../models/Notification');

const isMember = (p, uid) => p.owner.toString() === uid.toString() || p.members.map((m) => m.toString()).includes(uid.toString());
const isOwnerOrAdmin = (p, uid) => p.owner.toString() === uid.toString();

exports.list = async (req, res, next) => {
  try {
    const projects = await Project.find({ $or: [{ owner: req.user._id }, { members: req.user._id }] }).populate('owner', 'name email avatar').populate('members', 'name email avatar').sort({ createdAt: -1 });
    res.json(projects);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description, startDate, dueDate, members } = req.body;
    const project = await Project.create({ name, description, startDate, dueDate, owner: req.user._id, members: members || [] });
    await project.populate('owner', 'name email avatar');
    await project.populate('members', 'name email avatar');
    res.status(201).json(project);
  } catch (e) { next(e); }
};

exports.get = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate('owner', 'name email avatar').populate('members', 'name email avatar');
    if (!project) return res.status(404).json({ message: 'Not found' });
    if (!isMember(project, req.user._id)) return res.status(403).json({ message: 'Forbidden' });
    res.json(project);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    if (!isOwnerOrAdmin(project, req.user._id)) return res.status(403).json({ message: 'Forbidden' });
    const { name, description, startDate, dueDate, status, members } = req.body;
    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;
    if (startDate !== undefined) project.startDate = startDate;
    if (dueDate !== undefined) project.dueDate = dueDate;
    if (status !== undefined) project.status = status;
    if (members !== undefined) project.members = members;
    await project.save();
    await project.populate('owner', 'name email avatar');
    await project.populate('members', 'name email avatar');
    res.json(project);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    if (!isOwnerOrAdmin(project, req.user._id)) return res.status(403).json({ message: 'Forbidden' });
    await Task.deleteMany({ project: project._id });
    await Comment.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
};

exports.addMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    if (!isOwnerOrAdmin(project, req.user._id)) return res.status(403).json({ message: 'Forbidden' });
    const { userId } = req.body;
    if (!project.members.map((m) => m.toString()).includes(userId)) project.members.push(userId);
    await project.save();
    await project.populate('owner', 'name email avatar');
    await project.populate('members', 'name email avatar');
    // notification
    await Notification.create({ recipient: userId, sender: req.user._id, project: project._id, message: `You were added to project "${project.name}"`, type: 'project_added' });
    res.json(project);
  } catch (e) { next(e); }
};

exports.removeMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    if (!isOwnerOrAdmin(project, req.user._id)) return res.status(403).json({ message: 'Forbidden' });
    project.members = project.members.filter((m) => m.toString() !== req.params.userId);
    await project.save();
    await project.populate('owner', 'name email avatar');
    await project.populate('members', 'name email avatar');
    res.json(project);
  } catch (e) { next(e); }
};

exports.progress = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project || !isMember(project, req.user._id)) return res.status(403).json({ message: 'Forbidden' });
    const tasks = await Task.find({ project: project._id });
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    res.json({ total, completed, percent: total ? Math.round((completed / total) * 100) : 0 });
  } catch (e) { next(e); }
};