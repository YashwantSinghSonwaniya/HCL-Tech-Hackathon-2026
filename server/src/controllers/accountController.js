import { createAccount, getAccount, updateAccount } from '../services/accountService.js';
import { deleteStoredDocument, storeDocument } from '../services/documentService.js';

export async function createAccountController(request, response, next) {
  try {
    return response.status(201).json({ account: await createAccount(request.body) });
  } catch (error) {
    return next(error);
  }
}

export async function getAccountController(request, response, next) {
  try {
    const account = await getAccount(request.params.accountId);
    if (!account) {
      const error = new Error('Account not found');
      error.status = 404;
      throw error;
    }
    return response.json({ account });
  } catch (error) {
    return next(error);
  }
}

export async function updateAccountController(request, response, next) {
  try {
    return response.json({ account: await updateAccount(request.params.accountId, request.body) });
  } catch (error) {
    return next(error);
  }
}

export async function uploadDocumentController(request, response, next) {
  try {
    if (!request.file) {
      const error = new Error('A document file is required');
      error.status = 400;
      throw error;
    }
    const account = await getAccount(request.params.accountId);
    if (!account) {
      const error = new Error('Account not found');
      error.status = 404;
      throw error;
    }
    return response.status(201).json({ account: await storeDocument(account, request.body.type, request.file) });
  } catch (error) {
    return next(error);
  }
}

export async function deleteDocumentController(request, response, next) {
  try {
    const account = await deleteStoredDocument(request.params.accountId, request.params.storageKey);
    return response.json({ account });
  } catch (error) {
    return next(error);
  }
}
