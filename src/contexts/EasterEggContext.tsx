import React, {
  createContext,
  useState,
  useContext,
  useCallback,
  useEffect,
  useRef,
  ReactNode,
} from 'react';
import { reportEG } from '../ga';

interface EasterEggContextType {
  visited: Record<string, boolean>;
  count: number;
  total: number;
  showFinal: boolean;
  register: (name: string) => void;
  onVisit: (name: string) => void;
}

const EasterEggContext = createContext<EasterEggContextType | undefined>(undefined);

interface EasterEggProviderProps {
  children: ReactNode;
}

export const EasterEggProvider: React.FC<EasterEggProviderProps> = ({ children }) => {
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [showFinal, setShowFinal] = useState(false);
  const reported = useRef(new Set<string>());

  const total = Object.keys(visited).length;
  const count = Object.values(visited).filter((v) => v).length;
  const allFound = total > 0 && count === total;

  // Call from a layout effect, so that every egg is known before the user can visit one
  const register = useCallback((name: string) => {
    setVisited((prev) => (name in prev ? prev : { ...prev, [name]: false }));
  }, []);

  const onVisit = useCallback((name: string) => {
    if (reported.current.has(name)) {
      return;
    }
    reported.current.add(name);
    reportEG(name);
    setVisited((prev) => ({ ...prev, [name]: true }));
  }, []);

  useEffect(() => {
    if (!allFound) {
      return;
    }
    const timer = setTimeout(() => {
      reportEG('FINAL');
      setShowFinal(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [allFound]);

  const value: EasterEggContextType = {
    visited,
    count,
    total,
    showFinal,
    register,
    onVisit,
  };

  return (
    <EasterEggContext.Provider value={value}>
      {children}
    </EasterEggContext.Provider>
  );
};

export const useEasterEgg = (): EasterEggContextType => {
  const context = useContext(EasterEggContext);
  if (context === undefined) {
    throw new Error('useEasterEgg must be used within an EasterEggProvider');
  }
  return context;
};
