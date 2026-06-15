const connection = require('../../db');
const bcrypt = require('bcrypt');

const createProject = async (req, res) => {
    try{
        const { name, description } = req.body;
        const user_id = req.user.id;
        // check iff project already exists
        const [existingProject] = await connection.query('SELECT * FROM projects WHERE name = ?', [name]);
        if(existingProject.length > 0){
            return res.status(400).json({ message: 'Project already exists' });
        }
        
        // insert project in database
        await connection.query('INSERT INTO projects (user_id, name, description) VALUES (?, ? , ?)', [user_id, name, description]);
        return res.status(201).json({ message: 'Project created successfully' });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}


// get all projects for a user
const getProjects = async (req, res) => {
    try{
        const user_id = req.user.id;
        // get projects from database
        const [projects] = await connection.query('SELECT * FROM projects WHERE user_id = ?', [user_id]);
        return res.status(200).json({message: 'Projects retrieved successfully',
            projects
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}




// get project by id 
const getProjectById = async (req, res) => {
    try {
        const user_id = req.user.id;
        const project_id = req.params.id;
        // get project from database
        const [project] = await connection.query('SELECT * FROM projects WHERE id = ? and user_id = ?', 
            [project_id, user_id]
        )
        if(project.length === 0){
            return res.status(404).json({ message: 'Project not found' });
        }
        return res.status(200).json({ message: 'Project retrieved successfully', 
            project: project[0]
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}




// update project by id
const updateProjectById = async (req, res) => {
    try {
        const user_id = req.user.id;
        const project_id = req.params.id;
        const { name, description } = req.body;

        // check if project exists
        const [projectIsExist] = await connection.query('SELECT * FROM projects WHERE id = ? and user_id = ?',
            [project_id, user_id]
        )
        if(projectIsExist.length === 0){
            return res.status(404).json({ message: 'Project not found' });
        }

        // update project in database
        await connection.query('UPDATE projects SET name = ?, description = ? WHERE id = ? and user_id = ?',
            [name, description, project_id, user_id]
        )
        return res.status(200).json({ message: 'Project updated successfully' });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}


//  delete project by id
const deleteProjectById = async (req, res) => {
    try {
        const user_id = req.user.id;
        const project_id = req.params.id;
        // check if project exists
        const [projectIsExist] = await connection.query('SELECT * from projects WHERE id = ? and user_id = ?',
            [project_id, user_id]
        )
        if(projectIsExist.length === 0){
            return res.status(400).json({ message: 'Project not found' });
        }
        // delete project from database
        await connection.query('DELETE FROM projects WHERE id = ? and user_id = ?',
            [project_id, user_id]
        )
        return res.status(200).json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server Error' });
    }
}


module.exports = { createProject, getProjects, getProjectById, updateProjectById, deleteProjectById }