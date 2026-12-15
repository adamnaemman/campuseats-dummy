import { Link, useParams, useSearchParams } from 'react-router'
import { useVendors } from '../hooks/useVendors.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'


// useSearchParams pulangkan [searchParams, setSearchParams] — macam useState, tapi nilainya tinggal dalam URL (?cat=Mochi), bukan dalam memori React.

// The :id part of /vendor/:id arrives through useParams().
function VendorPage() {
  const { id } = useParams()
  const { vendors, loading, error, reload } = useVendors()

  // ==== FEATURE SAYA (digit 1): filter kategori ====
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const [savedCategory, setSavedCategory] = useLocalStorage(
    'ce-category-' + (user ? user.uid : 'guest'),
    'All'
  )
  const category = searchParams.get('cat') ?? (user ? savedCategory : 'All')
  // ==== TAMAT FEATURE SAYA ====

  // searchParams.get('cat') → string kategori dari URL, atau null kalau tiada.
  // H ?? 'All' → kalau null, guna 'All'. (Beza dengan ||: ?? hanya fallback pada null/undefined.)
  // Kena letak sebelum if (loading) return — hook mesti dipanggil dalam susunan yang sama setiap render; early return sebelum hook = React error "Rendered fewer hooks than expected".

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const vendor = vendors.find((v) => v.id === id)
  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">There is no vendor called “{id}”. <Link to="/">Back to vendors</Link></p>
      </section>
    )
  }

  // ==== FEATURE SAYA (digit 1): filter kategori ====
  const categories = ['All', ...new Set(vendor.menu.map((i) => i.category))]
  const shown = category === 'All'
    ? vendor.menu
    : vendor.menu.filter((i) => i.category === category)
  // ==== TAMAT FEATURE SAYA ====

  // vendor.menu.map(i => i.category) → senarai kategori (banyak duplikat).
  // new Set(...) → buang duplikat. [... ] → tukar balik jadi array.
  // ['All', ...] → letak "All" depan sekali.
  // shown dikira setiap render — bukan disimpan dalam state (lab Week 3: derive, jangan store benda yang boleh dikira).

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
            onClick={() => {
              if (user) setSavedCategory(c)
              setSearchParams(c === 'All' ? {} : { cat: c })
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <MenuList items={shown} />

    </section>
  )

  // setSearchParams({}) untuk All → URL bersih tanpa ?cat.
  // setSearchParams({ cat: c }) → URL jadi ?cat=Mochi, dan sebab category datang dari URL, page render semula dengan senarai baru — tiada state tambahan diperlukan. Itu maksud "URL owns it".
}

export default VendorPage
