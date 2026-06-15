const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const connection = require('../../db');
const  validate  = require('.././validators/validator');
const { projectSchema } = require('../middleware/project-schema');
const { createProject , getProjects , getProjectById , updateProjectById , deleteProjectById} = require('../controllers/project-controller');

router.post('/projects/create', auth, validate(projectSchema), createProject);
router.get('/projects/get', auth, getProjects);
router.get('/projects/get/:id', auth, getProjectById);
router.put('/projects/update/:id', auth, validate(projectSchema), updateProjectById);
router.delete('/projects/delete/:id', auth, deleteProjectById);


module.exports = router;