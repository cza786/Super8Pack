import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart2,
  Bell,
  ChevronDown,
  ExternalLink,
  FileText,
  FolderTree,
  LayoutGrid,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Package,
  RotateCcw,
  Search,
  Store,
  Truck,
  Users,
  X,
} from 'lucide-react'
import { getEffectiveCustomers, getEffectiveNotifications, getEffectiveOrders } from '../adminData'
import { emptyState, money, subtotal } from '../model'
import { useLiveCatalog, useStore } from '../store'

type SearchArea = 'all' | 'orders' | 'products' | 'customers'

const navGroups = [
  {
    label: 'OPERATIONS',
    items: [
      { to: '/admin', label: 'Overview', icon: LayoutGrid, end: true },
      { to: '/admin/orders', label: 'Order queue', icon: FileText, match: '/admin/orders' },
      { to: '/admin/fulfilment', label: 'Fulfilment', icon: Truck, match: '/admin/fulfilment' },
    ],
  },
  {
    label: 'CATALOG',
    items: [
      { to: '/admin/products', label: 'Products', icon: Package, match: '/admin/products' },
      { to: '/admin/categories', label: 'Categories', icon: FolderTree, match: '/admin/categories' },
    ],
  },
  {
    label: 'RELATIONSHIPS',
    items: [
      { to: '/admin/customers', label: 'Business customers', icon: Users, match: '/admin/customers' },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell, match: '/admin/notifications' },
    ],
  },
  {
    label: 'ANALYSIS',
    items: [{ to: '/admin/reports', label: 'Reports', icon: BarChart2, match: '/admin/reports' }],
  },
]

