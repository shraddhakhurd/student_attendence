const Attendance = require('../models/attendence');
const Student = require('../models/student');
const { asyncHandler, isValidDate } = require('../utils/helpers');

// @desc    Mark attendance
// @route   POST /api/attendance
// @access  Public
exports.markAttendance = asyncHandler(async (req, res) => {
    const { studentId, status, date } = req.body;

    // Optional: Validate date format content if provided
    if (date && !isValidDate(date)) {
        // Just a warning log or strict validation
        // return res.status(400).json({ msg: 'Invalid date format. Use YYYY-MM-DD' });
    }

    let student = await Student.findById(studentId);

    if (!student) {
        return res.status(404).json({ msg: 'Student not found' });
    }

    const newAttendance = new Attendance({
        student: studentId,
        status,
        date: date || Date.now()
    });

    await newAttendance.save();
    res.json(newAttendance);
});

// @desc    Get attendance for a student
// @route   GET /api/attendance/:id
// @access  Public
exports.getStudentAttendance = asyncHandler(async (req, res) => {
    const attendance = await Attendance.find({ student: req.params.id }).sort({ date: -1 });
    res.json(attendance);
});
