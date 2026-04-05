const Class = require('../models/Class');
const Student = require('../models/Student');
const Grievance = require('../models/Grievance');
const User = require('../models/User');

exports.createClass = async (req, res) => {
  try {
    const { name } = req.body;
    const department_id = req.user.department_id;
    const classObj = await Class.create({ name, department_id });
    res.status(201).json(classObj);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getClasses = async (req, res) => {
  try {
    const classes = await Class.find({ department_id: req.user.department_id }).populate('assigned_staff_id');
    res.json(classes);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.assignStaffToClass = async (req, res) => {
  try {
    const { class_id, staff_email } = req.body;
    
    // Find the staff by email
    const staff = await User.findOne({ email: staff_email, role: 'staff' });
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found with this email' });
    }

    const updatedClass = await Class.findByIdAndUpdate(class_id, { assigned_staff_id: staff._id }, { new: true });
    res.json(updatedClass);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.assignStudentToClass = async (req, res) => {
  try {
    const { user_id, class_id } = req.body;
    let student = await Student.findOne({ user_id });
    if (student) {
      student.class_id = class_id;
      await student.save();
    } else {
      student = await Student.create({ user_id, class_id });
    }
    res.json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getDepartmentStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student', department_id: req.user.department_id });
    const studentMaps = await Student.find({ user_id: { $in: students.map(s => s._id) } }).populate('class_id');
    
    const mappedStudents = students.map(u => {
      const mapObj = studentMaps.find(m => m.user_id.toString() === u._id.toString());
      return {
        _id: u._id,
        name: u.name,
        rollno: u.rollno,
        email: u.email,
        class_name: mapObj && mapObj.class_id ? mapObj.class_id.name : 'Unassigned'
      };
    });
    res.json(mappedStudents);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.assignStudentsBulkToClass = async (req, res) => {
  try {
    const { class_id, student_ids } = req.body; 
    for (let uid of student_ids) {
      let studentMap = await Student.findOne({ user_id: uid });
      if (studentMap) {
        studentMap.class_id = class_id;
        await studentMap.save();
      } else {
        await Student.create({ user_id: uid, class_id });
      }
    }
    res.json({ message: 'Students assigned successfully' });
  } catch(err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getHodGrievances = async (req, res) => {
  try {
    const department_id = req.user.department_id;
    
    // HOD should only see escalated grievances strictly by status.
    const grievances = await Grievance.find({ 
      department_id,
      status: { $regex: /Escalated/i }
    }).populate({
      path: 'student_id',
      populate: { path: 'user_id', select: 'name email rollno' }
    }).populate('assigned_staff_id');
    res.json(grievances);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.reassignGrievance = async (req, res) => {
  try {
    const { grievance_id, staff_email } = req.body;
    const staff = await User.findOne({ email: staff_email, role: 'staff' });
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found with this email' });
    }
    const grievance = await Grievance.findByIdAndUpdate(grievance_id, { 
      assigned_staff_id: staff._id, 
      status: 'Reassigned' 
    }, { new: true });
    res.json(grievance);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
