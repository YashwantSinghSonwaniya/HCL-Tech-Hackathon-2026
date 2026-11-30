import { Router } from 'express';
import multer from 'multer';
import { accountIdParamSchema, createAccountSchema, updateAccountSchema } from '../schemas/accountSchemas.js';
import { validate } from '../middleware/validate.js';
import {
  createAccountController,
  deleteDocumentController,
  getAccountController,
  updateAccountController,
  uploadDocumentController,
} from '../controllers/accountController.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (['application/pdf', 'image/jpeg', 'image/png'].includes(file.mimetype)) return callback(null, true);
    return callback(Object.assign(new Error('Only PDF, JPG, and PNG files are allowed'), { status: 400 }));
  },
});

export const accountRouter = Router();
accountRouter.post('/', validate(createAccountSchema), createAccountController);
accountRouter.get('/:accountId', validate(accountIdParamSchema, 'params'), getAccountController);
accountRouter.put('/:accountId', validate(accountIdParamSchema, 'params'), validate(updateAccountSchema), updateAccountController);
accountRouter.post('/:accountId/documents', validate(accountIdParamSchema, 'params'), upload.single('document'), uploadDocumentController);
accountRouter.delete('/:accountId/documents/:storageKey', validate(accountIdParamSchema, 'params'), deleteDocumentController);
