import { useState, useEffect } from "react";
import { searchLocations } from "../../../services/geocodingService";
import { FiSearch, FiMapPin, FiX } from "react-icons/fi";

const LocationSearch = ({
  onPlaceSelected,
  searchValue,
  onSearchValueChange,
  placeholder = "Buscar ubicación...",
}) => {
  const [results, setResults] = useState([]);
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

  const handleSelect = (result) => {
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

  const handleInputChange = (e) => {
    setUserIsTyping(true);
    onSearchValueChange(e.target.value);
  };

  return (
    <div className="relative">
      <div className="relative rounded-xl bg-white shadow-md">
        <div className="absolute top-1/2 left-2 z-10 -translate-y-1/2 transform text-slate-400 sm:left-3">
          <FiSearch className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
        <input
          type="text"
          value={searchValue}
          onChange={handleInputChange}
          onFocus={() => setUserIsTyping(true)}
          onBlur={() => setTimeout(() => setUserIsTyping(false), 200)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-8 pl-8 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500 sm:py-3 sm:pr-10 sm:pl-10 sm:text-base"
        />
        {searchValue && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-1/2 right-2 -translate-y-1/2 transform text-slate-400 hover:text-slate-600 sm:right-3"
          >
            <FiX className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        )}
        {loading && (
          <div className="absolute top-1/2 right-8 -translate-y-1/2 transform sm:right-10">
            <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-blue-500 sm:h-5 sm:w-5" />
          </div>
        )}
      </div>

      {showResults && results.length > 0 && (
        <div className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg sm:mt-2 sm:max-h-64">
          {results.map((result, index) => (
            <button
              key={`${result.placeId}-${index}`}
              type="button"
              onClick={() => handleSelect(result)}
              className="flex w-full items-start gap-2 border-b border-slate-100 px-3 py-2 text-left transition-colors last:border-b-0 hover:bg-slate-50 sm:gap-3 sm:px-4 sm:py-3"
            >
              <FiMapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-500 sm:h-5 sm:w-5" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-slate-900 sm:text-base">
                  {result.city || result.municipality || result.state}
                </div>
                <div className="truncate text-xs text-slate-500 sm:text-sm">
                  {result.displayName}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {showResults && searchValue && results.length === 0 && !loading && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-center text-xs text-slate-500 shadow-lg sm:mt-2 sm:p-4 sm:text-sm">
          No se encontraron resultados
        </div>
      )}
    </div>
  );
};

export default LocationSearch;
