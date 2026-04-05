const Grievance = require('../models/Grievance');
const Student = require('../models/Student');
const Class = require('../models/Class');
const Comment = require('../models/Comment');

// STUDENT -> Submit Grievance
exports.submitGrievance = async (req, res) => {
  try {
    const { title, description, category, documentUrl } = req.body;
    const student = await Student.findOne({ user_id: req.user._id });
    if (!student) return res.status(400).json({ message: 'Student profile incomplete mapping.' });
    
    const classObj = await Class.findById(student.class_id);
    const assigned_staff_id = classObj ? classObj.assigned_staff_id : null;
    
    // Default status should be 'Submitted'. If no staff assigned, it will stay Submitted until cron or student escalates it.
    let status = 'Submitted';

    const grievance = await Grievance.create({
      title,
      description,
      category,
      documentUrl,
      student_id: student._id,
      assigned_staff_id: assigned_staff_id || null,
      department_id: req.user.department_id,
      status
    });

    res.status(201).json(grievance);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// STUDENT -> Get own grievances
exports.getStudentGrievances = async (req, res) => {
  try {
    const student = await Student.findOne({ user_id: req.user._id });
    if(!student) return res.json([]);
    const grievances = await Grievance.find({ student_id: student._id }).populate('assigned_staff_id', 'name email');
    res.json(grievances);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// STUDENT -> Escalate
exports.escalateGrievance = async (req, res) => {
  try {
    const { reason } = req.body;
    const grievance = await Grievance.findByIdAndUpdate(req.params.id, {
      status: 'Escalated to HOD',
      escalation_reason: reason || 'Manual escalation'
    }, { new: true });
    res.json(grievance);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// STAFF -> Get assigned grievances
exports.getStaffGrievances = async (req, res) => {
  try {
    const user_id = req.user._id;
    const grievances = await Grievance.find({ assigned_staff_id: user_id })
      .populate({
        path: 'student_id',
        populate: { path: 'user_id', select: 'name email rollno' }
      });
    res.json(grievances);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// STAFF -> Update status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const grievance = await Grievance.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(grievance);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ALL -> Fetch details & comments
exports.getGrievanceDetails = async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id)
      .populate({
        path: 'student_id',
        populate: { path: 'user_id', select: 'name email rollno' }
      })
      .populate('assigned_staff_id department_id');
    const comments = await Comment.find({ grievance_id: req.params.id }).populate('user_id', 'name role');
    res.json({ grievance, comments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ALL -> Add Comment
exports.addComment = async (req, res) => {
  try {
    const { message } = req.body;
    const comment = await Comment.create({
      grievance_id: req.params.id,
      user_id: req.user._id,
      message
    });
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
