import { body, validationResult, ValidationChain } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

const loginValidation: ValidationChain[] = [
  body('email').isEmail().withMessage('Se requiere un email válido').normalizeEmail(),
  body('password').notEmpty().withMessage('La contraseña es requerida'),
];

function validate(req: Request, res: Response, next: NextFunction): void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  next();
}

export { loginValidation, validate };
