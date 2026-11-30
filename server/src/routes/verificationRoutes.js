import { Router } from 'express';
import { accountIdParamSchema } from '../schemas/accountSchemas.js';
import { validate } from '../middleware/validate.js';
import { verifyAccountController } from '../controllers/verificationController.js';

export const verificationRouter = Router();

verificationRouter.post(
  '/:accountId/verify',
  validate(accountIdParamSchema, 'params'),
  verifyAccountController,
);
