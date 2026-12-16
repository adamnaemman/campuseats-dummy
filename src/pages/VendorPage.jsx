import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import { useAuth } from '../hooks/useAuth.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { filterByCategory } from '../features.js'
 
function VendorPage() {
  const { id } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const [savedCategory, setSavedCategory] = useLocalStorage(
    'ce-category-' + (user ? user.uid : 'guest'),
    'All'
  )
  const category = searchParams.get('cat') ?? (user ? savedCategory : 'All')
  const { vendor, menu, loading, error } = useVendor(id, category)
 
  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => 
window.location.reload()} />
  if (!vendor) return <p>Vendor not found. <Link to="/">Back to vendors</Link></p>
 
  // Each cart line must know its vendor, so orders can be split per vendor.
  // const items = menu.map((item) => ({ ...item, vendorName: vendor.name, vendorOwnerUid: vendor.ownerUid ?? null }))
  
  const items = useMemo(
    () => (vendor ? menu.map((item) => ({ ...item, vendorName: vendor.name, vendorOwnerUid: vendor.ownerUid ?? null })) : []),
    [menu, vendor]
  )
  const filtered = useMemo(() => filterByCategory(items, category), [items, category])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) return <p>Vendor not found. <Link to="/">Back to vendors</Link></p>
  
  // ==== FEATURE SAYA (digit 1): filter kategori melalui query Firestore ====
  const categories = ['All', ...(vendor.categories ?? [])]
  function handleSelectCategory(c) {
    if (user) setSavedCategory(c)
    setSearchParams(c === 'All' ? {} : { cat: c })
  }
  // ==== TAMAT FEATURE SAYA ====
 
  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
      <div className="filter-row">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={c === category ? 'filter-btn active' : 'filter-btn'}
            onClick={() => handleSelectCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <MenuList items={filtered} />
    </section>
  )
}
 
export default VendorPage