const connection = require('../../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


// register function
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        // check if user already exists
        const [existingUser] = await connection.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }
        // hash the password
        const hashedPassword = await bcrypt.hash(password, 6);
        // insert user in database
        await connection.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]);
            return res.status(201).json({ message: 'User register successfully' });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}


// login function
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // check if user exists
        const [user] = await connection.query('SELECT * FROM users WHERE email = ?' , [email]);
        if( user.length === 0){
            return res.status(400).json({ message: 'User not found. Please register first' });         
        }
        // match the password
        const isMatch = await bcrypt.compare(password, user[0].password);
        if(!isMatch){
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        // generate token
        const token = jwt.sign({ id: user[0].id, email: user[0].email }, 
            process.env.JWT_SECRET_KEY, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }); 
            return res.status(200).json({ message: 'Login successfully', token });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal Server Error' });
    
    }
}

module.exports = {  register, login}

