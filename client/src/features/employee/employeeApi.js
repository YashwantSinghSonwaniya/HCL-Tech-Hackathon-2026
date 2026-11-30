import http from '../../api/http.js';

export async function fetchEmployeeDashboard() {
  const { data } = await http.get('/employee/applications');
  return data;
}

export async function fetchEmployeeApplication(accountId) {
  const { data } = await http.get(`/employee/applications/${accountId}`);
  return data;
}

export async function submitEmployeeDecision(accountId, payload) {
  const { data } = await http.post(`/employee/applications/${accountId}/decision`, payload);
  return data.account;
}
