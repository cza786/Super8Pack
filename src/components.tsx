import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlarmClock, ArrowLeft, ArrowRight, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, CreditCard, Headphones, Heart, LayoutGrid, Lock, Percent, RefreshCw, Rocket, Search, ShoppingBag, ShoppingCart, Star, Tag, Trash2, UserRound, Menu, X, Package, Coffee, Utensils, CookingPot, Store, Minus, Plus, Check, Truck } from 'lucide-react'
import { departments, featuredCategories, shopLink, ui, type Product } from './catalog'
import { cartLines, delivery, money, productImageSrc, setQuantity, subtotal, type Line } from './model'
import { useLiveCatalog, useStore } from './store'

export const departmentIcons = { package: Package, cup: Coffee, food: Utensils, clean: CookingPot, shop: Store }
export function DepartmentIcon({ name }: { name: string }) {
  const Icon = departmentIcons[name as keyof typeof departmentIcons] ?? Package
  return <Icon size={23} strokeWidth={1.65} />
}
export function Wordmark() { return <Link aria-label="SUPER 8 PACK home" className="wordmark" to="/">SUPER <b>8</b> PACK</Link> }
// Keep this breakpoint aligned with the hero sidebar styles.
const heroSidebarMedia = window.matchMedia('(width > 1190px)')
function subscribeToHeroSidebarMedia(onChange: () => void) {
  heroSidebarMedia.addEventListener('change', onChange)
  return () => heroSidebarMedia.removeEventListener('change', onChange)
}
function isHeroSidebarLayout() { return heroSidebarMedia.matches }

