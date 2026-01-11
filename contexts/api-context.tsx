"use client"

import { createContext, useContext, type ReactNode } from "react"
import { apiService } from "@/lib/api"

const ApiContext = createContext<typeof apiService | undefined>(undefined)

export function ApiProvider({ children }: { children: ReactNode }) {
  return <ApiContext.Provider value={apiService}>{children}</ApiContext.Provider>
}

export function useApi() {
  const context = useContext(ApiContext)
  if (context === undefined) {
    throw new Error("useApi must be used within an ApiProvider")
  }
  return context
}
