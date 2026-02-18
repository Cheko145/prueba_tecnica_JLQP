import { body, ValidationChain } from 'express-validator';

const createUserValidation: ValidationChain[] = [
  body('email').isEmail().withMessage('Se requiere un email válido').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres'),
  body('firstName').notEmpty().withMessage('El nombre es requerido').trim(),
  body('lastName').notEmpty().withMessage('El apellido es requerido').trim(),
  body('roleId').isInt({ min: 1 }).withMessage('Se requiere un ID de rol válido'),
  body('agencyId').isUUID().withMessage('Se requiere un ID de agencia válido'),
];

export { createUserValidation };
