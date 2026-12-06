// PayPal Integration for AfriGlobal Connect Subscriptions
// Configure VITE_PAYPAL_CLIENT_ID and PAYPAL_SECRET in .env

interface PayPalConfig {
  clientId: string;
  environment: 'sandbox' | 'production';
  currency: string;
  intent: 'capture' | 'authorize';
}

interface PayPalOrder {
  id: string;
  status: 'CREATED' | 'SAVED' | 'APPROVED' | 'VOIDED' | 'COMPLETED' | 'PAYER_ACTION_REQUIRED';
  links: Array<{ rel: string; href: string; method: string }>;
  purchase_units: PurchaseUnit[];
  create_time: string;
  update_time: string;
}

interface PurchaseUnit {
  reference_id: string;
  amount: {
    currency_code: string;
    value: string;
    breakdown?: {
      item_total?: { currency_code: string; value: string };
      shipping?: { currency_code: string; value: string };
      tax_total?: { currency_code: string; value: string };
    };
  };
  description?: string;
  custom_id?: string;
  items?: PayPalItem[];
}

interface PayPalItem {
  name: string;
  unit_amount: { currency_code: string; value: string };
  quantity: string;
  description?: string;
  category?: 'DIGITAL' | 'PHYSICAL' | 'DONATION';
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  interval_count: number;
  trial_days?: number;
  features: string[];
}

interface WebhookEvent {
  id: string;
  event_type: string;
  resource: any;
  create_time: string;
}

  // Extracted features to avoid circular reference
const STARTER_FEATURES = [
  'Perfil de empresa verificado',
  'Até 10 listagens ativas',
  '3 leads por mês',
  'Match Score básico',
  'Chat com compradores',
  'Suporte por email',
];

const PROFESSIONAL_FEATURES = [
  'Tudo do Starter +',
  'Listagens ilimitadas',
  'Leads ilimitados',
  'Match Score avançado',
  'Analytics de mercado',
  'Destaque no marketplace',
  'Propostas em PDF',
  'Suporte prioritário',
  'API access (1000 req/mês)',
];

const ENTERPRISE_FEATURES = [
  'Tudo do Professional +',
  'Verificação Nível 4 incluída',
  'Match Score prioritário',
  'Intelligence add-on',
  'Gestão de equipa (até 10 users)',
  'Integração ERP/CRM',
  'Webhooks personalizados',
  'API ilimitado',
  'Gerente de conta dedicado',
  'SLA 99.9%',
  'Financiamento preferencial',
];

class PayPalService {
  private static instance: PayPalService;
  private config: PayPalConfig;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  private constructor() {
    this.config = {
      clientId: import.meta.env.VITE_PAYPAL_CLIENT_ID || '',
      environment: (import.meta.env.VITE_PAYPAL_ENVIRONMENT as 'sandbox' | 'production') || 'sandbox',
      currency: 'USD',
      intent: 'capture',
    };
  }

  static getInstance(): PayPalService {
    if (!PayPalService.instance) {
      PayPalService.instance = new PayPalService();
    }
    return PayPalService.instance;
  }

  private getBaseUrl(): string {
    return this.config.environment === 'production'
      ? 'https://api-m.paypal.com'
      : 'https://api-m.sandbox.paypal.com';
  }

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    if (!this.config.clientId) {
      throw new Error('PayPal Client ID not configured');
    }

    const secret = import.meta.env.PAYPAL_SECRET;
    if (!secret) {
      throw new Error('PayPal Secret not configured (server-side only)');
    }

    const auth = btoa(`${this.config.clientId}:secret`);
    
    // Note: In production, token exchange should happen on backend
    // This is a client-side implementation for demo purposes
    // You MUST implement token exchange on your backend for security
    
    const response = await fetch(`${this.getBaseUrl()}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });

    if (!response.ok) {
      throw new Error('Failed to get PayPal access token');
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    this.tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // 1 min buffer
    
    return this.accessToken!;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = await this.getAccessToken();
    
    const response = await fetch(`${this.getBaseUrl()}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(error.message || `PayPal API error: ${response.status}`);
    }

