"use client"

import { createContext, useContext, type ReactNode } from "react"
import { apiService } from "@/lib/api"

// 1. Define a clear, single-purpose context
// This context will provide the API service instance to the rest of the app.
interface ApiContextType {
  api: typeof apiService
}

const ApiContext = createContext<ApiContextType | undefined>(undefined)

// 2. Create a provider that offers the service
export function ApiProvider({ children }: { children: ReactNode }) {
  return <ApiContext.Provider value={{ api: apiService }}>{children}</ApiContext.Provider>
}

// 3. Create a custom hook for easy consumption
export function useApi() {
  const context = useContext(ApiContext)
  if (context === undefined) {
    throw new Error("useApi must be used within an ApiProvider")
  }
  return context
}

// 4. Deprecate the old context and hook
/**
 * @deprecated AppContext is deprecated and will be removed in a future version.
 * Please use ApiProvider and useApi instead.
 */
export const AppProvider = ApiProvider
/**
 * @deprecated useApp is deprecated and will be removed in a future version.
 * Please use useApi instead.
 */
export const useApp = useApi

