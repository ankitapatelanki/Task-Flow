const connection = require('../../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    try {
        const { title, description, status, priority, due_date, project_id } = req.body;
        const id = req.user.id;
        // for debugging purposes
            console.log("project_id =", project_id);
            console.log("user_id =", id);

        // check if project exists and belongs to the user
        const [project] = await connection.query('SELECT * FROM projects WHERE id = ? AND id = ?', 
            [project_id, id]
        )
       
        // insert task in database
     await connection.query(
  `INSERT INTO tasks
  (project_id, title, description, status, priority, due_date)
  VALUES (?, ?, ?, ?, ?, ?)`,
  [project_id, title, description, status, priority, due_date]
);
        return res.status(201).json({ message: 'Task created successfully' ,
            project: project[0]
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}


// get tasks by id
const getTaskById = async (req, res) => {
    try {

        const taskId = req.params.id;
        const user_id = req.user.id;

        console.log("taskId =", taskId);
        console.log("user_id =", user_id);

        const [task] = await connection.query(
            `SELECT t.*
             FROM tasks t
             JOIN projects p ON t.project_id = p.id
             WHERE t.id = ? AND p.user_id = ?`,
            [taskId, user_id]
        );

        if (task.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        return res.status(200).json({
            task: task[0]
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};



// update task by id
const updateTaskById = async (req, res) => {
    try {
        const taskId = req.params.id;
        const user_id = req.user.id;
        // check if task exists 
        const [task] = await connection.query(
            'SELECT t.* FROM tasks t JOIN projects p ON t.project_id = p.id WHERE t.id = ? AND p.user_id = ?',
            [taskId, user_id]
        );

        if (task.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }
        return res.status(200).json({ 
            message: 'Task updated successfuly',
            task: task[0]
        })

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}




//  delete task by id
const deleteTaskById = async (req, res) => {
    try {
        const taskId = req.params.id;
        const user_id = req.user.id;
        // check if task exists
        const [task] = await connection.query(
            'SELECT t.* FROM tasks t JOIN projects p ON t.project_id = p.id WHERE t.id = ? AND p.user_id = ?',
            [taskId, user_id]
        );
        if (task.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            })
        } return res.status(200).json({
            message: 'Task deleted successfully'
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}


module.exports = { register, getTaskById , updateTaskById, deleteTaskById }