import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToMenuByCategory } from '../services/vendors.js'
 
// One vendor plus its menu, both live. Two listeners, so two cleanups.
export function useVendor(vendorId, category = 'All') {
  const [vendor, setVendor] = useState(undefined) // undefined = loading, null = not found
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)
  
 
  // useEffect(() => {
  //   const stopVendor = subscribeToVendor(vendorId, setVendor, (err) => setError(err.message))
  //   const stopMenu = subscribeToMenu(vendorId, setMenu, (err) => setError(err.message))
  //   // TODO 2: return ONE cleanup function that calls stopVendor() and stopMenu()
  //   // Hint: return () => { ... }
  //   return () => {
  //       stopVendor()
  //       stopMenu()
  //   }
  // }, [vendorId])

  useEffect(() => {
    const stopVendor = subscribeToVendor(vendorId, setVendor, (err) => setError(err.message))
    return stopVendor
  }, [vendorId])

  useEffect(() => {
    const stopMenu = subscribeToMenuByCategory(vendorId, category, setMenu, (err) => setError(err.message))
    return stopMenu
  }, [vendorId, category])

  return { vendor, menu, loading: vendor === undefined && !error, error }
}