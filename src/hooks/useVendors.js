import { useEffect, useState } from 'react'
import { subscribeToVendors } from '../services/vendors.js'

// Custom hook that hides the fetch / loading / error logic from Week 3 behind one call.
export function useVendors() {
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    setLoading(true)
    setError(null)

    const unsubscribe = subscribeToVendors(
      (data) => { setVendors(data); setLoading(false) },
      (err) => { setError(err.message); setLoading(false) },
    )
    return unsubscribe // stop listening when the component unmounts

  }, [reloadKey])

  
  return { vendors, loading, error, reload: () => setReloadKey((k) => k + 1) }
}
