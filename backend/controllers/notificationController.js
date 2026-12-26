const Notification = require('../models/Notification');

exports.list = async (req, res, next) => {
  try {
    const notifs = await Notification.find({ recipient: req.user._id }).populate('sender', 'name avatar').populate('project', 'name').populate('task', 'title').sort({ createdAt: -1 }).limit(50);
    res.json(notifs);
  } catch (e) { next(e); }
};

exports.markRead = async (req, res, next) => {
  try {
    const n = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { isRead: true }, { new: true });
    if (!n) return res.status(404).json({ message: 'Not found' });
    res.json(n);
  } catch (e) { next(e); }
};

exports.markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: 'ok' });
  } catch (e) { next(e); }
};

exports.unreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
    res.json({ count });
  } catch (e) { next(e); }
};