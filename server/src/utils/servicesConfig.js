import services from '../../config/services.json' with { type: 'json' };

export function getServiceConfig(serviceType) {
  return services[serviceType];
}

export { services };