    return response.json();
  }

  // ========== SUBSCRIPTION PLANS ==========

  async createPlan(plan: SubscriptionPlan): Promise<any> {
    const payload = {
      product_id: await this.getOrCreateProduct(plan.name),
      name: plan.name,
      description: plan.description,
      status: 'ACTIVE',
      billing_cycles: [{
        frequency: {
          interval_unit: plan.interval.toUpperCase(),
          interval_count: plan.interval_count,
        },
        tenure_type: 'REGULAR',
        sequence: 1,
        total_cycles: 0, // 0 = infinite
        pricing_scheme: {
          fixed_price: {
            value: plan.price.toFixed(2),
            currency_code: plan.currency,
          },
        },
      }],
      payment_preferences: {
        auto_bill_outstanding: true,
        setup_fee: { value: '0', currency_code: plan.currency },
        setup_fee_failure_action: 'CONTINUE',
        payment_failure_threshold: 3,
      },
      taxes: { percentage: '0', inclusive: false },
    };

    return this.request('/v1/billing/plans', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getOrCreateProduct(name: string): Promise<string> {
    // Search for existing product
    const products = await this.request<{ products: any[] }>('/v1/catalogs/products?page_size=100');
    
    let product = products.products?.find(p => p.name === name);
    
    if (!product) {
      product = await this.request('/v1/catalogs/products', {
        method: 'POST',
        body: JSON.stringify({
          name,
          description: `AfriGlobal Connect - ${name}`,
          type: 'SERVICE',
          category: 'SOFTWARE',
        }),
      });
    }
    
    return product.id;
  }

  async getPlans(): Promise<any[]> {
    const response = await this.request<{ plans: any[] }>('/v1/billing/plans?page_size=50&status=ACTIVE');
    return response.plans || [];
  }

  async getPlan(planId: string): Promise<any> {
    return this.request(`/v1/billing/plans/${planId}`);
  }

  // ========== SUBSCRIPTIONS ==========

  async createSubscription(planId: string, subscriber: {
    email: string;
    name: string;
    phone?: string;
    shipping_address?: any;
  }, customId?: string): Promise<any> {
    const payload = {
      plan_id: planId,
      start_time: new Date().toISOString(),
      subscriber: {
        name: { given_name: subscriber.name },
        email_address: subscriber.email,
        phone: subscriber.phone ? { phone_number: { national_number: subscriber.phone } } : undefined,
        shipping_address: subscriber.shipping_address,
      },
      application_context: {
        brand_name: 'AfriGlobal Connect',
        locale: 'pt-PT',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'SUBSCRIBE',
        payment_method: {
          payer_selected: 'PAYPAL',
          payee_preferred: 'IMMEDIATE_PAYMENT_REQUIRED',
        },
        return_url: `${window.location.origin}/subscription/success`,
        cancel_url: `${window.location.origin}/subscription/cancel`,
      },
      custom_id: customId,
    };

    return this.request('/v1/billing/subscriptions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getSubscription(subscriptionId: string): Promise<any> {
    return this.request(`/v1/billing/subscriptions/${subscriptionId}`);
  }

  async cancelSubscription(subscriptionId: string, reason: string = 'User requested cancellation'): Promise<void> {
    await this.request(`/v1/billing/subscriptions/${subscriptionId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async suspendSubscription(subscriptionId: string, reason: string): Promise<void> {
    await this.request(`/v1/billing/subscriptions/${subscriptionId}/suspend`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async activateSubscription(subscriptionId: string, reason: string): Promise<void> {
    await this.request(`/v1/billing/subscriptions/${subscriptionId}/activate`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  // ========== ONE-TIME PAYMENTS ==========

  async createOrder(amount: number, currency: string, referenceId: string, items?: PayPalItem[]): Promise<PayPalOrder> {
    const payload = {
      intent: this.config.intent,
      purchase_units: [{
        reference_id: referenceId,
        amount: {
          currency_code: currency,
          value: amount.toFixed(2),
          breakdown: items ? {
            item_total: {
              currency_code: currency,
              value: items.reduce((sum, item) => sum + parseFloat(item.unit_amount.value) * parseInt(item.quantity), 0).toFixed(2),
            },
          } : undefined,
        },
        items,
      }],
      application_context: {
        brand_name: 'AfriGlobal Connect',
        locale: 'pt-PT',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'PAY_NOW',
        return_url: `${window.location.origin}/payment/success`,
        cancel_url: `${window.location.origin}/payment/cancel`,
      },
    };

    return this.request('/v2/checkout/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async captureOrder(orderId: string): Promise<any> {
    return this.request(`/v2/checkout/orders/${orderId}/capture`, {
      method: 'POST',
    });
  }

  async getOrder(orderId: string): Promise<PayPalOrder> {
    return this.request(`/v2/checkout/orders/${orderId}`);
  }

  // ========== WEBHOOKS ==========

  async createWebhook(webhookUrl: string, eventTypes: string[] = [
    'BILLING.SUBSCRIPTION.CREATED',
    'BILLING.SUBSCRIPTION.ACTIVATED',
    'BILLING.SUBSCRIPTION.CANCELLED',
    'BILLING.SUBSCRIPTION.SUSPENDED',
    'BILLING.SUBSCRIPTION.PAYMENT.FAILED',
    'BILLING.SUBSCRIPTION.PAYMENT.COMPLETED',
    'CHECKOUT.ORDER.APPROVED',
    'CHECKOUT.ORDER.COMPLETED',
    'PAYMENT.CAPTURE.COMPLETED',
    'PAYMENT.CAPTURE.DENIED',
    'PAYMENT.CAPTURE.REFUNDED',
  ]): Promise<any> {
    return this.request('/v1/notifications/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: webhookUrl,
        event_types: eventTypes.map(name => ({ name })),
      }),
    });
  }

  async listWebhooks(): Promise<any[]> {
    const response = await this.request<{ webhooks: any[] }>('/v1/notifications/webhooks');
    return response.webhooks || [];
  }

  async deleteWebhook(webhookId: string): Promise<void> {
    await this.request(`/v1/notifications/webhooks/${webhookId}`, {
      method: 'DELETE',
    });
  }

  // ========== VERIFY WEBHOOK SIGNATURE ==========

  verifyWebhookSignature(): boolean {
    // In production, implement proper signature verification
    // This requires the webhook secret from PayPal
    // Implementation depends on your backend framework
    console.warn('Webhook signature verification should be implemented on backend');
    return true;
  }

  // ========== AFRICAN COUNTRIES SUPPORT ==========

  static readonly SUPPORTED_COUNTRIES = [
    { code: 'MZ', name: 'Mozambique', currency: 'MZN', paypal: true },
    { code: 'AO', name: 'Angola', currency: 'AOA', paypal: false },
    { code: 'ZA', name: 'South Africa', currency: 'ZAR', paypal: true },
    { code: 'KE', name: 'Kenya', currency: 'KES', paypal: true },
    { code: 'GH', name: 'Ghana', currency: 'GHS', paypal: true },
    { code: 'NG', name: 'Nigeria', currency: 'NGN', paypal: true },
    { code: 'RW', name: 'Rwanda', currency: 'RWF', paypal: false },
    { code: 'TZ', name: 'Tanzania', currency: 'TZS', paypal: false },
    { code: 'UG', name: 'Uganda', currency: 'UGX', paypal: false },
    { code: 'ZW', name: 'Zimbabwe', currency: 'USD', paypal: true },
    { code: 'ZM', name: 'Zambia', currency: 'ZMW', paypal: false },
    { code: 'MW', name: 'Malawi', currency: 'MWK', paypal: false },
    { code: 'BW', name: 'Botswana', currency: 'BWP', paypal: true },
    { code: 'NA', name: 'Namibia', currency: 'NAD', paypal: false },
    { code: 'SZ', name: 'Eswatini', currency: 'SZL', paypal: false },
    { code: 'LS', name: 'Lesotho', currency: 'LSL', paypal: false },
    { code: 'MU', name: 'Mauritius', currency: 'MUR', paypal: true },
    { code: 'SC', name: 'Seychelles', currency: 'SCR', paypal: false },
    { code: 'KM', name: 'Comoros', currency: 'KMF', paypal: false },
    { code: 'CV', name: 'Cabo Verde', currency: 'CVE', paypal: false },
    { code: 'ST', name: 'São Tomé and Príncipe', currency: 'STN', paypal: false },
  ];

  static isPayPalSupported(countryCode: string): boolean {
    const country = this.SUPPORTED_COUNTRIES.find(c => c.code === countryCode);
    return country?.paypal || false;
  }

  static getCountryCurrency(countryCode: string): string {
    const country = this.SUPPORTED_COUNTRIES.find(c => c.code === countryCode);
    return country?.currency || 'USD';
  }

  // ========== DEFAULT SUBSCRIPTION PLANS ==========

  static readonly DEFAULT_PLANS: SubscriptionPlan[] = [
    {
      id: 'starter',
      name: 'Starter',
      description: 'Para novos negócios - funcionalidades básicas',
      price: 9,
      currency: 'USD',
      interval: 'month',
      interval_count: 1,
      trial_days: 14,
      features: STARTER_FEATURES,
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Para empresas em crescimento',
      price: 29,
      currency: 'USD',
      interval: 'month',
      interval_count: 1,
      trial_days: 14,
      features: PROFESSIONAL_FEATURES,
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'Para grandes empresas e exportadores',
      price: 99,
      currency: 'USD',
      interval: 'month',
      interval_count: 1,
      trial_days: 30,
      features: ENTERPRISE_FEATURES,
    },
    {
      id: 'starter_yearly',
      name: 'Starter (Anual)',
      description: 'Starter com desconto anual',
      price: 90,
      currency: 'USD',
      interval: 'year',
      interval_count: 1,
      trial_days: 14,
      features: STARTER_FEATURES,
    },
    {
      id: 'professional_yearly',
      name: 'Professional (Anual)',
      description: 'Professional com desconto anual',
      price: 290,
      currency: 'USD',
      interval: 'year',
      interval_count: 1,
      trial_days: 14,
      features: PROFESSIONAL_FEATURES,
    },
    {
      id: 'enterprise_yearly',
      name: 'Enterprise (Anual)',
      description: 'Enterprise com desconto anual',
      price: 990,
      currency: 'USD',
      interval: 'year',
      interval_count: 1,
      trial_days: 30,
      features: ENTERPRISE_FEATURES,
    },
  ];
}

export const paypal = PayPalService.getInstance();
export type { 
  SubscriptionPlan, 
  PayPalOrder, 
  PurchaseUnit, 
  PayPalItem, 
  WebhookEvent 
};