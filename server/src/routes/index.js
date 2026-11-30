import { Router } from 'express';
import { healthRouter } from './healthRoutes.js';
import { serviceRouter } from './serviceRoutes.js';
import { accountRouter } from './accountRoutes.js';
import { verificationRouter } from './verificationRoutes.js';
import { employeeRouter } from './employeeRoutes.js';

export const apiRouter = Router();
apiRouter.use('/health', healthRouter);
apiRouter.use('/services', serviceRouter);
apiRouter.use('/accounts', accountRouter);
apiRouter.use('/accounts', verificationRouter);
apiRouter.use('/employee', employeeRouter);
