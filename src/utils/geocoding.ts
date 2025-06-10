interface GeocodingInput {
  title: string;
  address: string;
  type: string;
}

export interface GeocodingResult {
  title: string;
  address: string;
  lat: number;
  lng: number;
  type: string;
}

export async function geocodeAddress(input: GeocodingInput): Promise<GeocodingResult> {
  const searchAddress = `${input.address}, Volusia County, FL`;
  const encodedAddress = encodeURIComponent(searchAddress);
  
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&limit=1`,
      {
        headers: {
          'User-Agent': 'OD_Map_Application'
        }
      }
    );
    const data = await response.json();
    if (data && data.length > 0) {
      return {
        title: input.title,
        address: input.address,
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        type: input.type
      };
    }
    throw new Error('No results found');
  } catch (error) {
    console.error('Geocoding error:', error);
    throw error;
  }
}

export async function geocodeAddresses(inputs: GeocodingInput[]): Promise<GeocodingResult[]> {
  const results: GeocodingResult[] = [];
  for (const input of inputs) {
    try {
      const result = await geocodeAddress(input);
      results.push(result);
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Failed to geocode address: ${input.address}`, error);
    }
  }
  return results;
} 