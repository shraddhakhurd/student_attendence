const express = require('express');
const router = express.Router();
const auth = require('../middleware/authmiddleware');
const {
    markAttendance,
    getStudentAttendance
} = require('../controllers/attendenceController');

// Define routes
router.post('/', auth, markAttendance);
router.get('/:id', auth, getStudentAttendance);

module.exports = router;
