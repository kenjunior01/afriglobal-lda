// Google Maps Integration for AfriGlobal Connect
// Configure VITE_GOOGLE_MAPS_API_KEY in .env

interface AddressComponent {
  long_name: string;
  short_name: string;
  types: string[];
}

interface PlaceResult {
  place_id: string;
  formatted_address: string;
  name: string;
  geometry: {
    location: { lat: number; lng: number };
    viewport?: any;
  };
  address_components?: AddressComponent[];
  types: string[];
}

interface AutocompleteOptions {
  componentRestrictions?: { country: string | string[] };
  types?: string[];
  fields?: string[];
  bounds?: any;
  strictBounds?: boolean;
}

class GoogleMapsService {
  private static instance: GoogleMapsService;
  private map: any = null;
  private autocompleteService: any = null;
  private placesService: any = null;
  private geocoder: any = null;
  private isLoaded = false;
  private loadPromise: Promise<void> | null = null;

  private constructor() {}

  static getInstance(): GoogleMapsService {
    if (!GoogleMapsService.instance) {
      GoogleMapsService.instance = new GoogleMapsService();
    }
    return GoogleMapsService.instance;
  }

  async load(): Promise<void> {
    if (this.isLoaded) return;
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = new Promise((resolve, reject) => {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        reject(new Error('VITE_GOOGLE_MAPS_API_KEY not configured'));
        return;
      }

      // Check if already loaded
      if (window.google && window.google.maps) {
        this.initServices();
        this.isLoaded = true;
        resolve();
        return;
      }

      // Load Google Maps API
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&region=AF&language=pt`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        this.initServices();
        this.isLoaded = true;
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load Google Maps API'));
      document.head.appendChild(script);
    });

    return this.loadPromise;
  }

  private initServices(): void {
    this.autocompleteService = new window.google.maps.places.AutocompleteService();
    this.geocoder = new window.google.maps.Geocoder();
    // PlacesService requires a map or div
    const tempDiv = document.createElement('div');
    this.placesService = new window.google.maps.places.PlacesService(tempDiv);
  }

  // ========== PLACES AUTOCOMPLETE ==========

  async getPlacePredictions(
    input: string,
    options: AutocompleteOptions = {}
  ): Promise<PlaceResult[]> {
    await this.load();

    const defaultOptions: AutocompleteOptions = {
      componentRestrictions: { country: 'af' }, // Africa region
      types: ['geocode', 'establishment', '(regions)'],
      ...options,
    };

    return new Promise((resolve) => {
      this.autocompleteService!.getPlacePredictions(
        { input, ...defaultOptions },
        (predictions: any[] | null, status: string) => {
          if (status === 'OK' && predictions) {
            resolve(predictions.map((p: any) => ({
              place_id: p.place_id,
              formatted_address: p.description,
              name: p.structured_formatting?.main_text || p.description,
              types: p.types || [],
              geometry: { location: { lat: 0, lng: 0 } }, // Will be filled by getPlaceDetails
            })));
          } else {
            resolve([]);
          }
        }
      );
    });
  }

  async getPlaceDetails(placeId: string): Promise<PlaceResult | null> {
    await this.load();

    return new Promise((resolve) => {
      this.placesService!.getDetails(
        { placeId, fields: ['place_id', 'formatted_address', 'name', 'geometry', 'address_components', 'types'] },
        (place: any, status: string) => {
          if (status === 'OK' && place) {
            resolve({
              place_id: place.place_id!,
              formatted_address: place.formatted_address!,
              name: place.name!,
              geometry: place.geometry!,
              address_components: place.address_components,
              types: place.types || [],
            });
          } else {
            resolve(null);
          }
        }
      );
    });
  }

  // ========== GEOCODING ==========

  async geocodeAddress(address: string): Promise<PlaceResult[]> {
    await this.load();

    return new Promise((resolve) => {
      this.geocoder!.geocode({ address, region: 'AF' }, (results: any[], status: string) => {
        if (status === 'OK' && results) {
          resolve(results.map((r: any) => ({
            place_id: r.place_id,
            formatted_address: r.formatted_address,
            name: r.formatted_address,
            geometry: r.geometry,
            address_components: r.address_components,
            types: r.types,
          })));
        } else {
          resolve([]);
        }
      });
    });
  }

  async reverseGeocode(lat: number, lng: number): Promise<PlaceResult | null> {
    await this.load();

    return new Promise((resolve) => {
      this.geocoder!.geocode({ location: { lat, lng } }, (results: any[], status: string) => {
        if (status === 'OK' && results?.[0]) {
          const r = results[0];
          resolve({
            place_id: r.place_id,
            formatted_address: r.formatted_address,
            name: r.formatted_address,
            geometry: r.geometry,
            address_components: r.address_components,
            types: r.types,
          });
        } else {
          resolve(null);
        }
      });
    });
  }

  // ========== MAP UTILITIES ==========

  initializeMap(element: HTMLElement, options: any = {}): any {
    this.map = new window.google.maps.Map(element, {
      center: { lat: -18.6657, lng: 35.5296 }, // Center of Africa
      zoom: 4,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      ...options,
    });
    return this.map;
  }

  getMap(): any {
    return this.map;
  }

  // ========== AFRICAN COUNTRIES DATA ==========

  static readonly AFRICAN_COUNTRIES = [
    { code: 'DZ', name: 'Algeria', center: { lat: 28.0339, lng: 1.6596 } },
    { code: 'AO', name: 'Angola', center: { lat: -11.2027, lng: 17.8739 } },
    { code: 'BJ', name: 'Benin', center: { lat: 9.3077, lng: 2.3158 } },
    { code: 'BW', name: 'Botswana', center: { lat: -22.3285, lng: 24.6849 } },
    { code: 'BF', name: 'Burkina Faso', center: { lat: 12.2383, lng: -1.5616 } },
    { code: 'BI', name: 'Burundi', center: { lat: -3.3731, lng: 29.9189 } },
    { code: 'CV', name: 'Cabo Verde', center: { lat: 16.5388, lng: -23.0418 } },
    { code: 'CM', name: 'Cameroon', center: { lat: 7.3697, lng: 12.3547 } },
    { code: 'CF', name: 'Central African Republic', center: { lat: 6.6111, lng: 20.9394 } },
    { code: 'TD', name: 'Chad', center: { lat: 15.4542, lng: 18.7322 } },
    { code: 'KM', name: 'Comoros', center: { lat: -11.8750, lng: 43.8722 } },
    { code: 'CG', name: 'Congo', center: { lat: -0.2280, lng: 15.8277 } },
    { code: 'CD', name: 'DR Congo', center: { lat: -4.0383, lng: 21.7587 } },
    { code: 'CI', name: "Côte d'Ivoire", center: { lat: 7.5400, lng: -5.5471 } },
    { code: 'DJ', name: 'Djibouti', center: { lat: 11.8251, lng: 42.5903 } },
    { code: 'EG', name: 'Egypt', center: { lat: 26.8206, lng: 30.8025 } },
    { code: 'GQ', name: 'Equatorial Guinea', center: { lat: 1.6508, lng: 10.2679 } },
    { code: 'ER', name: 'Eritrea', center: { lat: 15.1794, lng: 39.7823 } },
    { code: 'SZ', name: 'Eswatini', center: { lat: -26.5225, lng: 31.4659 } },
    { code: 'ET', name: 'Ethiopia', center: { lat: 9.1450, lng: 40.4897 } },
    { code: 'GA', name: 'Gabon', center: { lat: -0.8037, lng: 11.6094 } },
    { code: 'GM', name: 'Gambia', center: { lat: 13.4432, lng: -15.3101 } },
    { code: 'GH', name: 'Ghana', center: { lat: 7.9465, lng: -1.0232 } },
    { code: 'GN', name: 'Guinea', center: { lat: 9.9456, lng: -9.6966 } },
    { code: 'GW', name: 'Guinea-Bissau', center: { lat: 11.8037, lng: -15.1804 } },
    { code: 'KE', name: 'Kenya', center: { lat: -0.0236, lng: 37.9062 } },
    { code: 'LS', name: 'Lesotho', center: { lat: -29.6099, lng: 28.2336 } },
    { code: 'LR', name: 'Liberia', center: { lat: 6.4281, lng: -9.4295 } },
    { code: 'LY', name: 'Libya', center: { lat: 26.3351, lng: 17.2283 } },
    { code: 'MG', name: 'Madagascar', center: { lat: -18.7669, lng: 46.8691 } },
    { code: 'MW', name: 'Malawi', center: { lat: -13.2543, lng: 34.3015 } },
    { code: 'ML', name: 'Mali', center: { lat: 17.5707, lng: -3.9962 } },
    { code: 'MR', name: 'Mauritania', center: { lat: 21.0079, lng: -10.9408 } },
    { code: 'MU', name: 'Mauritius', center: { lat: -20.3484, lng: 57.5522 } },
    { code: 'MA', name: 'Morocco', center: { lat: 31.7917, lng: -7.0926 } },
    { code: 'MZ', name: 'Mozambique', center: { lat: -18.6657, lng: 35.5296 } },
    { code: 'NA', name: 'Namibia', center: { lat: -22.9576, lng: 18.4904 } },
    { code: 'NE', name: 'Niger', center: { lat: 17.6078, lng: 8.0817 } },
    { code: 'NG', name: 'Nigeria', center: { lat: 9.0820, lng: 8.6753 } },
    { code: 'RW', name: 'Rwanda', center: { lat: -1.9403, lng: 29.8739 } },
    { code: 'ST', name: 'São Tomé and Príncipe', center: { lat: 0.1864, lng: 6.6131 } },
    { code: 'SN', name: 'Senegal', center: { lat: 14.4974, lng: -14.4524 } },
    { code: 'SC', name: 'Seychelles', center: { lat: -4.6796, lng: 55.4920 } },
    { code: 'SL', name: 'Sierra Leone', center: { lat: 8.4606, lng: -11.7799 } },
    { code: 'SO', name: 'Somalia', center: { lat: 5.1521, lng: 46.1996 } },
    { code: 'ZA', name: 'South Africa', center: { lat: -30.5595, lng: 22.9375 } },
    { code: 'SS', name: 'South Sudan', center: { lat: 6.8770, lng: 31.3070 } },
    { code: 'SD', name: 'Sudan', center: { lat: 12.8628, lng: 30.2176 } },
    { code: 'TZ', name: 'Tanzania', center: { lat: -6.3690, lng: 34.8888 } },
    { code: 'TG', name: 'Togo', center: { lat: 8.6195, lng: 0.8248 } },
    { code: 'TN', name: 'Tunisia', center: { lat: 33.8869, lng: 9.5375 } },
    { code: 'UG', name: 'Uganda', center: { lat: 1.3733, lng: 32.2903 } },
    { code: 'ZM', name: 'Zambia', center: { lat: -13.1339, lng: 27.8493 } },
    { code: 'ZW', name: 'Zimbabwe', center: { lat: -19.0154, lng: 29.1549 } },
  ];

  static getCountryByCode(code: string) {
    return this.AFRICAN_COUNTRIES.find(c => c.code === code);
  }

  static getCountryCenter(code: string): { lat: number; lng: number } | null {
    const country = this.getCountryByCode(code);
    return country?.center || null;
  }

  // ========== PLACE TYPES FOR AFRICA ==========

  static readonly PLACE_TYPES = {
    regions: ['country', 'administrative_area_level_1', 'administrative_area_level_2', 'locality'],
    cities: ['locality', 'administrative_area_level_3'],
    establishments: ['establishment', 'point_of_interest'],
    businesses: ['store', 'shopping_mall', 'market', 'warehouse', 'factory'],
    logistics: ['truck_stop', 'gas_station', 'parking', 'transit_station', 'airport', 'port'],
    agriculture: ['farm', 'agricultural_land', 'silos'],
  };

  // ========== UTILITY ==========

  static formatAddressComponents(components: AddressComponent[]): {
    country?: string;
    state?: string;
    city?: string;
    district?: string;
    neighborhood?: string;
    street?: string;
    number?: string;
    postalCode?: string;
  } {
    const result: any = {};
    for (const component of components) {
      if (component.types.includes('country')) result.country = component.long_name;
      if (component.types.includes('administrative_area_level_1')) result.state = component.long_name;
      if (component.types.includes('administrative_area_level_2')) result.city = component.long_name;
      if (component.types.includes('administrative_area_level_3')) result.district = component.long_name;
      if (component.types.includes('neighborhood') || component.types.includes('sublocality')) result.neighborhood = component.long_name;
      if (component.types.includes('route')) result.street = component.long_name;
      if (component.types.includes('street_number')) result.number = component.long_name;
      if (component.types.includes('postal_code')) result.postalCode = component.long_name;
    }
    return result;
  }
}

export const googleMaps = GoogleMapsService.getInstance();
export type { PlaceResult, AddressComponent, AutocompleteOptions };
export { GoogleMapsService };