require('dotenv').config();
require('./db');

const express = require('express');
const app = express();

const authRoutes = require('./src/routes/auth-rotes');
const projectRoutes = require('./src/routes/project-routes');
const taskRoutes = require('./src/routes/task-routes');

app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use('/', authRoutes);
app.use('/', projectRoutes);
app.use('/', taskRoutes);

app.listen(process.env.PORT || 3000, () => {
    console.log('Server is running on port 3000');
});