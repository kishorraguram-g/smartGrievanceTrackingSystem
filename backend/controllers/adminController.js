const Department = require('../models/Department');
const User = require('../models/User');
const xlsx = require('xlsx');

exports.createDepartment = async (req, res) => {
  try {
    const { name } = req.body;
    const dept = await Department.create({ name });
    res.status(201).json(dept);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getDepartments = async (req, res) => {
  try {
    const depts = await Department.find();
    res.json(depts);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, department_id, rollno } = req.body;
    // Fix: If rollno is empty string, make it undefined so sparse index works
    const finalRollNo = rollno && rollno.trim() !== "" ? rollno : undefined;
    const user = await User.create({ name, email, password, role, department_id, rollno: finalRollNo });
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ rollno: req.params.rollno });
    if (!user) return res.status(404).json({ error: 'User not found by rollno' });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().populate('department_id');
    res.json(users);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.bulkCreateUsers = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const rawData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
    
    // Support unpacking single-column comma string structures like "username,roll_no,password"
    let data = [];
    for (let r of rawData) {
      let keys = Object.keys(r);
      if (keys.length === 1 && keys[0].includes(',')) {
         let headers = keys[0].split(',');
         let values = String(r[keys[0]]).split(',');
         let obj = {};
         headers.forEach((h, i) => obj[h.trim()] = values[i] ? values[i].trim() : '');
         data.push(obj);
      } else {
         data.push(r);
      }
    }
    
    let successCount = 0;
    for (let row of data) {
      try {
        let deptId = null;
        if (row.department) {
           const dept = await Department.findOne({ name: { $regex: new RegExp(`^${row.department}$`, 'i') } });
           if (dept) deptId = dept._id;
        }

        const finalRollNo = row.rollno || row.roll_no ? String(row.rollno || row.roll_no).trim() : undefined;
        if (finalRollNo === "") finalRollNo = undefined;

        await User.create({
          name: row.username || row.name || 'Unknown User',
          email: row.email || `${row.username || row.roll_no || row.rollno}@test.com`,
          password: row.password || 'password123', // Default
          role: row.role ? row.role.toLowerCase() : 'student',
          department_id: deptId || row.department_id || req.body.department_id || null,
          rollno: finalRollNo
        });
        successCount++;
      } catch (err) {
        console.log(`Skipping duplicate/invalid row: ${row.email || row.rollno}`, err.message);
      }
    }
    res.json({ message: `Bulk import completed. Successfully imported ${successCount} users.` });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
