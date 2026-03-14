import { createContext, useContext } from 'react'

export const ScrollContext = createContext(null)
export const useScrollContext = () => useContext(ScrollContext)
