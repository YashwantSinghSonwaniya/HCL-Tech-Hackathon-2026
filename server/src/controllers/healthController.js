import { getHealth } from '../services/healthService.js';

export async function healthController(_request, response, next) {
  try {
    return response.json(await getHealth());
  } catch (error) {
    return next(error);
  }
}
