const express = require('express');
const router = express.Router();
const auth = require('../middleware/authmiddleware');
const {
    addStudent,
    getStudents,
    getStudentById
} = require('../controllers/studentController');

// Define routes
router.post('/', auth, addStudent);
router.get('/', auth, getStudents);
router.get('/:id', auth, getStudentById);

module.exports = router;
