export function getGoogleMapsApiKey(): string {
  return "";
}

export function hasGoogleMapsLoaded(): boolean {
  return false;
}

export interface LegacyGeocoder {
  geocode: (
    request: { address?: string; location?: { lat: number; lng: number } },
    callback: (
      results: Array<{
        address_components?: Array<{
          long_name?: string;
          short_name?: string;
          types?: string[];
        }>;
      }> | null,
      status: string,
    ) => void,
  ) => void;
}

export function safeCreateGeocoder(): LegacyGeocoder | null {
  return null;
}
