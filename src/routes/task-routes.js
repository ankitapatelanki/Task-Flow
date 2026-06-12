const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { register ,getTaskById, updateTaskById, deleteTaskById } = require('../controllers/task-controller')

router.post('/tasks/register', auth, register);
router.get('/tasks/:id', auth, getTaskById);
router.put('/tasks/update/:id', auth, updateTaskById);
router.delete('/tasks/delete/:id', auth, deleteTaskById);


module.exports = router;