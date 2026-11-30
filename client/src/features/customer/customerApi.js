import http from '../../api/http.js';

export async function fetchServices() {
  const { data } = await http.get('/services');
  return data.services;
}

export async function fetchCustomerAccount(accountId) {
  const { data } = await http.get(`/accounts/${accountId}`);
  return data.account;
}

export async function createCustomerAccount({ serviceType, enteredData }) {
  const { data } = await http.post('/accounts', { serviceType, enteredData });
  return data.account;
}

export async function updateCustomerAccount(accountId, payload) {
  const { data } = await http.put(`/accounts/${accountId}`, payload);
  return data.account;
}

export async function uploadCustomerDocument(accountId, type, file) {
  const body = new FormData();
  body.append('type', type);
  body.append('document', file);
  const { data } = await http.post(`/accounts/${accountId}/documents`, body, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.account;
}

export async function deleteCustomerDocument(accountId, storageKey) {
  const { data } = await http.delete(`/accounts/${accountId}/documents/${storageKey}`);
  return data.account;
}

export async function verifyCustomerDocuments(accountId) {
  const { data } = await http.post(`/accounts/${accountId}/verify`, {}, { timeout: 65000 });
  return data;
}
