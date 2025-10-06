import React, { createContext, useContext, useState, ReactNode } from 'react';

interface CityContextType {
  selectedCity: string | null;
  selectedCityId: number | null;
  categories: string[];
  setSelectedCity: (city: string | null, cityId: number | null) => void;
  setCategories: (categories: string[]) => void;
  clearCity: () => void;
}

const CityContext = createContext<CityContextType | undefined>(undefined);

export const CityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedCity, setSelectedCityState] = useState<string | null>(null);
  const [selectedCityId, setSelectedCityId] = useState<number | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  const setSelectedCity = (city: string | null, cityId: number | null) => {
    setSelectedCityState(city);
    setSelectedCityId(cityId);
  };

  const clearCity = () => {
    setSelectedCityState(null);
    setSelectedCityId(null);
    setCategories([]);
  };

  return (
    <CityContext.Provider
      value={{
        selectedCity,
        selectedCityId,
        categories,
        setSelectedCity,
        setCategories,
        clearCity,
      }}
    >
      {children}
    </CityContext.Provider>
  );
};

export const useCity = () => {
  const context = useContext(CityContext);
  if (context === undefined) {
    throw new Error('useCity must be used within a CityProvider');
  }
  return context;
};
