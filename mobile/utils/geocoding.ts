export interface GeocodingResult {
  lat: string;
  lon: string;
  display_name: string;
  address: {
    house_number?: string;
    road?: string;
    neighbourhood?: string;
    suburb?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
    country_code?: string;
  };
}

export interface GeocodingOptions {
  address: string;
  format?: 'json' | 'xml';
  limit?: number;
  countrycodes?: string;
}

export const geocodeAddress = async (
  address: string,
  options: Partial<GeocodingOptions> = {}
): Promise<GeocodingResult[]> => {
  try {
    const baseUrl = 'https://nominatim.openstreetmap.org/search';
    
    const params = new URLSearchParams({
      q: address,
      format: options.format || 'json',
      limit: options.limit?.toString() || '1',
      addressdetails: '1',
      countrycodes: options.countrycodes || 'br',
    });

    const response = await fetch(`${baseUrl}?${params.toString()}`, {
      headers: {
        'Accept-Language': 'pt-BR,pt;q=0.9',
        'User-Agent': 'EcoSinosApp/1.0 (contact@ecosinos.com.br)',
      },
    });

    if (!response.ok) {
      throw new Error(`Erro na requisição de geocodificação: ${response.status}`);
    }

    const results: GeocodingResult[] = await response.json();
    
    if (!results || results.length === 0) {
      throw new Error('Endereço não encontrado');
    }

    return results;
  } catch (error) {
    console.error('Erro no geocoding:', error);
    throw new Error('Não foi possível obter as coordenadas do endereço');
  }
};

export const geocodeFullAddress = async (
  street: string,
  number: string,
  neighborhood: string,
  city: string,
  state: string,
  zipCode: string,
  country: string = 'Brasil'
): Promise<{ lat: number; lng: number }> => {
  try {
    const addressParts = [
      `${street} ${number}`.trim(),
      neighborhood,
      city,
      state,
      zipCode,
      country
    ].filter(part => part && part.trim() !== '');

    const fullAddress = addressParts.join(', ');
    
    const results = await geocodeAddress(fullAddress, {
      limit: 1,
      countrycodes: 'br'
    });

    if (results.length === 0) {
      throw new Error('Endereço não encontrado');
    }

    const { lat, lon } = results[0];
    
    return {
      lat: Number(lat),
      lng: Number(lon),
    };
  } catch (error) {
    console.error('Erro ao geocodificar endereço completo:', error);
    throw error;
  }
};