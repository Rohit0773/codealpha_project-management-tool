const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

exports.list = async (req, res, next) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId }).populate('author', 'name email avatar').sort({ createdAt: 1 });
    res.json(comments);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const project = await Project.findById(task.project);
    if (!project || (project.owner.toString() !== req.user._id.toString() && !project.members.map((m) => m.toString()).includes(req.user._id.toString()))) return res.status(403).json({ message: 'Forbidden' });
    const comment = await Comment.create({ task: task._id, project: project._id, author: req.user._id, content: req.body.content });
    await comment.populate('author', 'name email avatar');
    // notify task assignees
    for (const uid of task.assignedTo) {
      if (uid.toString() !== req.user._id.toString()) await Notification.create({ recipient: uid, sender: req.user._id, project: project._id, task: task._id, message: `New comment on "${task.title}"`, type: 'comment' });
    }
    res.status(201).json(comment);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Not found' });
    if (comment.author.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    comment.content = req.body.content;
    await comment.save();
    await comment.populate('author', 'name email avatar');
    res.json(comment);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Not found' });
    if (comment.author.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    await comment.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
};