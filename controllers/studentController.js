const Student = require('../models/student');
const Attendance = require('../models/attendence');
const { asyncHandler } = require('../utils/helpers');

// @desc    Add a new student
// @route   POST /api/students
// @access  Public
exports.addStudent = asyncHandler(async (req, res) => {
    const { name, rollNumber, className } = req.body;

    let student = await Student.findOne({ rollNumber });

    if (student) {
        return res.status(400).json({ msg: 'Student already exists' });
    }

    student = new Student({
        name,
        rollNumber,
        className
    });

    await student.save();
    res.json(student);
});

// @desc    Get all students
// @route   GET /api/students
// @access  Public
exports.getStudents = asyncHandler(async (req, res) => {
    const students = await Student.find();

    // Attach attendance records
    const studentsWithAttendance = await Promise.all(students.map(async (student) => {
        const attendance = await Attendance.find({ student: student._id });
        return {
            ...student.toObject(),
            attendance
        };
    }));

    res.json(studentsWithAttendance);
});

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Public
exports.getStudentById = asyncHandler(async (req, res) => {
    const student = await Student.findById(req.params.id);

    if (!student) {
        return res.status(404).json({ msg: 'Student not found' });
    }

    const attendance = await Attendance.find({ student: student._id });

    res.json({
        ...student.toObject(),
        attendance
    });
});
