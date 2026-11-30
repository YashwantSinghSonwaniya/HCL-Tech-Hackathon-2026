import {
  getApplicationDetail,
  listApplicationsHistory,
  submitEmployeeDecision,
} from '../services/employeeService.js';

export async function listApplicationsController(_request, response, next) {
  try {
    return response.json(await listApplicationsHistory());
  } catch (error) {
    return next(error);
  }
}

export async function getApplicationDetailController(request, response, next) {
  try {
    return response.json(await getApplicationDetail(request.params.accountId));
  } catch (error) {
    return next(error);
  }
}

export async function submitEmployeeDecisionController(request, response, next) {
  try {
    const account = await submitEmployeeDecision(request.params.accountId, request.body);
    return response.json({ account });
  } catch (error) {
    return next(error);
  }
}
