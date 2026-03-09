const Grievance = require('../models/Grievance');

// @desc    Create new grievance
// @route   POST /api/grievances
// @access  Private (Student)
exports.createGrievance = async (req, res) => {
  try {
    const { title, description, category, documentUrl } = req.body;

    const grievance = await Grievance.create({
      studentId: req.user._id,
      title,
      description,
      category,
      documentUrl,
      history: [{
        action: 'Grievance Created',
        actor: req.user._id,
        remarks: 'Initial Submission'
      }]
    });

    res.status(201).json(grievance);
  } catch (error) {
    console.error('Create grievance error:', error.message, error);
    res.status(500).json({ message: error.message || 'Failed to create grievance' });
  }
};

// @desc    Get all grievances (filtered by role)
// @route   GET /api/grievances
// @access  Private
exports.getGrievances = async (req, res) => {
  try {
    let query = {};

    // Specific logic for different roles
    if (req.user.role === 'student') {
      // Students see only their own
      query.studentId = req.user._id;
    } else if (req.user.role === 'advisor') {
      // Level 1: Advisor sees Level 1 grievances
      query.escalationLevel = 1;
    } else if (req.user.role === 'hod') {
      // Level 2: HoD sees Level 2 and up
      query.escalationLevel = { $gte: 2 };
    } else if (req.user.role === 'admin') {
      // Admin sees everything
      query = {};
    }

    const grievances = await Grievance.find(query)
      .populate('studentId', 'name email')
      .populate('assignedTo', 'name email')
      .populate('history.actor', 'name role')
      .sort({ createdAt: -1 });

    res.json(grievances);
  } catch (error) {
    console.error('Get grievances error:', error.message, error);
    res.status(500).json({ message: error.message || 'Failed to fetch grievances' });
  }
};

// @desc    Get single grievance by ID
// @route   GET /api/grievances/:id
// @access  Private
exports.getGrievanceById = async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id)
      .populate('studentId', 'name email')
      .populate('history.actor', 'name role');

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Role check to ensure students can't view others' grievances
    if (req.user.role === 'student' && grievance.studentId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(grievance);
  } catch (error) {
    console.error('Get grievance by ID error:', error.message, error);
    res.status(500).json({ message: error.message || 'Failed to fetch grievance' });
  }
};

// @desc    Update grievance status (Resolve/Review)
// @route   PUT /api/grievances/:id/status
// @access  Private (Staff/Admin)
exports.updateGrievanceStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    let grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Update status
    grievance.status = status;
    grievance.history.push({
      action: `Status Updated to ${status}`,
      actor: req.user._id,
      remarks: remarks || `Status changed by ${req.user.role}`
    });

    // If resolved, clear the deadline timer
    if (status === 'Resolved' || status === 'Closed') {
      grievance.deadline = null;
    }

    const updatedGrievance = await grievance.save();
    res.json(updatedGrievance);
  } catch (error) {
    console.error('Update grievance status error:', error.message, error);
    res.status(500).json({ message: error.message || 'Failed to update grievance' });
  }
};

// @desc    Manually Reassign/Escalate (Admin)
// @route   PUT /api/grievances/:id/escalate
// @access  Private (Admin)
exports.manualEscalate = async (req, res) => {
  try {
    const { level, assignedTo, remarks } = req.body;
    let grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    grievance.escalationLevel = level;
    grievance.assignedTo = assignedTo;
    grievance.isEscalated = true;
    
    // Set a new deadline for the new level
    grievance.deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); 

    grievance.history.push({
      action: `Manually Escalated to Level ${level}`,
      actor: req.user._id,
      remarks: remarks || 'Manual override by Administrator'
    });

    const updatedGrievance = await grievance.save();
    res.json(updatedGrievance);
  } catch (error) {
    console.error('Manual escalate error:', error.message, error);
    res.status(500).json({ message: error.message || 'Failed to escalate grievance' });
  }
};
