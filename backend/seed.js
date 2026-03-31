const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Department = require('./models/Department');
const Class = require('./models/Class');
const Student = require('./models/Student');
const Grievance = require('./models/Grievance');

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected.');

    // Clear old data
    await User.deleteMany();
    await Department.deleteMany();
    await Class.deleteMany();
    await Student.deleteMany();
    await Grievance.deleteMany();

    // Create Department
    const dept = await Department.create({ name: 'Computer Science' });

    // Users
    const admin = await User.create({ name: 'Admin User', email: 'admin@test.com', password: 'password', role: 'admin' });
    const hod = await User.create({ name: 'HOD User', email: 'hod@test.com', password: 'password', role: 'hod', department_id: dept._id });
    const staff = await User.create({ name: 'Staff User', email: 'staff@test.com', password: 'password', role: 'staff', department_id: dept._id });
    const studentUser = await User.create({ name: 'Student 1', email: 'student@test.com', password: 'password', role: 'student', department_id: dept._id });

    // Class
    const classObj = await Class.create({ name: 'CS-A', department_id: dept._id, assigned_staff_id: staff._id });

    // Student mapping
    await Student.create({ user_id: studentUser._id, class_id: classObj._id });

    console.log('Data seeded successfully!');
    console.log('Login credentials:');
    console.log('admin@test.com / password');
    console.log('hod@test.com / password');
    console.log('staff@test.com / password');
    console.log('student@test.com / password');
    
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedDB();