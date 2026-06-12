const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const connection = require('../../db');
const { register , getProjects , getProjectById , updateProjectById , deleteProjectById} = require('../controllers/project-controller');

router.post('/projects/register', auth, register);
router.get('/projects/get', auth, getProjects);
router.get('/projects/get/:id', auth, getProjectById);
router.put('/projects/update/:id', auth, updateProjectById);
router.delete('/projects/delete/:id', auth, deleteProjectById);


module.exports = router;