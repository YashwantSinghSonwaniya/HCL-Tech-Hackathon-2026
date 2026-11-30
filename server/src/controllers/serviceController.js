import { services } from '../utils/servicesConfig.js';

export function listServices(_request, response) {
  return response.json({ services });
}
