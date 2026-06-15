const Joi = require('joi');

const taskSchema = Joi.object({
    project_id: Joi.number().required(),

    title: Joi.string()
        .max(200)
        .required(),

    description: Joi.string()
        .allow('')
        .optional(),

    status: Joi.string()
        .valid('todo', 'in_progress', 'done')
        .required(),

    priority: Joi.string()
        .valid('low', 'medium', 'high')
        .required(),

    due_date: Joi.date().required()
});

module.exports = {
    taskSchema
};