export function AdminShell({ children }: { children: ReactNode }) {
  const { state, update, announce } = useStore()
  const { allProducts } = useLiveCatalog()
  const location = useLocation()
  const navigate = useNavigate()

  const [area, setArea] = useState<SearchArea>('all')
  const [query, setQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const searchRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)

  const orders = useMemo(() => getEffectiveOrders(state), [state.orders, state.adminOrders, state.company])
  const customers = useMemo(() => getEffectiveCustomers(state), [state.adminCustomers, state.company, state.orders])
  const notifications = useMemo(() => getEffectiveNotifications(state), [state.adminNotifications])

  useEffect(() => {
    setSearchFocused(false)
    setUserMenuOpen(false)
    setMobileNavOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    function handleDocClick(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchFocused(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleDocClick)
    return () => document.removeEventListener('mousedown', handleDocClick)
  }, [])

  const quickHits = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { orders: [], products: [], customers: [] }

    const matchedOrders =
      area === 'all' || area === 'orders'
        ? orders
            .filter(
              o =>
                o.id.toLowerCase().includes(q) ||
                (o.companyName ?? '').toLowerCase().includes(q) ||
                o.lines.some(l => l.number.toLowerCase().includes(q) || l.name.toLowerCase().includes(q)),
            )
            .slice(0, 4)
        : []

    const matchedProducts =
      area === 'all' || area === 'products'
        ? allProducts
            .filter(p => p.name.toLowerCase().includes(q) || p.number.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
            .slice(0, 4)
        : []

    const matchedCustomers =
      area === 'all' || area === 'customers'
        ? customers
            .filter(
              c =>
                c.company.toLowerCase().includes(q) ||
                c.contact.toLowerCase().includes(q) ||
                c.email.toLowerCase().includes(q) ||
                c.town.toLowerCase().includes(q),
            )
            .slice(0, 4)
        : []

    return { orders: matchedOrders, products: matchedProducts, customers: matchedCustomers }
  }, [query, area, orders, allProducts, customers])

  const hasQuickHits =
    quickHits.orders.length > 0 || quickHits.products.length > 0 || quickHits.customers.length > 0

  function handleSearchSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = query.trim()
    setSearchFocused(false)
    if (!trimmed) return
    if (area === 'products') {
      navigate(`/admin/products?q=${encodeURIComponent(trimmed)}`)
    } else if (area === 'customers') {
      navigate(`/admin/customers?q=${encodeURIComponent(trimmed)}`)
    } else if (area === 'orders') {
      navigate(`/admin/orders?q=${encodeURIComponent(trimmed)}`)
    } else {
      if (quickHits.orders.length === 1 && quickHits.products.length === 0 && quickHits.customers.length === 0) {
        navigate(`/admin/orders/${encodeURIComponent(quickHits.orders[0].id)}`)
      } else if (quickHits.orders.length > 0) {
        navigate(`/admin/orders?q=${encodeURIComponent(trimmed)}`)
      } else if (quickHits.products.length > 0) {
        navigate(`/admin/products?q=${encodeURIComponent(trimmed)}`)
      } else if (quickHits.customers.length > 0) {
        navigate(`/admin/customers?q=${encodeURIComponent(trimmed)}`)
      } else {
        navigate(`/admin/orders?q=${encodeURIComponent(trimmed)}`)
      }
    }
  }

  function signOutStaff() {
    update(prev => ({ ...prev, staffSignedIn: false }))
    announce('Signed out of staff administration.')
  }

  function resetDemoData() {
    update(prev => ({
      ...emptyState,
      cart: prev.cart,
      favorites: prev.favorites,
      company: prev.company,
      staffSignedIn: true,
      staffEmail: prev.staffEmail ?? 'staff@super8pack.example',
    }))
    setUserMenuOpen(false)
    announce('Reset admin prototype sample data.')
  }

  return (
    <div className="adm-shell">
      {mobileNavOpen && <div className="adm-sidebar-backdrop" onClick={() => setMobileNavOpen(false)} />}

      <aside id="admin-navigation" className={'adm-sidebar' + (mobileNavOpen ? ' is-open' : '')} aria-label="Wholesale administration navigation">
        <div className="adm-sidebar-top">
          <Link to="/admin" className="adm-wordmark">
            SUPER<span>8</span>PACK
          </Link>
          <p className="adm-sidebar-subtitle">Wholesale administration</p>
          <button
            type="button"
            className="adm-sidebar-close"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="adm-nav">
          {navGroups.map(group => (
            <div className="adm-nav-group" key={group.label}>
              <div className="adm-nav-heading">{group.label}</div>
              <ul>
                {group.items.map(item => {
                  const Icon = item.icon
                  const isActive = item.end
                    ? location.pathname === item.to
                    : location.pathname.startsWith(item.match ?? item.to)
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        className={'adm-nav-link' + (isActive ? ' is-active' : '')}
                      >
                        <Icon size={16} strokeWidth={1.9} />
                        <span>{item.label}</span>
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="adm-sidebar-foot">
          <Link
            to="/admin/delivery-rules"
            className={'adm-foot-link' + (location.pathname === '/admin/delivery-rules' ? ' is-active' : '')}
          >
            <MapPin size={15} strokeWidth={1.9} />
            <span>Delivery rules</span>
          </Link>
          <button type="button" className="adm-foot-link" onClick={signOutStaff}>
            <Lock size={15} strokeWidth={1.9} />
            <span>Staff access</span>
          </button>
          <Link to="/" className="adm-foot-link adm-store-link">
            <Store size={15} strokeWidth={1.9} />
            <span>Customer store</span>
            <ExternalLink size={12} style={{ marginLeft: 'auto', opacity: 0.65 }} />
          </Link>
          <div className="adm-proto-badge">
            <span className="adm-proto-dot" aria-hidden="true" />
            <span>Prototype · sample data</span>
          </div>
        </div>
      </aside>

      <div className="adm-main-col">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-mobile-menu-btn"
              aria-label="Open menu"
              aria-expanded={mobileNavOpen}
              aria-controls="admin-navigation"
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu size={19} />
            </button>

            <div className="adm-search-wrap" ref={searchRef}>
              <form className="adm-search-bar" onSubmit={handleSearchSubmit}>
                <div className="adm-search-area-wrap">
                  <select
                    aria-label="Search area"
                    value={area}
                    onChange={e => setArea(e.target.value as SearchArea)}
                  >
                    <option value="all">All areas</option>
                    <option value="orders">Orders</option>
                    <option value="products">Products</option>
                    <option value="customers">Customers</option>
                  </select>
                  <ChevronDown size={13} aria-hidden="true" />
                </div>
                <Search size={15} className="adm-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search orders, companies or item numbers"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onChange={e => {
                    setQuery(e.target.value)
                    setSearchFocused(true)
                  }}
                />
              </form>

              {searchFocused && query.trim().length > 0 && (
                <div className="adm-search-popover" role="region" aria-label="Quick search results">
                  {!hasQuickHits ? (
                    <div className="adm-search-empty">No matches for “{query}”. Press Enter to filter.</div>
                  ) : (
                    <>
                      {quickHits.orders.length > 0 && (
                        <div className="adm-search-group">
                          <div className="adm-search-group-title">Orders</div>
                          {quickHits.orders.map(o => (
                            <Link
                              key={o.id}
                              to={`/admin/orders/${encodeURIComponent(o.id)}`}
                              className="adm-search-hit"
                              onClick={() => setSearchFocused(false)}
                            >
                              <span className="adm-hit-primary">{o.id}</span>
                              <span className="adm-hit-sub">{o.companyName ?? 'Guest business'}</span>
                              <span className="adm-hit-meta">{money(subtotal(o.lines))}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                      {quickHits.products.length > 0 && (
                        <div className="adm-search-group">
                          <div className="adm-search-group-title">Products</div>
                          {quickHits.products.map(p => (
                            <Link
                              key={p.id}
                              to={`/admin/products/${encodeURIComponent(p.id)}`}
                              className="adm-search-hit"
                              onClick={() => setSearchFocused(false)}
                            >
                              <span className="adm-hit-primary">{p.name}</span>
                              <span className="adm-hit-sub">{p.number}</span>
                              <span className="adm-hit-meta">{money(p.price)}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                      {quickHits.customers.length > 0 && (
                        <div className="adm-search-group">
                          <div className="adm-search-group-title">Business customers</div>
                          {quickHits.customers.map(c => (
                            <Link
                              key={c.id}
                              to={`/admin/customers/${encodeURIComponent(c.id)}`}
                              className="adm-search-hit"
                              onClick={() => setSearchFocused(false)}
                            >
                              <span className="adm-hit-primary">{c.company}</span>
                              <span className="adm-hit-sub">{c.contact}</span>
                              <span className="adm-hit-meta">{c.town}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="adm-topbar-right">
            <Link
              to="/"
              className="adm-store-pill"
              title="Open customer storefront (changes sync live)"
            >
              <Store size={14} />
              <span>Customer store</span>
              <ExternalLink size={12} />
            </Link>

            <Link
              to="/admin/notifications"
              className="adm-bell-btn"
              aria-label={`Customer notifications (${notifications.length})`}
              title="Customer notifications"
            >
              <Bell size={18} strokeWidth={1.85} />
              {notifications.length > 0 && <span className="adm-bell-dot" aria-hidden="true" />}
            </Link>

            <div className="adm-user-wrap" ref={userMenuRef}>
              <button
                type="button"
                className="adm-user-pill"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen(v => !v)}
              >
                <span className="adm-user-avatar">LM</span>
                <span className="adm-user-info">
                  <strong>Lena M.</strong>
                  <small>Store admin</small>
                </span>
                <ChevronDown size={14} className="adm-user-chevron" />
              </button>

              {userMenuOpen && (
                <div className="adm-user-menu" role="menu">
                  <div className="adm-user-menu-head">
                    <strong>Lena M.</strong>
                    <span>{state.staffEmail ?? 'staff@super8pack.example'}</span>
                  </div>
                  <Link to="/" role="menuitem" onClick={() => setUserMenuOpen(false)}>
                    <Store size={15} />
                    <span>Open customer storefront</span>
                  </Link>
                  <button type="button" role="menuitem" onClick={resetDemoData}>
                    <RotateCcw size={15} />
                    <span>Reset sample data</span>
                  </button>
                  <button type="button" role="menuitem" onClick={signOutStaff}>
                    <LogOut size={15} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="adm-canvas">{children}</div>
      </div>
    </div>
  )
}
