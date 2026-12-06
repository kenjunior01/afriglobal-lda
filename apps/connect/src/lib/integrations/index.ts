// AfriGlobal Connect Integrations
// Central export for all third-party integrations

export * from './googleMaps';
export * from './paypal';

// ========== INTEGRATION STATUS ==========

export interface IntegrationStatus {
  name: string;
  configured: boolean;
  enabled: boolean;
  lastSync?: string;
  error?: string;
}

export const INTEGRATIONS = {
  googleMaps: {
    name: 'Google Maps',
    description: 'Geocoding, Places Autocomplete, Map display for African regions',
    requiredEnv: ['VITE_GOOGLE_MAPS_API_KEY'],
    features: ['address-autocomplete', 'geocoding', 'reverse-geocoding', 'map-display', 'african-countries-data'],
  },
  paypal: {
    name: 'PayPal',
    description: 'Subscription payments, one-time payments, webhooks',
    requiredEnv: ['VITE_PAYPAL_CLIENT_ID', 'PAYPAL_SECRET'],
    features: ['subscriptions', 'one-time-payments', 'webhooks', 'african-countries-support', 'multi-currency'],
    supportedCountries: ['MZ', 'ZA', 'KE', 'GH', 'NG', 'ZW', 'BW', 'MU', 'US', 'EU'],
  },
  // Future integrations
  stripe: {
    name: 'Stripe',
    description: 'Alternative payment processor',
    requiredEnv: ['VITE_STRIPE_PUBLISHABLE_KEY', 'STRIPE_SECRET_KEY'],
    features: ['subscriptions', 'one-time-payments', 'webhooks'],
  },
  flutterwave: {
    name: 'Flutterwave',
    description: 'African payment methods (M-Pesa, Bank Transfer, Card)',
    requiredEnv: ['FLUTTERWAVE_PUBLIC_KEY', 'FLUTTERWAVE_SECRET_KEY'],
    features: ['mobile-money', 'bank-transfer', 'card', 'ussd', 'african-countries'],
  },
  whatsapp: {
    name: 'WhatsApp Business',
    description: 'Notifications and chat integration',
    requiredEnv: ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID'],
    features: ['notifications', 'chat', 'templates'],
  },
  sendgrid: {
    name: 'SendGrid',
    description: 'Transactional and marketing emails',
    requiredEnv: ['SENDGRID_API_KEY'],
    features: ['transactional-emails', 'marketing', 'templates'],
  },
} as const;

export type IntegrationName = keyof typeof INTEGRATIONS;

export function getIntegrationStatus(name: IntegrationName): IntegrationStatus {
  const integration = INTEGRATIONS[name];
  const missingEnv = integration.requiredEnv.filter(env => !import.meta.env[env]);
  
  return {
    name: integration.name,
    configured: missingEnv.length === 0,
    enabled: missingEnv.length === 0,
    error: missingEnv.length > 0 ? `Missing: ${missingEnv.join(', ')}` : undefined,
  };
}

export function getAllIntegrationStatuses(): IntegrationStatus[] {
  return Object.keys(INTEGRATIONS).map(name => getIntegrationStatus(name as IntegrationName));
}