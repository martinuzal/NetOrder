import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Theme = 'light' | 'dark' | 'system';

interface Preferences {
  theme: Theme;
  language: string;
  itemsPerPage: number;
  showNotifications: boolean;
}

interface PreferencesContextType {
  preferences: Preferences;
  setTheme: (theme: Theme) => void;
  setLanguage: (language: string) => void;
  setItemsPerPage: (items: number) => void;
  setShowNotifications: (show: boolean) => void;
  resetPreferences: () => void;
}

const defaultPreferences: Preferences = {
  theme: 'system',
  language: 'es',
  itemsPerPage: 10,
  showNotifications: true,
};

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

export const PreferencesProvider = ({ children }: { children: ReactNode }) => {
  const [preferences, setPreferences] = useState<Preferences>(() => {
    const stored = localStorage.getItem('userPreferences');
    return stored ? JSON.parse(stored) : defaultPreferences;
  });

  // Guardar en localStorage cada vez que cambien las preferencias
  useEffect(() => {
    localStorage.setItem('userPreferences', JSON.stringify(preferences));
  }, [preferences]);

  // Aplicar tema al body
  useEffect(() => {
    const applyTheme = () => {
      const root = document.documentElement;

      if (preferences.theme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
      } else {
        root.setAttribute('data-theme', preferences.theme);
      }
    };

    applyTheme();

    // Escuchar cambios en las preferencias del sistema
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (preferences.theme === 'system') {
        applyTheme();
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [preferences.theme]);

  const setTheme = (theme: Theme) => {
    setPreferences(prev => ({ ...prev, theme }));
  };

  const setLanguage = (language: string) => {
    setPreferences(prev => ({ ...prev, language }));
  };

  const setItemsPerPage = (itemsPerPage: number) => {
    setPreferences(prev => ({ ...prev, itemsPerPage }));
  };

  const setShowNotifications = (showNotifications: boolean) => {
    setPreferences(prev => ({ ...prev, showNotifications }));
  };

  const resetPreferences = () => {
    setPreferences(defaultPreferences);
    localStorage.removeItem('userPreferences');
  };

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        setTheme,
        setLanguage,
        setItemsPerPage,
        setShowNotifications,
        resetPreferences,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return context;
};
