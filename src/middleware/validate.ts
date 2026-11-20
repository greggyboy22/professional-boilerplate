import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '../utils/errors';

type ValidationSource = 'body' | 'params' | 'query';

export const validate = (
    schema: Joi.ObjectSchema,
    source: ValidationSource = 'body'
) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,
            stripUnknown: true,
            convert: true,
        });

        if (error) {
            const details = error.details.map((detail) => ({
                field: detail.path.join('.'),
                message: detail.message,
                type: detail.type,
            }));

            const message = details.map((d) => d.message).join(', ');

            return next(new ValidationError(message, details));
        }

        if (source === 'query') {
            const queryObj = req.query as Record<string, unknown>;
            Object.keys(queryObj).forEach((key) => {
                delete queryObj[key];
            });
            Object.assign(queryObj, value);
        } else if (source === 'params') {
            Object.assign(req.params, value);
        } else {
            req.body = value;
        }

        return next();
    };
};