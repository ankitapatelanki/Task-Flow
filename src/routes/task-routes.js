const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const  validate  = require('.././validators/validator');
const { taskSchema } = require('../middleware/task-schema');
const { createTask ,getTaskById, updateTaskById, deleteTaskById , getTasksByProject} = require('../controllers/task-controller')

router.post('/tasks/create', auth, validate(taskSchema), createTask);
router.get('/tasks/:id', auth, getTaskById);
router.put('/tasks/update/:id', auth, validate(taskSchema), updateTaskById);
router.delete('/tasks/delete/:id', auth,  deleteTaskById);
router.get('/projects/:projectId/tasks',auth,getTasksByProject);

module.exports = router;