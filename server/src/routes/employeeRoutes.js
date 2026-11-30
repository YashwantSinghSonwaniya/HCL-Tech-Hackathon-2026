import { Router } from 'express';
import { accountIdParamSchema, employeeDecisionSchema } from '../schemas/accountSchemas.js';
import { validate } from '../middleware/validate.js';
import {
  getApplicationDetailController,
  listApplicationsController,
  submitEmployeeDecisionController,
} from '../controllers/employeeController.js';

export const employeeRouter = Router();

employeeRouter.get('/applications', listApplicationsController);
employeeRouter.get(
  '/applications/:accountId',
  validate(accountIdParamSchema, 'params'),
  getApplicationDetailController,
);
employeeRouter.post(
  '/applications/:accountId/decision',
  validate(accountIdParamSchema, 'params'),
  validate(employeeDecisionSchema),
  submitEmployeeDecisionController,
);