export function Header({ heroCategoriesOpen, toggleHeroCategories }: { heroCategoriesOpen: boolean; toggleHeroCategories: () => void }) {
  const { state, update, announce } = useStore()
  const { liveProductMap } = useLiveCatalog()
  const location = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [searchDept, setSearchDept] = useState('')
  const [desktop, setDesktop] = useState('')
  const [catsOpen, setCatsOpen] = useState(false)
  const [activeCatId, setActiveCatId] = useState('boxes')
  const [mobile, setMobile] = useState(false)
  const [sub, setSub] = useState('')
  const [cartHoverOpen, setCartHoverOpen] = useState(false)
  const [accountHoverOpen, setAccountHoverOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const catsWrap = useRef<HTMLDivElement>(null)
  const catsTrigger = useRef<HTMLButtonElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const accountCloseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const active = departments.find(item => item.id === desktop)
  const activeCatEntry = heroSidebarItems.find(item => item.id === activeCatId && item.links?.length)
  const section = departments.find(item => item.id === sub)
  const headerCartLines = cartLines(state.cart, liveProductMap)
  const count = headerCartLines.reduce((sum, line) => sum + line.quantity, 0)
  const headerCartTotal = subtotal(headerCartLines)
  const favCount = state.favorites.length
  const isHome = location.pathname === '/'
  const desktopLayout = useSyncExternalStore(subscribeToHeroSidebarMedia, isHeroSidebarLayout)
  const controlsHeroSidebar = isHome && desktopLayout
  const categoriesExpanded = controlsHeroSidebar ? heroCategoriesOpen : catsOpen
  const dropdownOpen = !controlsHeroSidebar && catsOpen
  useEffect(() => {
    setDesktop(''); setCatsOpen(false); setMobile(false); setSub(''); setCartHoverOpen(false); setAccountHoverOpen(false)
    const params = new URLSearchParams(location.search)
    setSearch(params.get('q') ?? '')
    setSearchDept(params.get('department') ?? '')
  }, [location.key, location.pathname, location.search])
  useEffect(() => () => {
    clearTimeout(hoverCloseTimer.current)
    clearTimeout(accountCloseTimer.current)
  }, [])
  useEffect(() => {
    if (!desktop) return
    function outside(event: MouseEvent) { if (!nav.current?.contains(event.target as Node)) setDesktop('') }
    function escape(event: KeyboardEvent) { if (event.key === 'Escape') { setDesktop(''); trigger.current?.focus() } }
    document.addEventListener('click', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('click', outside); document.removeEventListener('keydown', escape) }
  }, [desktop])
  useEffect(() => {
    if (!dropdownOpen) return
    function outside(event: MouseEvent) { if (!catsWrap.current?.contains(event.target as Node)) setCatsOpen(false) }
    function escape(event: KeyboardEvent) { if (event.key === 'Escape') { setCatsOpen(false); catsTrigger.current?.focus() } }
    document.addEventListener('click', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('click', outside); document.removeEventListener('keydown', escape) }
  }, [dropdownOpen])
  function closeMobile() { setMobile(false); setSub(''); requestAnimationFrame(() => mobileTrigger.current?.focus()) }
  function openMiniCart() {
    clearTimeout(hoverCloseTimer.current)
    setAccountHoverOpen(false)
    setCartHoverOpen(true)
  }
  function scheduleCloseMiniCart() {
    clearTimeout(hoverCloseTimer.current)
    hoverCloseTimer.current = setTimeout(() => setCartHoverOpen(false), 140)
  }
  function openAccountMenu() {
    clearTimeout(accountCloseTimer.current)
    setCartHoverOpen(false)
    setAccountHoverOpen(true)
  }
  function scheduleCloseAccountMenu() {
    clearTimeout(accountCloseTimer.current)
    accountCloseTimer.current = setTimeout(() => setAccountHoverOpen(false), 140)
  }
  function submitSearch(event: FormEvent) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (searchDept) params.set('department', searchDept)
    const query = search.trim()
    if (query) params.set('q', query)
    navigate('/shop' + (params.size ? '?' + params : ''))
  }
  return <>
  <header className="header">
    <a className="skip" href="#main">Skip to content</a>
    <div className="top-bar">
      <div className="wrap top-bar-inner">
        <div className="top-bar-meta"><span>Wholesale B2B</span><span aria-hidden="true">·</span><span>Prices excl. 19% VAT</span></div>
        <div className="top-bar-promo">Free standard delivery from <strong>€300 net</strong> on eligible routes · Pickup available</div>
        <div className="top-bar-links">
          <Link to="/account?tab=Orders"><Package size={14} /><span>Track Orders</span></Link>
          <Link to="/shop"><Tag size={14} /><span>Catalog</span></Link>
          <Link to="/contact"><Headphones size={14} /><span>Contact Us</span></Link>
          <Link to="/admin"><Lock size={14} /><span>Staff Admin</span></Link>
        </div>
      </div>
    </div>
    <div className="wrap head-row">
      <Wordmark />
      <div className="head-service-strip">
        <Link className="head-service-pill" to="/contact">
          <Headphones size={15} strokeWidth={2} aria-hidden="true" />
          <span>Germany B2B Support · +49 6109 501100</span>
        </Link>
      </div>
      <div className="head-links">
        <div
          className={'account-hover-wrap' + (accountHoverOpen ? ' is-open' : '')}
          onMouseEnter={openAccountMenu}
          onMouseLeave={scheduleCloseAccountMenu}
          onFocus={openAccountMenu}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleCloseAccountMenu()
          }}
        >
          <Link
            className="head-icon-btn"
            to="/account"
            aria-label={ui.account}
            aria-expanded={accountHoverOpen}
            title={ui.account}
            onClick={() => setAccountHoverOpen(false)}
          >
            <UserRound size={19} strokeWidth={1.85} />
          </Link>
          <div className="account-dropdown" role="menu" aria-label="Account navigation">
            <Link role="menuitem" to="/checkout" onClick={() => setAccountHoverOpen(false)}>Checkout</Link>
            <Link role="menuitem" to="/account" onClick={() => setAccountHoverOpen(false)}>My Account</Link>
            <Link role="menuitem" to="/account?tab=Edit" onClick={() => setAccountHoverOpen(false)}>Edit Account</Link>
            <Link role="menuitem" to="/account?tab=Password" onClick={() => setAccountHoverOpen(false)}>Password</Link>
            <Link role="menuitem" to="/account?tab=Addresses" onClick={() => setAccountHoverOpen(false)}>Address Book</Link>
            <Link role="menuitem" to="/account?tab=Favorites" onClick={() => setAccountHoverOpen(false)}>Wish List</Link>
            <Link role="menuitem" to="/account?tab=Orders" onClick={() => setAccountHoverOpen(false)}>Order History</Link>
            <Link role="menuitem" to="/account?tab=Transactions" onClick={() => setAccountHoverOpen(false)}>Transactions</Link>
            <Link role="menuitem" to="/account?tab=Downloads" onClick={() => setAccountHoverOpen(false)}>Downloads</Link>
            {state.company ? (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountHoverOpen(false)
                  update(previous => ({ ...previous, company: null }))
                  announce('Signed out of demo business account.')
                }}
              >
                Logout
              </button>
            ) : (
              <Link role="menuitem" to="/sign-in" onClick={() => setAccountHoverOpen(false)}>Business Sign-In</Link>
            )}
          </div>
        </div>
        <Link className="head-icon-btn" to="/account?tab=Favorites" aria-label={'Favorites, ' + favCount + ' saved'} title="Favorites"><Heart size={19} strokeWidth={1.85} />{favCount > 0 && <b>{favCount}</b>}</Link>
        <div
          className={'cart-hover-wrap' + (cartHoverOpen ? ' is-open' : '')}
          onMouseEnter={openMiniCart}
          onMouseLeave={scheduleCloseMiniCart}
          onFocus={openMiniCart}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleCloseMiniCart()
          }}
        >
          <Link
            className="head-icon-btn cart-trigger is-cart-btn"
            to="/cart"
            onClick={() => setCartHoverOpen(false)}
            aria-label={'Cart, ' + count + ' cartons'}
            aria-expanded={cartHoverOpen}
            title="View Cart"
          >
            <ShoppingBag size={19} strokeWidth={1.9} />
            <b>{count}</b>
          </Link>
          <div className="mini-cart-dropdown" role="region" aria-label="Shopping cart preview">
            {!headerCartLines.length ? (
              <div className="mini-cart-empty">
                <ShoppingBag size={28} strokeWidth={1.5} />
                <p>Your shopping cart is empty.</p>
                <Link className="mini-cart-btn-view" to="/shop" onClick={() => setCartHoverOpen(false)}>Browse Catalog</Link>
              </div>
            ) : (
              <>
                <div className="mini-cart-items">
                  {headerCartLines.map(line => (
                    <div className="mini-cart-item" key={line.id}>
                      <Link className="mini-cart-thumb" to={'/product/' + line.slug} onClick={() => setCartHoverOpen(false)}>
                        <img src={productImageSrc(line.photo)} alt={line.name} width={52} height={52} />
                      </Link>
                      <div className="mini-cart-info">
                        <Link className="mini-cart-name" to={'/product/' + line.slug} onClick={() => setCartHoverOpen(false)}>{line.name}</Link>
                        <div className="mini-cart-sub">- Item: {line.number}</div>
                      </div>
                      <div className="mini-cart-qty">x{line.quantity}</div>
                      <div className="mini-cart-price">{line.price > 0 ? money(line.price * line.quantity) : 'On req.'}</div>
                      <button
                        type="button"
                        className="mini-cart-del"
                        aria-label={'Remove ' + line.name + ' from cart'}
                        title="Remove"
                        onClick={() => {
                          update(previous => ({ ...previous, cart: setQuantity(previous.cart, line.id, 0) }))
                          announce(`Removed ${line.name} from cart.`)
                        }}
                      >
                        <Trash2 size={15} strokeWidth={1.9} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mini-cart-summary">
                  <span>Sub-Total (Net)</span>
                  <strong>{money(headerCartTotal)}</strong>
                </div>
                <div className="mini-cart-actions">
                  <Link className="mini-cart-btn-view" to="/cart" onClick={() => setCartHoverOpen(false)}>View Cart</Link>
                  <Link className="mini-cart-btn-checkout" to="/checkout" onClick={() => setCartHoverOpen(false)}>Checkout</Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
    <nav className="navigation" ref={nav} aria-label="Departments">
      <div className="wrap nav-row">
        <button className="mobile-toggle" ref={mobileTrigger} aria-expanded={mobile} onClick={() => setMobile(true)}><Menu size={17} /><span>Departments</span></button>
        <div className="nav-links-group">
          <Link className={'desktop-nav-link' + (isHome ? ' active' : '')} to="/">Home</Link>
          {departments.map(dept => <button className="desktop-dept" aria-expanded={desktop === dept.id} key={dept.id} onClick={event => { trigger.current = event.currentTarget; setDesktop(desktop === dept.id ? '' : dept.id) }}>{dept.name}<ChevronDown size={15} /></button>)}
          <Link className={'desktop-nav-link' + (location.pathname === '/shop' ? ' active' : '')} to="/shop">Shop</Link>
          <Link className={'desktop-nav-link' + (location.pathname === '/contact' ? ' active' : '')} to="/contact">Contact</Link>
        </div>
        <Link className="nav-deals-link" to="/shop"><Tag size={15} /><span>Wholesale Deals</span></Link>
      </div>
      {active && <div className={'mega ' + (active.id === 'takeaway' ? 'mega-takeaway' : '')}>
        <div className="mega-copy"><div className="mega-groups">
          {active.groups.map(([heading, ...categories]) => <div key={heading}><h3>{heading}</h3>{categories.map(category => <Link key={category} to={shopLink(active.id, category)}>{category}<ChevronRight size={20} /></Link>)}</div>)}
        </div><Link className="mega-all" to={shopLink(active.id)}>View all {active.name.toLowerCase()} <ArrowRight size={24} /></Link></div>
        {active.id === 'takeaway' && <img className="mega-photo" src="/products/takeaway-menu.webp" alt="" width="1200" height="800" />}
      </div>}
    </nav>
    {mobile && <Drawer title={section?.name ?? ui.categories} close={closeMobile} className="category-drawer">
      {section ? <><button className="text-button" onClick={() => setSub('')}><ArrowLeft size={16} /> Back to departments</button>
        {section.groups.map(([heading, ...categories]) => <div className="mobile-group" key={heading}><h3>{heading}</h3>{categories.map(category => <Link key={category} onClick={closeMobile} to={shopLink(section.id, category)}>{category}</Link>)}</div>)}
        <Link className="button primary" onClick={closeMobile} to={shopLink(section.id)}>View all {section.name.toLowerCase()}</Link>
      </> : <>
        {departments.map(dept => <button className="department-row" key={dept.id} onClick={() => setSub(dept.id)}><DepartmentIcon name={dept.icon} />{dept.name}<ChevronRight size={16} /></button>)}
        <Link className="department-row" onClick={closeMobile} to="/contact"><Headphones size={23} strokeWidth={1.65} />Contact Us<ChevronRight size={16} /></Link>
      </>}
    </Drawer>}
  </header>
  <div className="static-search-band">
    <div className="wrap">
      <div className="static-search-capsule" ref={catsWrap}>
        <div className="static-cats-wrap">
          <button
            ref={catsTrigger}
            type="button"
            className={'static-cats-btn' + (categoriesExpanded ? ' is-open' : '')}
            aria-expanded={categoriesExpanded}
            aria-controls={controlsHeroSidebar ? 'hero-categories-list' : 'static-categories-menu'}
            onClick={controlsHeroSidebar ? toggleHeroCategories : () => setCatsOpen(open => !open)}
          >
            <LayoutGrid size={17} strokeWidth={2} aria-hidden="true" />
            <span>All Categories</span>
            <ChevronDown size={15} className="static-cats-chevron" aria-hidden="true" />
          </button>

          {dropdownOpen && (
            <div id="static-categories-menu" className="static-cats-dropdown" role="region" aria-label="All wholesale categories">
              <div className="static-cats-list">
                {heroSidebarItems.map(entry => {
                  const hasSub = Boolean(entry.links?.length)
                  const isCurrent = activeCatId === entry.id
                  return (
                    <div
                      key={entry.id}
                      className={'static-cats-item' + (isCurrent ? ' is-active' : '')}
                      onMouseEnter={() => { if (hasSub) setActiveCatId(entry.id) }}
                    >
                      <Link
                        className="static-cats-link"
                        to={entry.to}
                        onFocus={() => { if (hasSub) setActiveCatId(entry.id) }}
                        onClick={() => setCatsOpen(false)}
                      >
                        <span
                          className={'hero-sidebar-icon ' + (entry.kind === 'deals' ? 'is-deals' : entry.kind === 'more' ? 'is-more' : '')}
                          style={entry.accent ? { background: entry.accent } : undefined}
                        >
                          {entry.kind === 'deals' ? <Percent size={17} strokeWidth={2.3} /> : entry.kind === 'more' ? <LayoutGrid size={17} /> : <img src={entry.image} alt="" width={36} height={36} />}
                        </span>
                        <span className="hero-sidebar-label">{entry.label}</span>
                        {hasSub && <ChevronRight size={14} className="hero-sidebar-arrow" />}
                      </Link>
                    </div>
                  )
                })}
              </div>
              {activeCatEntry && (
                <div className="static-cats-panel">
                  <div className="hero-flyout-title">{activeCatEntry.label}</div>
                  <div className="hero-flyout-links">
                    {activeCatEntry.links!.map(link => (
                      <Link
                        key={link.category}
                        to={shopLink(link.department, link.category)}
                        onClick={() => setCatsOpen(false)}
                      >
                        <span>{link.category}</span>
                        <ChevronRight size={15} />
                      </Link>
                    ))}
                  </div>
                  <Link className="hero-flyout-all" to={activeCatEntry.to} onClick={() => setCatsOpen(false)}>
                    View all {activeCatEntry.label.toLowerCase()} <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        <form className="static-search-form" role="search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="header-dept-select">Filter department</label>
          <select id="header-dept-select" className="static-search-dept" value={searchDept} onChange={event => setSearchDept(event.target.value)}>
            <option value="">All Category</option>
            {departments.map(dept => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
          </select>
          <input
            aria-label={ui.search}
            placeholder="Search"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
          <button className="static-search-submit" aria-label="Submit search" type="submit">
            <span>SEARCH</span>
          </button>
        </form>
      </div>
    </div>
  </div>
  </>
}
export function Drawer({ title, close, children, className = '' }: { title: string; close: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    const previous = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => { dialog.close(); document.body.style.overflow = previous }
  }, [])
  function dismiss() { ref.current?.close(); close() }
  return <dialog ref={ref} className={'drawer ' + className} aria-label={title} onCancel={event => { event.preventDefault(); dismiss() }} onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
    <div className="drawer-panel"><div className="drawer-heading"><h2>{title}</h2><button autoFocus className="icon-button" aria-label={'Close ' + title.toLowerCase()} onClick={dismiss}><X size={22} /></button></div>{children}</div>
  </dialog>
}
export function Breadcrumbs({ items }: { items: { title: string; to?: string }[] }) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">{ui.home}</Link>{items.map(({ title, to }, index) => <span key={index}><ChevronRight size={14} />{to ? <Link to={to}>{title}</Link> : <span aria-current="page">{title}</span>}</span>)}</nav>
}
declare global {
  interface Window {
    lazySizes?: {
      loader?: {
        checkElems?: () => void
        unveil?: (el: HTMLElement) => void
      }
    }
  }
}

export function LazyImage({ src, alt, width, height, className = '' }: { src: string; alt: string; width: number; height: number; className?: string }) {
  const ref = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    setLoaded(false)
    const done = () => setLoaded(true)
    el.addEventListener('lazyloaded', done)
    const raf = requestAnimationFrame(() => { window.lazySizes?.loader?.checkElems?.() })
    const fallback = setTimeout(() => {
      if (!el.getAttribute('src')) {
        el.setAttribute('src', src)
        el.classList.remove('lazyload', 'lazyloading')
        el.classList.add('lazyloaded')
        setLoaded(true)
      }
    }, 1200)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(fallback)
      el.removeEventListener('lazyloaded', done)
    }
  }, [src])
  const stateClass = loaded ? 'lazyloaded' : 'lazyload'
  return <img ref={ref} className={className ? `${stateClass} ${className}` : stateClass} data-src={src} src={loaded ? src : undefined} alt={alt} width={width} height={height} decoding="async" onLoad={() => { if (ref.current?.getAttribute('src') === src) setLoaded(true) }} />
}

type SidebarItem = {
  id: string
  label: string
  to: string
  image?: string
  accent?: string
  kind?: 'deals' | 'more'
  links?: { department: string; category: string }[]
}

const heroSidebarItems: SidebarItem[] = [
  { id: 'deals', label: 'In Stock & Ready', to: '/shop?stock=In+stock', kind: 'deals' },
  {
    id: 'boxes', label: 'Foam & Bagasse Boxes', to: shopLink('takeaway', 'Foam boxes'), image: '/categories/foam-boxes.webp', accent: '#cde7ec', links: [
      { department: 'takeaway', category: 'Foam boxes' }, { department: 'takeaway', category: 'Bagasse boxes' },
    ]
  },
  {
    id: 'asian', label: 'Noodle & Sushi Boxes', to: shopLink('takeaway', 'Paper & noodle boxes'), image: '/categories/paper-noodle-boxes.webp', accent: '#ffebb0', links: [
      { department: 'takeaway', category: 'Paper & noodle boxes' }, { department: 'takeaway', category: 'Sushi boxes' },
    ]
  },
  {
    id: 'bowls', label: 'Salad & Soup Bowls', to: shopLink('takeaway', 'Soup bowls'), image: '/categories/salad-bowls.webp', accent: '#d3ecdc', links: [
      { department: 'takeaway', category: 'Salad bowls' }, { department: 'takeaway', category: 'Soup bowls' },
      { department: 'takeaway', category: 'Sauce cups' }, { department: 'takeaway', category: 'Microwave containers' },
    ]
  },
  {
    id: 'trays', label: 'Trays, Plates & Bags', to: shopLink('takeaway', 'Aluminum & sealing trays'), image: '/categories/aluminum-trays.webp', accent: '#dce6ee', links: [
      { department: 'takeaway', category: 'Aluminum & sealing trays' }, { department: 'takeaway', category: 'Paper plates & boards' },
      { department: 'takeaway', category: 'Carrier bags & wrapping' },
    ]
  },
  {
    id: 'cups', label: 'Cups & Drinking Straws', to: shopLink('table', 'Paper & coffee cups'), image: '/categories/coffee-cups.webp', accent: '#eedfcf', links: [
      { department: 'table', category: 'Cold & clear cups' }, { department: 'table', category: 'Paper & coffee cups' },
      { department: 'table', category: 'Drinking straws' },
    ]
  },
  {
    id: 'table', label: 'Napkins & Cutlery', to: shopLink('table', 'Motif & colored napkins'), image: '/categories/motif-napkins.webp', accent: '#dcf0d5', links: [
      { department: 'table', category: 'White & cocktail napkins' }, { department: 'table', category: 'Motif & colored napkins' },
      { department: 'table', category: 'Cutlery & skewers' }, { department: 'table', category: 'Tablecloths & candles' },
    ]
  },
  {
    id: 'food', label: 'Plum Wines & Cookies', to: shopLink('food', 'Plum & rice wines'), image: '/categories/plum-wines.webp', accent: '#f5d4df', links: [
      { department: 'food', category: 'Plum & rice wines' }, { department: 'food', category: 'Fortune cookies' },
    ]
  },
  {
    id: 'clean', label: 'Cleaning & Hygiene', to: shopLink('cleaning', 'Surface & kitchen cleaners'), image: '/categories/kitchen-cleaners.webp', accent: '#d2eef2', links: [
      { department: 'cleaning', category: 'Surface & kitchen cleaners' }, { department: 'cleaning', category: 'Disinfectants & soaps' },
      { department: 'cleaning', category: 'Hygiene paper & bin bags' }, { department: 'cleaning', category: 'Gloves & masks' },
    ]
  },
  {
    id: 'more', label: 'Equipment & Supplies', to: shopLink('equipment'), kind: 'more', links: [
      { department: 'equipment', category: 'Tray sealers & film' }, { department: 'equipment', category: 'Dispensers' },
      { department: 'equipment', category: 'Thermal rolls & tape' }, { department: 'equipment', category: 'Chafing fuel' },
    ]
  },
]

const heroQuickTags = [
  { label: 'Foam Boxes', department: 'takeaway', category: 'Foam boxes' },
  { label: 'Bagasse Boxes', department: 'takeaway', category: 'Bagasse boxes' },
  { label: 'Noodle Boxes', department: 'takeaway', category: 'Paper & noodle boxes' },
  { label: 'Sushi Boxes', department: 'takeaway', category: 'Sushi boxes' },
  { label: 'Salad Bowls', department: 'takeaway', category: 'Salad bowls' },
  { label: 'Soup Bowls', department: 'takeaway', category: 'Soup bowls' },
  { label: 'Sauce Cups', department: 'takeaway', category: 'Sauce cups' },
  { label: 'Coffee Cups', department: 'table', category: 'Paper & coffee cups' },
  { label: 'Napkins', department: 'table', category: 'Motif & colored napkins' },
  { label: 'Carrier Bags', department: 'takeaway', category: 'Carrier bags & wrapping' },
]

const heroSlides = [
  {
    id: 'takeaway-blue',
    theme: 'slide-blue',
    badge: 'Wholesale Cartons · Ready Stock',
    title: 'TAKEAWAY PACKAGING',
    subtitle: 'FOAM, NOODLE & SUSHI BOXES',
    body: '811 wholesale essentials for restaurants & gastronomy. Prices net excl. 19% VAT.',
    cta: 'Shop Takeaway Packaging',
    to: shopLink('takeaway'),
    ghost: 'TAKEAWAY',
    images: [
      { src: '/categories/paper-noodle-boxes.webp', alt: 'Paper noodle box', cls: 'hero-cutout-main' },
      { src: '/categories/sushi-boxes.webp', alt: 'Sushi tray with clear lid', cls: 'hero-cutout-top' },
      { src: '/categories/foam-boxes.webp', alt: '3-compartment foam dinner box', cls: 'hero-cutout-side' },
    ],
  },
  {
    id: 'eco-amber',
    theme: 'slide-amber',
    badge: 'Free Standard Delivery',
    title: 'ORDERS FROM €300 NET',
    subtitle: 'ECO BAGASSE & SOUP BOWLS',
    body: 'Sturdy molded sugarcane containers, insulated soup bowls & crystal salad bowls.',
    cta: 'Explore Eco Packaging',
    to: shopLink('takeaway', 'Bagasse boxes'),
    ghost: 'BAGASSE',
    images: [
      { src: '/categories/bagasse-boxes.webp', alt: 'Sugarcane bagasse boxes', cls: 'hero-cutout-main' },
      { src: '/categories/soup-bowls.webp', alt: 'Kraft and white soup bowls', cls: 'hero-cutout-top' },
      { src: '/categories/salad-bowls.webp', alt: 'Clear faceted salad bowl', cls: 'hero-cutout-side' },
    ],
  },
  {
    id: 'supplies-teal',
    theme: 'slide-teal',
    badge: 'Complete Restaurant Supply',
    title: 'CUPS, NAPKINS & HYGIENE',
    subtitle: 'DRINKS, CLEANING & SEALERS',
    body: 'Hot & cold cups, folded napkins, kitchen degreasers & commercial tray sealers.',
    cta: 'Browse Table & Hygiene',
    to: shopLink('table'),
    ghost: 'SUPPLIES',
    images: [
      { src: '/categories/coffee-cups.webp', alt: 'Paper coffee cup', cls: 'hero-cutout-main' },
      { src: '/categories/motif-napkins.webp', alt: 'Embossed folded dinner napkin', cls: 'hero-cutout-top' },
      { src: '/categories/kitchen-cleaners.webp', alt: 'Industrial kitchen cleaner', cls: 'hero-cutout-side' },
    ],
  },
]

export function HeroSection({ categoriesOpen }: { categoriesOpen: boolean }) {
  const [slideIndex, setSlideIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [activeSidebar, setActiveSidebar] = useState('')
  const slide = heroSlides[slideIndex]

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setSlideIndex(i => (i + 1) % heroSlides.length), 6500)
    return () => clearInterval(timer)
  }, [paused])

  useEffect(() => {
    requestAnimationFrame(() => window.lazySizes?.loader?.checkElems?.())
  }, [slideIndex])

  function stepSlide(delta: number) {
    setSlideIndex(i => (i + delta + heroSlides.length) % heroSlides.length)
  }

  return <section className="hero-section" aria-label="Storefront highlights">
    <div className={'wrap hero-shell' + (categoriesOpen ? ' has-sidebar' : '')}>
      <aside id="hero-categories-list" className="hero-sidebar" hidden={!categoriesOpen} aria-label="Wholesale categories" onMouseLeave={() => setActiveSidebar('')}>
        <ul className="hero-sidebar-list">
          {heroSidebarItems.map(entry => {
            const hasSub = Boolean(entry.links?.length)
            const open = activeSidebar === entry.id
            return <li key={entry.id} className={'hero-sidebar-item' + (open ? ' is-open' : '')} onMouseEnter={() => hasSub ? setActiveSidebar(entry.id) : setActiveSidebar('')}>
              <Link className="hero-sidebar-link" to={entry.to} onFocus={() => hasSub && setActiveSidebar(entry.id)}>
                <span className={'hero-sidebar-icon ' + (entry.kind === 'deals' ? 'is-deals' : entry.kind === 'more' ? 'is-more' : '')} style={entry.accent ? { background: entry.accent } : undefined}>
                  {entry.kind === 'deals' ? <Percent size={19} strokeWidth={2.3} /> : entry.kind === 'more' ? <LayoutGrid size={19} /> : <img src={entry.image} alt="" width={44} height={44} />}
                </span>
                <span className="hero-sidebar-label">{entry.label}</span>
                {hasSub && <ChevronRight className="hero-sidebar-arrow" size={14} />}
              </Link>
              {hasSub && open && <div className="hero-flyout" role="region" aria-label={entry.label}>
                <div className="hero-flyout-title">{entry.label}</div>
                <div className="hero-flyout-links">
                  {entry.links!.map(link => <Link key={link.category} to={shopLink(link.department, link.category)}>{link.category}<ChevronRight size={15} /></Link>)}
                </div>
                <Link className="hero-flyout-all" to={entry.to}>View all <ArrowRight size={15} /></Link>
              </div>}
            </li>
          })}
        </ul>
      </aside>

      <div className="hero-main">
        <div className="hero-tags" aria-label="Quick category shortcuts">
          {heroQuickTags.map(tag => <Link key={tag.category} className="hero-tag" to={shopLink(tag.department, tag.category)}>{tag.label}</Link>)}
        </div>

        <div className={'hero-banner ' + slide.theme} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <span className="hero-banner-ghost" aria-hidden="true">{slide.ghost}</span>
          <div key={slide.id} className="hero-banner-inner">
            <div className="hero-banner-visual" aria-hidden="true">
              {slide.images.map(img => <LazyImage key={img.src} src={img.src} alt={img.alt} width={440} height={440} className={'hero-cutout ' + img.cls} />)}
            </div>
            <div className="hero-banner-copy">
              <span className="hero-banner-badge">{slide.badge}</span>
              <h2>{slide.title}</h2>
              <p className="hero-banner-sub">{slide.subtitle}</p>
              <p className="hero-banner-desc">{slide.body}</p>
              <Link className="hero-banner-cta" to={slide.to}>{slide.cta} <ArrowRight size={17} /></Link>
            </div>
          </div>

          <button type="button" className="hero-slide-arrow prev" aria-label="Previous hero slide" onClick={() => stepSlide(-1)}><ArrowLeft size={18} /></button>
          <button type="button" className="hero-slide-arrow next" aria-label="Next hero slide" onClick={() => stepSlide(1)}><ArrowRight size={18} /></button>

          <div className="hero-slide-dots" role="tablist" aria-label="Hero slides">
            {heroSlides.map((s, idx) => (
              <button key={s.id} type="button" role="tab" aria-selected={idx === slideIndex} aria-label={'Show slide ' + (idx + 1) + ': ' + s.title} className={'hero-dot' + (idx === slideIndex ? ' active' : '')} onClick={() => setSlideIndex(idx)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
}

export function FeaturedCategories() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [flipDir, setFlipDir] = useState<'left' | 'right' | ''>('')
  const [flipSeq, setFlipSeq] = useState(0)
  const [tappedSlug, setTappedSlug] = useState('')
  const flipTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => { clearTimeout(flipTimer.current) }, [])

  function triggerFlip(direction: 'left' | 'right') {
    const track = trackRef.current
    if (track) {
      const step = Math.max(240, track.clientWidth * 0.68)
      if (direction === 'right') {
        const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 12
        track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + step, behavior: 'smooth' })
      } else {
        const atStart = track.scrollLeft <= 12
        track.scrollTo({ left: atStart ? track.scrollWidth : Math.max(0, track.scrollLeft - step), behavior: 'smooth' })
      }
    }
    setFlipDir(direction)
    setFlipSeq(seq => seq + 1)
    clearTimeout(flipTimer.current)
    flipTimer.current = setTimeout(() => setFlipDir(''), 600)
    requestAnimationFrame(() => window.lazySizes?.loader?.checkElems?.())
    setTimeout(() => window.lazySizes?.loader?.checkElems?.(), 260)
  }

  return <section className="featured-categories" aria-labelledby="featured-categories-heading">
    <h2 id="featured-categories-heading">FEATURED CATEGORIES</h2>
    <div className="featured-carousel">
      <button type="button" className="featured-arrow prev" aria-label="Flip featured categories left" onClick={() => triggerFlip('left')}>
        <ChevronLeft size={26} strokeWidth={2.2} />
      </button>
      <div
        ref={trackRef}
        className={'featured-track' + (flipDir ? ` flipping-${flipDir}` : '')}
        onScroll={() => window.lazySizes?.loader?.checkElems?.()}
      >
        {featuredCategories.map((item, index) => (
          <Link
            key={item.slug}
            to={shopLink(item.department, item.category)}
            className={'featured-cat' + (tappedSlug === item.slug ? ' is-tapped' : '')}
            style={{ '--i': index, '--circle': item.accent } as CSSProperties}
            onPointerDown={() => setTappedSlug(item.slug)}
            onPointerLeave={() => { if (tappedSlug === item.slug) setTappedSlug('') }}
          >
            <span className="featured-cat-visual">
              <span className="featured-circle" aria-hidden="true" />
              <LazyImage src={item.image} alt={item.label} width={440} height={440} className="featured-cat-img" />
            </span>
            <span className="featured-label">{item.label}</span>
          </Link>
        ))}
      </div>
      <button type="button" className="featured-arrow next" aria-label="Flip featured categories right" onClick={() => triggerFlip('right')}>
        <ChevronRight size={26} strokeWidth={2.2} />
      </button>
    </div>
  </section>
}

export function ProductPhoto({ item }: { item: Product }) {
  return <div className="product-photo"><LazyImage src={productImageSrc(item.photo)} alt={item.name} width={400} height={400} /></div>
}
export function Favorite({ item }: { item: Product }) {
  const { state, update } = useStore()
  const saved = state.favorites.includes(item.id)
  return <button className={'icon-button favorite ' + (saved ? 'saved' : '')} aria-label={(saved ? 'Remove from' : 'Add to') + ' favorites: ' + item.name} aria-pressed={saved} onClick={() => update(previous => ({ ...previous, favorites: saved ? previous.favorites.filter(id => id !== item.id) : [...previous.favorites, item.id] }))}><Heart size={19} fill={saved ? 'currentColor' : 'none'} /></button>
}
export function Price({ cents, unit = 'carton' }: { cents: number; unit?: string }) {
  if (cents <= 0) return <span className="price"><strong>On request</strong></span>
  return <span className="price"><strong>{money(cents)}</strong><small> net / {unit}</small></span>
}
export function Stock({ available }: { available: boolean }) {
  return <span className={'stock ' + (available ? 'in' : 'out')}>{available ? <Check size={14} /> : null}{available ? ui.available : ui.unavailable}</span>
}
export function AddButton({ item, quantity = 1, compact = false }: { item: Product; quantity?: number; compact?: boolean }) {
  const { update, showAddedPopup } = useStore()
  return <button className="button primary" disabled={!item.available || quantity < 1} aria-label={item.available ? 'Add ' + item.name + ' to cart' : item.name + ' unavailable'} onClick={() => {
    update(previous => ({ ...previous, cart: { ...previous.cart, [item.id]: Math.min(9999, (previous.cart[item.id] ?? 0) + quantity) } }))
    showAddedPopup(item, quantity)
  }}><ShoppingCart size={17} />{item.available ? (compact ? 'Add' : ui.add) : ui.unavailable}</button>
}
function ProductQuickActions({ item, listing, className = 'card-actions' }: { item: Product; listing: string; className?: string }) {
  const { update, showAddedPopup } = useStore()
  return (
    <div className={className} aria-label={'Quick actions for ' + item.name}>
      <button
        type="button"
        className="card-action-btn is-primary-action"
        disabled={!item.available}
        aria-label={item.available ? 'Quick add ' + item.name + ' to cart' : item.name + ' unavailable'}
        title={item.available ? 'Add to cart' : 'Unavailable'}
        onClick={() => {
          update(previous => ({ ...previous, cart: { ...previous.cart, [item.id]: Math.min(9999, (previous.cart[item.id] ?? 0) + 1) } }))
          showAddedPopup(item, 1)
        }}
      >
        <ShoppingBag size={17} strokeWidth={1.85} />
      </button>
      <Favorite item={item} />
      <Link className="card-action-btn" aria-label={'Browse more ' + item.category} title={'More ' + item.category} to={shopLink(item.department, item.category)}>
        <RefreshCw size={16} strokeWidth={1.85} />
      </Link>
      <Link className="card-action-btn" aria-label={'View details for ' + item.name} title="View product" to={'/product/' + item.slug} state={{ listing }}>
        <Search size={17} strokeWidth={1.85} />
      </Link>
    </div>
  )
}
export function ProductCard({ item }: { item: Product }) {
  const location = useLocation()
  const listing = location.pathname + location.search
  return <article className="card">
    <div className="card-media">
      <Link className="card-photo" aria-label={'View ' + item.name} to={'/product/' + item.slug} state={{ listing }}><ProductPhoto item={item} /></Link>
      <ProductQuickActions item={item} listing={listing} />
    </div>
    <div className="card-body">
      <Link className="product-name" to={'/product/' + item.slug} state={{ listing }}>{item.name}</Link>
      <p className="card-spec-line">{item.number} · {item.contents}</p>
      <div className="card-price-row">
        <Price cents={item.price} unit={item.unit} />
        {!item.available && <Stock available={false} />}
      </div>
    </div>
  </article>
}
export function ProductListRow({ item }: { item: Product }) {
  const location = useLocation()
  const listing = location.pathname + location.search
  return (
    <article className="product-list-card">
      <Link className="product-list-photo" aria-label={'View ' + item.name} to={'/product/' + item.slug} state={{ listing }}>
        <ProductPhoto item={item} />
      </Link>
      <div className="product-list-body">
        <div className="product-list-meta">
          <span>Model {item.number}</span>
          <span aria-hidden="true">·</span>
          <span>{item.category}</span>
        </div>
        <Link className="product-list-title" to={'/product/' + item.slug} state={{ listing }}>{item.name}</Link>
        <p className="product-list-desc">{item.contents}</p>
        <Stock available={item.available} />
      </div>
      <div className="product-list-end">
        <div className="product-list-price">
          <Price cents={item.price} unit={item.unit} />
        </div>
        <ProductQuickActions item={item} listing={listing} className="inline-quick-actions" />
      </div>
    </article>
  )
}
export function ProductTable({ items }: { items: Product[] }) {
  const location = useLocation()
  const listing = location.pathname + location.search
  return (
    <div className="product-table-wrap">
      <table className="product-table">
        <thead className="sr-only">
          <tr>
            <th>Image</th>
            <th>Product Name</th>
            <th>Model &amp; Stock</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td className="pt-img-cell" data-label="Image">
                <Link className="pt-thumb" aria-label={'View ' + item.name} to={'/product/' + item.slug} state={{ listing }}>
                  <ProductPhoto item={item} />
                </Link>
              </td>
              <td className="pt-name-cell" data-label="Product">
                <Link className="pt-name" to={'/product/' + item.slug} state={{ listing }}>{item.name}</Link>
                <div className="pt-sub">{item.contents}</div>
              </td>
              <td className="pt-meta-cell" data-label="SKU & Stock">
                <div className="pt-sku">Model: {item.number}</div>
                <Stock available={item.available} />
              </td>
              <td className="pt-price-cell" data-label="Price">
                <Price cents={item.price} unit={item.unit} />
              </td>
              <td className="pt-actions-cell" data-label="Actions">
                <ProductQuickActions item={item} listing={listing} className="inline-quick-actions" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export function Quantity({ value, change, name }: { value: number; change: (quantity: number) => void; name: string }) {
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])
  return <div className="quantity">
    <button aria-label={'Decrease cartons for ' + name} disabled={value <= 1} onClick={() => change(value - 1)}><Minus size={15} /></button>
    <input aria-label={'Cartons for ' + name} type="number" inputMode="numeric" min="1" max="9999" step="1" value={draft}
      onChange={event => { const entered = event.target.value; setDraft(entered); const next = Number(entered); if (Number.isSafeInteger(next) && next > 0 && next <= 9999) change(next) }}
      onBlur={() => setDraft(String(value))} />
    <button aria-label={'Increase cartons for ' + name} disabled={value >= 9999} onClick={() => change(value + 1)}><Plus size={15} /></button>
  </div>
}
export function CartSummary({ lines, children, threshold = true }: { lines: Line[]; children?: ReactNode; threshold?: boolean }) {
  const total = subtotal(lines)
  const { remaining } = delivery(total)
  return <aside className="panel summary"><h2>Order summary</h2>
    <div className="summary-total"><strong>{ui.subtotal}</strong><strong>{money(total)}</strong></div>
    <p className="muted">Prices exclude VAT.</p>
    {threshold && <div className="delivery-note"><Truck size={21} /><span>{remaining ? money(remaining) + ' more to reach the delivery minimum. Pickup is available.' : 'Delivery minimum reached. Select an eligible address in checkout for free delivery.'}</span></div>}
    {children}
  </aside>
}
function deliveryPeriodLabel() {
  const fmt = (days: number) => {
    const d = new Date()
    d.setDate(d.getDate() + days)
    const dd = String(d.getDate()).padStart(2, '0')
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const yy = String(d.getFullYear()).slice(-2)
    return `${dd}.${mm}.${yy}`
  }
  return `${fmt(1)} - ${fmt(3)}`
}

export function ShoppingCartContent({ addedCount = 0, messages = [], onContinue, onNavigate }: { addedCount?: number; messages?: string[]; onContinue: () => void; onNavigate: () => void }) {
  const { state, update } = useStore()
  const { liveProductMap } = useLiveCatalog()
  const navigate = useNavigate()
  const lines = cartLines(state.cart, liveProductMap)
  const total = subtotal(lines)
  const { remaining } = delivery(total)
  const [shippingInfo, setShippingInfo] = useState(false)
  const [voucher, setVoucher] = useState('')
  const [voucherMsg, setVoucherMsg] = useState('')
  const voucherInput = useRef<HTMLInputElement>(null)
  const deliveryWindow = deliveryPeriodLabel()

  function submitVoucher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!voucher.trim()) { setVoucherMsg(''); voucherInput.current?.focus(); return }
    setVoucherMsg('Voucher codes are not active in this demo storefront.')
  }

  return <div className="cart-sheet">
    <div className="cart-sheet-head">
      <h2>Shopping cart</h2>
      <span className="cart-positions">Position {lines.length}</span>
    </div>
    {addedCount > 0 && <div className="cart-added-alert" role="status"><CircleCheck size={20} /><span>{addedCount} {addedCount === 1 ? 'product' : 'products'} added to the shopping cart.</span></div>}
    {messages.length > 0 && <div className="notice" role="status">{messages.map(m => <p key={m}>{m}</p>)}</div>}
    {!lines.length ? <div className="cart-empty">
      <p className="muted">Your shopping cart is empty.</p>
      <button type="button" className="button primary full" onClick={onContinue}>{ui.browse}</button>
    </div> : <>
      <div className="cart-items-stack">{lines.map(line => <article className="cart-item-card" key={line.id}>
        <div className="cart-item-top">
          <Link className="cart-thumb" to={'/product/' + line.slug} onClick={onNavigate}><ProductPhoto item={line} /></Link>
          <button type="button" className="cart-remove-btn" aria-label={'Remove ' + line.name} onClick={() => update(previous => ({ ...previous, cart: setQuantity(previous.cart, line.id, 0) }))}><X size={20} /></button>
        </div>
        <Link className="cart-item-title" to={'/product/' + line.slug} onClick={onNavigate}>{line.name}</Link>
        <p className="cart-item-meta">Product No.: {line.number}</p>
        <p className="cart-item-meta">Delivery period: {deliveryWindow}</p>
        {!line.available && <p className="error">Unavailable</p>}
        <div className="cart-item-number-row">
          <span>Number</span>
          <Quantity name={line.name} value={line.quantity} change={number => update(previous => ({ ...previous, cart: setQuantity(previous.cart, line.id, number) }))} />
        </div>
        <div className="cart-item-line-total">{money(line.price * line.quantity)}</div>
      </article>)}</div>
      <div className="cart-sheet-summary">
        <div className="cart-sum-row"><span>Subtotal</span><span>{money(total)}</span></div>
        <div className="cart-sum-row">
          <span>Shipping costs <button type="button" className="shipping-link" aria-expanded={shippingInfo} onClick={() => setShippingInfo(v => !v)}>(Standard)</button></span>
          <span>+ {money(0)}</span>
        </div>
        {shippingInfo && <p className="shipping-detail">{remaining ? `${money(remaining)} more for free delivery on eligible routes. Pickup is free at any order value.` : 'Free standard delivery minimum reached for eligible addresses. Pickup is also free.'}</p>}
        <p className="cart-vat-note">Prices exclude VAT and shipping costs.</p>
        <form className="voucher-form" onSubmit={submitVoucher}>
          <label htmlFor="voucher-code-input">Voucher code</label>
          <div className="voucher-field">
            <input id="voucher-code-input" ref={voucherInput} type="text" placeholder="Enter voucher code..." value={voucher} onChange={e => { setVoucher(e.target.value); if (voucherMsg) setVoucherMsg('') }} />
            <button type="submit" aria-label="Apply voucher code"><Check size={19} /></button>
          </div>
          {voucherMsg && <p className="voucher-msg">{voucherMsg}</p>}
        </form>
        <button type="button" className="checkout-cta" onClick={() => { onNavigate(); navigate('/checkout') }}>To the checkout</button>
      </div>
    </>}
  </div>
}

export function CartDrawer() {
  const { closeCart, addedCount } = useStore()
  const ref = useRef<HTMLDialogElement>(null)
  const location = useLocation()
  const firstOpen = useRef(true)
  useEffect(() => {
    const dialog = ref.current!
    const previous = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => { dialog.close(); document.body.style.overflow = previous }
  }, [])
  useEffect(() => {
    if (firstOpen.current) { firstOpen.current = false; return }
    closeCart()
  }, [location.pathname])
  function dismiss() { ref.current?.close(); closeCart() }
  return <dialog ref={ref} className="drawer cart-drawer" aria-label="Shopping cart" onCancel={event => { event.preventDefault(); dismiss() }} onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
    <div className="cart-drawer-shell">
      <button type="button" className="cart-continue-bar" onClick={dismiss}><ChevronLeft size={20} /> Continue shopping</button>
      <div className="cart-drawer-scroll">
        <ShoppingCartContent addedCount={addedCount} onContinue={dismiss} onNavigate={dismiss} />
      </div>
    </div>
  </dialog>
}

export function AddedToCartModal() {
  const { state, addedPopup, closeAddedPopup } = useStore()
  const { liveProductMap } = useLiveCatalog()
  const navigate = useNavigate()
  const ref = useRef<HTMLDialogElement>(null)
  const location = useLocation()
  const firstOpen = useRef(true)

  useEffect(() => {
    const dialog = ref.current!
    const previous = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => { dialog.close(); document.body.style.overflow = previous }
  }, [])

  useEffect(() => {
    if (firstOpen.current) { firstOpen.current = false; return }
    closeAddedPopup()
  }, [location.pathname])

  if (!addedPopup) return null
  const { item, quantity } = addedPopup
  const lines = cartLines(state.cart, liveProductMap)
  const total = subtotal(lines)
  const totalItems = lines.reduce((sum, line) => sum + line.quantity, 0)

  function dismiss() { ref.current?.close(); closeAddedPopup() }

  return <dialog ref={ref} className="added-modal" aria-label="Added to cart confirmation" onCancel={event => { event.preventDefault(); dismiss() }} onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
    <button type="button" className="added-modal-close" aria-label="Close popup" onClick={dismiss}><X size={18} strokeWidth={2.4} /></button>
    <div className="added-modal-grid">
      <div className="added-modal-left">
        <p className="added-success-msg">Added to cart successfully. What is next?</p>
        <div className="added-item-preview">
          <div className="added-item-thumb"><img src={productImageSrc(item.photo)} alt={item.name} width={120} height={120} /></div>
          <div className="added-item-meta">
            <Link className="added-item-name" to={'/product/' + item.slug} onClick={dismiss}>{item.name}</Link>
            <p className="added-item-qty">{quantity} × <strong>{item.price > 0 ? money(item.price) : 'On request'}</strong></p>
          </div>
        </div>
      </div>
      <div className="added-modal-right">
        <button type="button" className="added-cta-primary" onClick={() => { dismiss(); navigate('/checkout') }}>CHECKOUT</button>
        <div className="added-subtotal-block">
          <span>Order subtotal</span>
          <strong>{money(total)}</strong>
          <small>Your cart contains {totalItems} {totalItems === 1 ? 'item' : 'items'}</small>
        </div>
        <button type="button" className="added-cta-outline" onClick={dismiss}>CONTINUE SHOPPING</button>
        <button type="button" className="added-cta-outline" onClick={() => { dismiss(); navigate('/cart') }}>VIEW CART</button>
      </div>
    </div>
  </dialog>
}

export function Empty({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return <div className="empty"><span className="empty-icon"><Package /></span><h2>{title}</h2><p>{body}</p>{children}</div>
}

const hotDealSpecs: { number: string; discountPct: number; rating: number }[] = [
  { number: '001', discountPct: 12, rating: 5 },
  { number: '002HB', discountPct: 15, rating: 5 },
  { number: '043', discountPct: 10, rating: 4 },
  { number: '126', discountPct: 18, rating: 5 },
  { number: '001P', discountPct: 14, rating: 4 },
  { number: '196040', discountPct: 20, rating: 5 },
  { number: '058', discountPct: 11, rating: 4 },
  { number: '097', discountPct: 16, rating: 5 },
  { number: '047s', discountPct: 13, rating: 4 },
  { number: '479ht', discountPct: 15, rating: 5 },
]

export function HotDealsSection() {
  const { update, showAddedPopup } = useStore()
  const { liveProducts } = useLiveCatalog()
  const dealItems = hotDealSpecs
    .map(spec => {
      const item = liveProducts.find(p => p.number.toLowerCase() === spec.number.toLowerCase() && p.available && p.price > 0)
        ?? liveProducts.find(p => p.available && p.price > 0)
      if (!item) return null
      const originalCents = Math.round(item.price / (1 - spec.discountPct / 100))
      return { item, discountPct: spec.discountPct, originalCents, rating: spec.rating }
    })
    .filter((entry): entry is { item: typeof liveProducts[number]; discountPct: number; originalCents: number; rating: number } => Boolean(entry))

  const [step, setStep] = useState(0)
  const [instantReset, setInstantReset] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(() => (14 * 86400) + (12 * 3600) + (6 * 60) + 34)

  useEffect(() => {
    const countdown = setInterval(() => {
      setSecondsLeft(prev => (prev > 1 ? prev - 1 : 14 * 86400))
    }, 1000)
    return () => clearInterval(countdown)
  }, [])

  useEffect(() => {
    if (dealItems.length <= 1) return
    const slideTimer = setInterval(() => {
      setInstantReset(false)
      setStep(prev => prev + 1)
    }, 2000)
    return () => clearInterval(slideTimer)
  }, [dealItems.length])

  useEffect(() => {
    if (step < dealItems.length) return
    const resetTimer = setTimeout(() => {
      setInstantReset(true)
      setStep(0)
    }, 580)
    return () => clearTimeout(resetTimer)
  }, [step, dealItems.length])

  const days = Math.floor(secondsLeft / 86400)
  const hours = Math.floor((secondsLeft % 86400) / 3600)
  const minutes = Math.floor((secondsLeft % 3600) / 60)
  const seconds = secondsLeft % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  const loopItems = [...dealItems, ...dealItems]

  return (
    <section className="hot-deals-section" aria-labelledby="hot-deals-heading">
      <div className="hot-deals-head">
        <h2 id="hot-deals-heading"><span className="hot-accent">Hot Deals!</span> Get Our Best Price</h2>
        <Link className="hot-deals-all" to="/shop?stock=In+stock">+ See All Products</Link>
      </div>

      <div className="hot-deals-frame">
        <div className="hot-deals-timer" aria-label="Wholesale deal countdown">
          <div className="hot-timer-clock" aria-hidden="true">
            <AlarmClock size={34} strokeWidth={1.85} />
          </div>
          <div className="hot-timer-units">
            <div className="hot-timer-box"><strong>{days}</strong><span>DAYS</span></div>
            <div className="hot-timer-box"><strong>{pad(hours)}</strong><span>HOURS</span></div>
            <div className="hot-timer-box"><strong>{pad(minutes)}</strong><span>MINUTES</span></div>
            <div className="hot-timer-box"><strong>{pad(seconds)}</strong><span>SECONDS</span></div>
          </div>
        </div>

        <div className="hot-deals-viewport">
          <div
            className={'hot-deals-track' + (instantReset ? ' is-resetting' : '')}
            style={{ '--deal-step': step } as CSSProperties}
          >
            {loopItems.map((entry, idx) => (
              <article className="hot-deal-card" key={`${entry.item.id}-${idx}`}>
                <div className="hot-deal-media">
                  <span className="hot-deal-badge">-{entry.discountPct}%</span>
                  <Link className="hot-deal-photo" to={'/product/' + entry.item.slug}>
                    <img src={productImageSrc(entry.item.photo)} alt={entry.item.name} width={220} height={220} loading="lazy" />
                  </Link>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="card-action-btn is-primary-action"
                      aria-label={'Quick add ' + entry.item.name + ' to cart'}
                      title="Add to cart"
                      onClick={() => {
                        update(previous => ({ ...previous, cart: { ...previous.cart, [entry.item.id]: Math.min(9999, (previous.cart[entry.item.id] ?? 0) + 1) } }))
                        showAddedPopup(entry.item, 1)
                      }}
                    >
                      <ShoppingBag size={16} strokeWidth={1.85} />
                    </button>
                    <Favorite item={entry.item} />
                    <Link className="card-action-btn" aria-label={'View ' + entry.item.name} title="View product" to={'/product/' + entry.item.slug}>
                      <Search size={16} strokeWidth={1.85} />
                    </Link>
                  </div>
                </div>
                <div className="hot-deal-body">
                  <Link className="hot-deal-title" to={'/product/' + entry.item.slug}>{entry.item.name}</Link>
                  <div className="hot-deal-stars" aria-label={`${entry.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star
                        key={star}
                        size={13}
                        strokeWidth={1.8}
                        className={star <= entry.rating ? 'is-filled' : 'is-empty'}
                        fill={star <= entry.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  <div className="hot-deal-prices">
                    <strong>{money(entry.item.price)}</strong>
                    <del>{money(entry.originalCents)}</del>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const showcaseBrands = [
  { name: 'Duni', style: 'brand-duni' },
  { name: 'HotForm', style: 'brand-hotform' },
  { name: 'Sabert', style: 'brand-sabert' },
  { name: 'Caterline', style: 'brand-caterline' },
  { name: 'Fasana', style: 'brand-fasana' },
  { name: 'Tork', style: 'brand-tork' },
  { name: 'Mank', style: 'brand-mank' },
]

const categoryShowcaseCards = [
  {
    title: 'Takeaway Boxes',
    to: shopLink('takeaway', 'Foam boxes'),
    image: '/categories/paper-noodle-boxes.webp',
    tint: 'linear-gradient(135deg, #d8ebf6 0%, #eef5fb 100%)',
    links: [
      { label: 'Foam Boxes', to: shopLink('takeaway', 'Foam boxes') },
      { label: 'Bagasse Boxes', to: shopLink('takeaway', 'Bagasse boxes') },
      { label: 'Paper & Noodle Boxes', to: shopLink('takeaway', 'Paper & noodle boxes') },
      { label: 'Sushi Boxes', to: shopLink('takeaway', 'Sushi boxes') },
    ],
  },
  {
    title: 'Bowls & Containers',
    to: shopLink('takeaway', 'Salad bowls'),
    image: '/categories/salad-bowls.webp',
    tint: 'linear-gradient(135deg, #d7efe0 0%, #eff9f2 100%)',
    links: [
      { label: 'Salad Bowls', to: shopLink('takeaway', 'Salad bowls') },
      { label: 'Soup Bowls', to: shopLink('takeaway', 'Soup bowls') },
      { label: 'Sauce Cups', to: shopLink('takeaway', 'Sauce cups') },
      { label: 'Microwave Containers', to: shopLink('takeaway', 'Microwave containers') },
    ],
  },
  {
    title: 'Trays, Plates & Bags',
    to: shopLink('takeaway', 'Aluminum & sealing trays'),
    image: '/categories/aluminum-trays.webp',
    tint: 'linear-gradient(135deg, #e2e9f2 0%, #f4f7fb 100%)',
    links: [
      { label: 'Aluminum & Sealing Trays', to: shopLink('takeaway', 'Aluminum & sealing trays') },
      { label: 'Paper Plates & Boards', to: shopLink('takeaway', 'Paper plates & boards') },
      { label: 'Carrier Bags & Wrapping', to: shopLink('takeaway', 'Carrier bags & wrapping') },
      { label: 'All Takeaway Packaging', to: shopLink('takeaway') },
    ],
  },
  {
    title: 'Cups & Straws',
    to: shopLink('table', 'Paper & coffee cups'),
    image: '/categories/coffee-cups.webp',
    tint: 'linear-gradient(135deg, #f3e4d4 0%, #fbf5ee 100%)',
    links: [
      { label: 'Paper & Coffee Cups', to: shopLink('table', 'Paper & coffee cups') },
      { label: 'Cold & Clear Cups', to: shopLink('table', 'Cold & clear cups') },
      { label: 'Drinking Straws', to: shopLink('table', 'Drinking straws') },
      { label: 'All Table Service', to: shopLink('table') },
    ],
  },
  {
    title: 'Napkins & Cutlery',
    to: shopLink('table', 'Motif & colored napkins'),
    image: '/categories/motif-napkins.webp',
    tint: 'linear-gradient(135deg, #e0f1d8 0%, #f3faef 100%)',
    links: [
      { label: 'White & Cocktail Napkins', to: shopLink('table', 'White & cocktail napkins') },
      { label: 'Motif & Colored Napkins', to: shopLink('table', 'Motif & colored napkins') },
      { label: 'Cutlery & Skewers', to: shopLink('table', 'Cutlery & skewers') },
      { label: 'Tablecloths & Candles', to: shopLink('table', 'Tablecloths & candles') },
    ],
  },
  {
    title: 'Cleaning & Hygiene',
    to: shopLink('cleaning'),
    image: '/categories/kitchen-cleaners.webp',
    tint: 'linear-gradient(135deg, #d4eef2 0%, #eef9fb 100%)',
    links: [
      { label: 'Surface & Kitchen Cleaners', to: shopLink('cleaning', 'Surface & kitchen cleaners') },
      { label: 'Disinfectants & Soaps', to: shopLink('cleaning', 'Disinfectants & soaps') },
      { label: 'Hygiene Paper & Bin Bags', to: shopLink('cleaning', 'Hygiene paper & bin bags') },
      { label: 'Gloves & Masks', to: shopLink('cleaning', 'Gloves & masks') },
    ],
  },
  {
    title: 'Food & Drinks',
    to: shopLink('food'),
    image: '/categories/plum-wines.webp',
    tint: 'linear-gradient(135deg, #f7dbe5 0%, #fdf2f6 100%)',
    links: [
      { label: 'Plum & Rice Wines', to: shopLink('food', 'Plum & rice wines') },
      { label: 'Fortune Cookies', to: shopLink('food', 'Fortune cookies') },
      { label: 'In-Stock Selection', to: '/shop?stock=In+stock' },
      { label: 'All Food & Drinks', to: shopLink('food') },
    ],
  },
  {
    title: 'Equipment & Supplies',
    to: shopLink('equipment'),
    image: '/categories/tray-sealers.webp',
    tint: 'linear-gradient(135deg, #e5e8ef 0%, #f4f6fa 100%)',
    links: [
      { label: 'Tray Sealers & Film', to: shopLink('equipment', 'Tray sealers & film') },
      { label: 'Dispensers', to: shopLink('equipment', 'Dispensers') },
      { label: 'Thermal Rolls & Tape', to: shopLink('equipment', 'Thermal rolls & tape') },
      { label: 'Chafing Fuel', to: shopLink('equipment', 'Chafing fuel') },
    ],
  },
]

export function BrandsAndCategoriesSection() {
  return (
    <section className="brands-cats-section" aria-labelledby="brands-cats-heading">
      <h2 id="brands-cats-heading" className="brands-cats-title">Shop By Brands &amp; Categories</h2>
      <div className="brands-cats-card">
        <div className="brands-bar">
          <span className="brands-label">Brands:</span>
          <div className="brands-list">
            {showcaseBrands.map(b => (
              <Link key={b.name} to={'/shop?brand=' + encodeURIComponent(b.name)} className={'brand-pill ' + b.style}>
                {b.name}
              </Link>
            ))}
          </div>
          <Link className="brands-more" to="/shop">+ See More Brands</Link>
        </div>

        <div className="cat-showcase-grid">
          {categoryShowcaseCards.map(card => (
            <article className="cat-showcase-cell" key={card.title}>
              <div className="cat-cell-banner" style={{ background: card.tint }}>
                <Link className="cat-cell-img-link" to={card.to} aria-label={'Browse ' + card.title}>
                  <img src={card.image} alt={card.title} width={220} height={140} loading="lazy" />
                </Link>
                <Link className="cat-cell-arrow" to={card.to} aria-label={'Open ' + card.title}>
                  <ChevronRight size={17} strokeWidth={2.2} />
                </Link>
              </div>
              <div className="cat-cell-body">
                <h3><Link to={card.to}>{card.title}</Link></h3>
                <ul>
                  {card.links.map(item => (
                    <li key={item.label}>
                      <Link to={item.to}>{item.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function RelatedInfoSection() {
  const [photoPulse, setPhotoPulse] = useState(0)
  const [imgSrc, setImgSrc] = useState('/categories/wholesale-delivery.jpg')

  return (
    <section className="related-info-section" aria-label="Wholesale delivery and service highlights">
      <div className="related-info-card">
        <div className="related-info-grid">
          <div className="related-info-cell">
            <span className="related-info-icon" aria-hidden="true"><Rocket size={28} strokeWidth={1.7} /></span>
            <h3>Free Delivery</h3>
            <p>on eligible orders over €300 net</p>
          </div>
          <div className="related-info-cell">
            <span className="related-info-icon" aria-hidden="true"><RefreshCw size={28} strokeWidth={1.7} /></span>
            <h3>Same-Day Pickup</h3>
            <p>free collection at Berlin warehouse</p>
          </div>
          <div className="related-info-cell">
            <span className="related-info-icon" aria-hidden="true"><Headphones size={28} strokeWidth={1.7} /></span>
            <h3>Wholesale Support</h3>
            <p>B2B advice online 24h a day</p>
          </div>
          <div className="related-info-cell">
            <span className="related-info-icon" aria-hidden="true"><CreditCard size={28} strokeWidth={1.7} /></span>
            <h3>Bulk Carton Pricing</h3>
            <p>811+ gastro essentials excl. 19% VAT</p>
          </div>
        </div>

        <button
          type="button"
          className="related-info-photo-btn"
          aria-label="Preview wholesale delivery service animation"
          onClick={() => setPhotoPulse(c => c + 1)}
        >
          <img
            src={imgSrc}
            alt="SUPER 8 PACK wholesale carton delivery specialist"
            width={680}
            height={420}
            loading="lazy"
            onError={() => { if (imgSrc !== '/products/takeaway-menu.webp') setImgSrc('/products/takeaway-menu.webp') }}
          />
          <span key={photoPulse} className={'photo-click-frame' + (photoPulse > 0 ? ' is-animating' : '')} aria-hidden="true">
            <span className="photo-click-inner" />
            <span className="photo-click-sheen" />
          </span>
        </button>
      </div>
    </section>
  )
}

const footerColumns = [
  {
    heading: 'Find In Fast',
    links: [
      { label: 'Foam & Bagasse Boxes', to: shopLink('takeaway', 'Foam boxes') },
      { label: 'Noodle & Sushi Boxes', to: shopLink('takeaway', 'Paper & noodle boxes') },
      { label: 'Salad & Soup Bowls', to: shopLink('takeaway', 'Salad bowls') },
      { label: 'Paper & Coffee Cups', to: shopLink('table', 'Paper & coffee cups') },
      { label: 'Napkins & Cutlery', to: shopLink('table', 'Motif & colored napkins') },
      { label: 'Cleaning & Hygiene', to: shopLink('cleaning', 'Surface & kitchen cleaners') },
    ],
  },
  {
    heading: 'Information',
    links: [
      { label: 'All Products', to: '/shop' },
      { label: 'Takeaway Packaging', to: shopLink('takeaway') },
      { label: 'Table & Drinks', to: shopLink('table') },
      { label: 'Equipment & Sealers', to: shopLink('equipment') },
      { label: 'Wholesale Delivery', to: '/shop?stock=In+stock' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },
  {
    heading: 'Extras',
    links: [
      { label: 'My Account', to: '/account' },
      { label: 'Favorites', to: '/account?tab=Favorites' },
      { label: 'Shopping Cart', to: '/cart' },
      { label: 'Track Orders', to: '/account?tab=Orders' },
      { label: 'Checkout', to: '/checkout' },
      { label: 'Addresses', to: '/account?tab=Addresses' },
      { label: 'Staff Admin', to: '/admin' },
    ],
  },
]

export function Footer() {
  const { announce } = useStore()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [clickedLink, setClickedLink] = useState('')
  const clickAnimTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(clickAnimTimer.current), [])

  function handleSubscribe(event: FormEvent) {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      announce('Please enter a valid email address to subscribe.')
      return
    }
    setSubscribed(true)
    setEmail('')
    announce('Subscribed to SUPER 8 PACK wholesale updates!')
  }

  function triggerLinkAnim(key: string) {
    setClickedLink(key)
    clearTimeout(clickAnimTimer.current)
    clickAnimTimer.current = setTimeout(() => setClickedLink(''), 420)
  }

  return (
    <footer className="site-footer">
      <div className="wrap newsletter-wrap">
        <div className="newsletter-banner">
          <div className="newsletter-copy">
            <h2>Sign Up For Newsletter</h2>
            <p>Get recommendations, wholesale stock updates, promotions and more.</p>
          </div>
          <form className="newsletter-form" onSubmit={handleSubscribe} noValidate>
            <input
              type="email"
              aria-label="Newsletter email address"
              placeholder="Your email address..."
              value={email}
              onChange={e => { setEmail(e.target.value); if (subscribed) setSubscribed(false) }}
            />
            <button type="submit" className="newsletter-btn">
              {subscribed ? 'SUBSCRIBED' : 'SUBSCRIBE'}
            </button>
          </form>
        </div>
      </div>

      <div className="footer-main-band">
        <div className="wrap footer-main-grid">
          <div className="footer-contact-col">
            <div className="footer-hotline">
              <span className="footer-hotline-icon" aria-hidden="true">
                <Headphones size={34} strokeWidth={1.7} />
              </span>
              <div>
                <span className="footer-hotline-label">Got questions? Call us 24/7!</span>
                <strong className="footer-hotline-nums">(800) 345-8588, (800) 333-8888</strong>
              </div>
            </div>
            <p className="footer-addr">Musterstraße 8, 10115 Berlin · Wholesale B2B</p>
            <p className="footer-email">orders@super8pack.de</p>
            <div className="footer-socials" aria-label="Social channels">
              <a href="#main" aria-label="X / Twitter" className="footer-social-btn" onClick={e => { e.preventDefault(); announce('SUPER 8 PACK Wholesale Updates') }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.8-6.4L6.3 22H3.2l7.2-8.3L1 2h6.3l4.4 5.8L18.9 2zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20z" /></svg>
              </a>
              <a href="#main" aria-label="Instagram" className="footer-social-btn" onClick={e => { e.preventDefault(); announce('SUPER 8 PACK Catalog Highlights') }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
              </a>
              <a href="#main" aria-label="Facebook" className="footer-social-btn" onClick={e => { e.preventDefault(); announce('SUPER 8 PACK Business Community') }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" /></svg>
              </a>
              <a href="#main" aria-label="Pinterest" className="footer-social-btn" onClick={e => { e.preventDefault(); announce('SUPER 8 PACK Packaging Ideas') }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.64 19.31c-.05-.8-.1-2.02.02-2.89.11-.79.72-4.88.72-4.88s-.18-.37-.18-.92c0-.86.5-1.5 1.12-1.5.53 0 .78.4.78.87 0 .53-.34 1.32-.51 2.06-.15.61.3 1.11.91 1.11 1.1 0 1.94-1.16 1.94-2.83 0-1.48-1.06-2.51-2.58-2.51-1.76 0-2.79 1.32-2.79 2.68 0 .53.2 1.1.46 1.41.05.06.06.11.04.17-.05.19-.15.61-.17.7-.03.11-.09.14-.21.08-.79-.37-1.28-1.52-1.28-2.45 0-1.99 1.45-3.82 4.18-3.82 2.19 0 3.9 1.56 3.9 3.65 0 2.18-1.37 3.93-3.28 3.93-.64 0-1.24-.33-1.45-.73l-.39 1.5c-.14.55-.53 1.24-.79 1.66A10 10 0 1 0 12 2z" /></svg>
              </a>
              <a href="#main" aria-label="LinkedIn" className="footer-social-btn" onClick={e => { e.preventDefault(); announce('SUPER 8 PACK B2B Network') }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" /></svg>
              </a>
            </div>
          </div>

          <div className="footer-cols-grid">
            {footerColumns.map(col => (
              <div className="footer-link-col" key={col.heading}>
                <h3>{col.heading}</h3>
                <ul>
                  {col.links.map(link => {
                    const key = `${col.heading}:${link.label}`
                    return (
                      <li key={key}>
                        <Link
                          to={link.to}
                          className={'footer-nav-link' + (clickedLink === key ? ' is-clicked' : '')}
                          onClick={() => triggerLinkAnim(key)}
                        >
                          <span className="footer-link-dot" aria-hidden="true" />
                          <span>{link.label}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="footer-bottom-band">
        <div className="wrap footer-bottom-inner">
          <span className="footer-copy">SUPER 8 PACK © 2026. All Rights Reserved. Wholesale B2B Packaging.</span>
          <div className="footer-payment-cards" aria-label="Accepted payment methods">
            <span className="pay-badge is-invoice">INVOICE</span>
            <span className="pay-badge is-visa">VISA</span>
            <span className="pay-badge is-mc"><i className="mc-r" /><i className="mc-y" />Mastercard</span>
            <span className="pay-badge is-paypal"><b>Pay</b><span>Pal</span></span>
            <span className="pay-badge is-maestro"><i className="mc-b" /><i className="mc-r" />Maestro</span>
            <span className="pay-badge is-sepa">SEPA</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
