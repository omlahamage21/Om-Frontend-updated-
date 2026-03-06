import { createContext, useContext, type ReactNode } from 'react';

const LoaderContext = createContext<boolean>(false);

export function LoaderProvider({ loaderComplete, children }: { loaderComplete: boolean; children: ReactNode }) {
  return (
    <LoaderContext.Provider value={loaderComplete}>
      {children}
    </LoaderContext.Provider>
  );
}

export function useLoaderComplete() {
  return useContext(LoaderContext);
}
