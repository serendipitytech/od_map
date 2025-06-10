interface GeocodingInput {
  title: string;
  address: string;
  type: string;
}

export interface GeocodingResult {
  title: string;
  address: string;
  type: string;
  lat: number;
  lng: number;
}

interface CachedGeocodingResult extends GeocodingResult {
  lastUpdated: number;
}

const CACHE_KEY = 'geocoded_addresses_cache';
const CACHE_EXPIRY = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds

// Helper to get cache from localStorage
const getCache = (): Record<string, CachedGeocodingResult> => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : {};
  } catch (error) {
    console.warn('Failed to read geocoding cache:', error);
    return {};
  }
};

// Helper to save cache to localStorage
const saveCache = (cache: Record<string, CachedGeocodingResult>) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.warn('Failed to save geocoding cache:', error);
  }
};

// Helper to create a unique key for an address
const getAddressKey = (address: string): string => {
  return address.toLowerCase().trim();
};

export const geocodeAddresses = async (addresses: { title: string; address: string; type: string }[]): Promise<GeocodingResult[]> => {
  const cache = getCache();
  const now = Date.now();
  const results: GeocodingResult[] = [];
  const addressesToGeocode: { title: string; address: string; type: string }[] = [];

  // First, check cache for each address
  for (const addr of addresses) {
    const key = getAddressKey(addr.address);
    const cached = cache[key];

    if (cached && (now - cached.lastUpdated) < CACHE_EXPIRY) {
      // Use cached result if it exists and isn't expired
      results.push({
        title: addr.title,
        address: addr.address,
        type: addr.type,
        lat: cached.lat,
        lng: cached.lng
      });
    } else {
      // Add to list of addresses that need geocoding
      addressesToGeocode.push(addr);
    }
  }

  // If we have addresses to geocode, process them
  if (addressesToGeocode.length > 0) {
    for (const addr of addressesToGeocode) {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addr.address)}&limit=1`,
          {
            headers: {
              'Accept-Language': 'en-US,en;q=0.9',
              'User-Agent': 'VolusiaCountyNarcanMap/1.0'
            }
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (data && data.length > 0) {
          const result: GeocodingResult = {
            title: addr.title,
            address: addr.address,
            type: addr.type,
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon)
          };

          // Cache the result
          cache[getAddressKey(addr.address)] = {
            ...result,
            lastUpdated: now
          };

          results.push(result);
        } else {
          console.warn(`No results found for address: ${addr.address}`);
        }

        // Respect Nominatim's usage policy
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Error geocoding address ${addr.address}:`, error);
      }
    }

    // Save updated cache
    saveCache(cache);
  }

  return results;
}; 