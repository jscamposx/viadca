import { useState, useEffect } from "react";
import { searchLocations } from "@/shared/services/geocodingService";
import type { LugarEncontrado } from "@/shared/services/geocodingService";
import { FiSearch, FiMapPin, FiX } from "react-icons/fi";

/** El lugar que se entrega al elegir un resultado. */
export type LugarElegido = {
  lat: number;
  lng: number;
  name: string;
  city: string;
  state: string;
  country: string;
  municipality: string;
};

const LocationSearch = ({
  onPlaceSelected,
  searchValue,
  onSearchValueChange,
  placeholder = "Buscar ubicación...",
}: {
  onPlaceSelected: (lugar: LugarElegido) => void;
  searchValue: string;
  onSearchValueChange: (valor: string) => void;
  placeholder?: string;
}) => {
  const [results, setResults] = useState<LugarEncontrado[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [userIsTyping, setUserIsTyping] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchValue && searchValue.length >= 2 && userIsTyping) {
        setLoading(true);
        const searchResults = await searchLocations(searchValue);

        setResults(searchResults);
        setShowResults(true);
        setLoading(false);
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchValue, userIsTyping]);

  const handleSelect = (result: LugarEncontrado) => {
    onPlaceSelected({
      lat: result.lat,
      lng: result.lng,
      name: result.displayName,
      city: result.city,
      state: result.state,
      country: result.country,
      municipality: result.municipality,
    });
    onSearchValueChange("");
    setShowResults(false);
    setResults([]);
    setUserIsTyping(false);
  };

  const handleClear = () => {
    onSearchValueChange("");
    setResults([]);
    setShowResults(false);
    setUserIsTyping(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserIsTyping(true);
    onSearchValueChange(e.target.value);
  };

  return (
    <div className="relative">
      <div className="relative rounded-card bg-card">
        <div className="absolute top-1/2 left-2 z-10 -translate-y-1/2 transform text-muted sm:left-3">
          <FiSearch className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
        <input
          type="text"
          value={searchValue}
          onChange={handleInputChange}
          onFocus={() => setUserIsTyping(true)}
          onBlur={() => setTimeout(() => setUserIsTyping(false), 200)}
          placeholder={placeholder}
          className="w-full rounded-card border border-border-subtle bg-card py-2 pr-8 pl-8 text-sm focus:border-transparent focus:ring-2 focus:ring-accent/30 sm:py-3 sm:pr-10 sm:pl-10 sm:text-base"
        />
        {searchValue && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-1/2 right-2 -translate-y-1/2 transform text-muted hover:text-muted sm:right-3"
          >
            <FiX className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        )}
        {loading && (
          <div className="absolute top-1/2 right-8 -translate-y-1/2 transform sm:right-10">
            <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-accent sm:h-5 sm:w-5" />
          </div>
        )}
      </div>

      {showResults && results.length > 0 && (
        <div className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-card border border-border-subtle bg-card sm:mt-2 sm:max-h-64">
          {results.map((result, index) => (
            <button
              key={`${result.placeId}-${index}`}
              type="button"
              onClick={() => handleSelect(result)}
              className="flex w-full items-start gap-2 border-b border-border-subtle px-3 py-2 text-left transition-colors last:border-b-0 hover:bg-window sm:gap-3 sm:px-4 sm:py-3"
            >
              <FiMapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent sm:h-5 sm:w-5" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-fg sm:text-base">
                  {result.city || result.municipality || result.state}
                </div>
                <div className="truncate text-xs text-muted sm:text-sm">
                  {result.displayName}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {showResults && searchValue && results.length === 0 && !loading && (
        <div className="absolute z-50 mt-1 w-full rounded-card border border-border-subtle bg-card p-3 text-center text-xs text-muted sm:mt-2 sm:p-4 sm:text-sm">
          No se encontraron resultados
        </div>
      )}
    </div>
  );
};

export default LocationSearch;
