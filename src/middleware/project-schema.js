const Joi = require('joi');

const projectSchema = Joi.object({
    name: Joi.string()
        .min(3)
        .max(150)
        .required(),

    description: Joi.string()
        .allow('')
        .optional()
});

module.exports = {
    projectSchema
};