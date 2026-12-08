import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart2,
  Bell,
  Calendar,
  Check,
  Edit3,
  ExternalLink,
  FolderTree,
  Info,
  Layers,
  MapPin,
  Package,
  Search,
  ShoppingBag,
  Truck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import {
  formatFullDate,
  formatLongDate,
  formatShortDateTime,
  getDepartmentLabel,
  getEffectiveCustomers,
  getEffectiveDeliveryRules,
  getEffectiveNotifications,
  getEffectiveOrders,
  isAddressInServiceArea,
} from '../adminData'
import { money, productImageSrc, subtotal, type Address } from '../model'
import { useLiveCatalog, useStore } from '../store'
import { statusLabel, statusTone } from './AdminOperations'

export function BusinessCustomers() {
  const { state } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()

  const q = searchParams.get('q') ?? ''
  const accountFilter = searchParams.get('account') ?? ''
  const locationFilter = searchParams.get('location') ?? ''

  const customers = useMemo(() => getEffectiveCustomers(state), [state.adminCustomers, state.company, state.orders])
  const orders = useMemo(() => getEffectiveOrders(state), [state.orders, state.adminOrders, state.company])

  const customerStats = useMemo(() => {
    return customers.map(c => {
      const custOrders = orders.filter(
        o =>
          o.customerId === c.id ||
          (o.companyName ?? '').toLowerCase() === c.company.toLowerCase() ||
          (o.customerEmail ?? '').toLowerCase() === c.email.toLowerCase(),
      )
      const weeklyValue = custOrders.reduce((sum, o) => sum + subtotal(o.lines), 0)
      return {
        customer: c,
        orderCount: custOrders.length,
        weeklyValue,
      }
    })
  }, [customers, orders])

  const towns = useMemo(() => Array.from(new Set(customers.map(c => c.town))), [customers])

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase()
    return customerStats.filter(({ customer, orderCount }) => {
      if (accountFilter === 'ordering' && orderCount === 0) return false
      if (accountFilter === 'new' && !customer.newThisWeek) return false
      if (locationFilter && customer.town !== locationFilter) return false
      if (ql) {
        const hay = `${customer.company} ${customer.contact} ${customer.email} ${customer.town}`.toLowerCase()
        if (!hay.includes(ql)) return false
      }
      return true
    })
  }, [customerStats, q, accountFilter, locationFilter])

  const newCount = customers.filter(c => c.newThisWeek).length
  const orderingCount = customerStats.filter(s => s.orderCount > 0).length

  function updateParam(key: string, val: string) {
    const next = new URLSearchParams(searchParams)
    if (val) next.set(key, val)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">RELATIONSHIPS / ACCOUNTS</div>
          <h1>Business customers</h1>
          <p className="adm-page-sub">Find a registered company and review its contact details and order history.</p>
        </div>
        <Link to="/admin/reports?tab=customers" className="adm-btn adm-btn-outline">
          <BarChart2 size={15} /> Customer activity
        </Link>
      </div>

      <section className="adm-kpi-grid adm-kpi-3">
        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Registered accounts</span>
            <span className="adm-kpi-icon"><Users size={16} /></span>
          </div>
          <div className="adm-kpi-value">{customers.length}</div>
          <div className="adm-kpi-foot">At the end of the week</div>
        </article>

        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>New registrations</span>
            <span className="adm-kpi-icon"><UserPlus size={16} /></span>
          </div>
          <div className="adm-kpi-value">{newCount}</div>
          <div className="adm-kpi-foot">During the selected week</div>
        </article>

        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Ordering companies</span>
            <span className="adm-kpi-icon"><ShoppingBag size={16} /></span>
          </div>
          <div className="adm-kpi-value">{orderingCount}</div>
          <div className="adm-kpi-foot">Placed an order this week</div>
        </article>
      </section>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Company directory</h2>
        </div>

        <div className="adm-filter-bar">
          <div className="adm-input-icon">
            <Search size={15} />
            <input
              type="search"
              placeholder="Search company, contact or email"
              value={q}
              onChange={e => updateParam('q', e.target.value)}
            />
          </div>

          <select aria-label="Filter account status" value={accountFilter} onChange={e => updateParam('account', e.target.value)}>
            <option value="">All accounts</option>
            <option value="ordering">Ordering this week</option>
            <option value="new">New registrations</option>
          </select>

          <select aria-label="Filter location" value={locationFilter} onChange={e => updateParam('location', e.target.value)}>
            <option value="">All locations</option>
            {towns.map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Primary contact</th>
                <th>Town</th>
                <th>Joined</th>
                <th>Orders this week</th>
                <th className="is-right">Weekly order value</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="adm-empty-cell">
                    No business customers match your search.
                  </td>
                </tr>
              ) : (
                filtered.map(({ customer, orderCount, weeklyValue }) => (
                  <tr key={customer.id}>
                    <td>
                      <Link to={`/admin/customers/${encodeURIComponent(customer.id)}`} className="adm-link-id">
                        {customer.company}
                      </Link>
                    </td>
                    <td>{customer.contact}</td>
                    <td>{customer.town}</td>
                    <td>{formatFullDate(customer.joined)}</td>
                    <td>{orderCount}</td>
                    <td className="is-right adm-cell-strong">{money(weeklyValue)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="adm-cell-muted" style={{ marginTop: '14px' }}>
          Guests can browse the catalog. A registered business account is required to place an order.
        </p>
      </section>
    </div>
  )
}

export function CustomerDetail() {
  const { id } = useParams()
  const { state, update, announce } = useStore()
  const navigate = useNavigate()

  const customers = useMemo(() => getEffectiveCustomers(state), [state.adminCustomers, state.company, state.orders])
  const orders = useMemo(() => getEffectiveOrders(state), [state.orders, state.adminOrders, state.company])

  const customer = customers.find(c => c.id === id)
  const [companyName, setCompanyName] = useState(customer?.company ?? '')
  const [contact, setContact] = useState(customer?.contact ?? '')
  const [phone, setPhone] = useState(customer?.phone ?? '')
  const [email, setEmail] = useState(customer?.email ?? '')

  if (!customer) {
    return (
      <div className="adm-page">
        <div className="adm-card">
          <h2>Business account not found</h2>
          <Link to="/admin/customers" className="adm-btn adm-btn-outline" style={{ marginTop: '12px' }}>
            <ArrowLeft size={15} /> All customers
          </Link>
        </div>
      </div>
    )
  }

  const companyOrders = orders.filter(
    o =>
      o.customerId === customer.id ||
      (o.companyName ?? '').toLowerCase() === customer.company.toLowerCase() ||
      (o.customerEmail ?? '').toLowerCase() === customer.email.toLowerCase(),
  )

  function saveDetails(e: FormEvent) {
    e.preventDefault()
    if (!companyName.trim() || !contact.trim() || !email.trim()) return
    const nextCustomers = customers.map(c =>
      c.id === customer!.id
        ? {
            ...c,
            company: companyName.trim(),
            contact: contact.trim(),
            phone: phone.trim(),
            email: email.trim(),
          }
        : c,
    )
    const isSignedInCompany =
      state.company &&
      (state.company.company.toLowerCase() === customer!.company.toLowerCase() ||
        state.company.email.toLowerCase() === customer!.email.toLowerCase())

    update(prev => ({
      ...prev,
      adminCustomers: nextCustomers,
      company: isSignedInCompany
        ? {
            ...prev.company!,
            company: companyName.trim(),
            contact: contact.trim(),
            phone: phone.trim(),
            email: email.trim(),
          }
        : prev.company,
    }))
    announce(`Saved details for ${companyName.trim()}.`)
  }

  function signInAsCustomerOnStorefront() {
    update(prev => ({
      ...prev,
      company: {
        company: customer!.company,
        contact: customer!.contact,
        phone: customer!.phone,
        email: customer!.email,
        address: `${customer!.deliveryAddress.street}, ${customer!.deliveryAddress.postcode} ${customer!.deliveryAddress.city}`,
      },
      addresses: [customer!.deliveryAddress, customer!.billingAddress],
    }))
    announce(`Switched customer storefront session to ${customer!.company}.`)
    navigate('/account')
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">RELATIONSHIPS / ACCOUNTS / {customer.company.toUpperCase()}</div>
          <h1>{customer.company}</h1>
          <p className="adm-page-sub">Business account · Registered {formatLongDate(customer.joined)}</p>
        </div>
        <div className="adm-head-actions">
          <button type="button" className="adm-btn adm-btn-soft" onClick={signInAsCustomerOnStorefront}>
            Open as customer <ExternalLink size={14} />
          </button>
          <Link to="/admin/customers" className="adm-btn adm-btn-outline">
            <ArrowLeft size={15} /> All customers
          </Link>
        </div>
      </div>

      <div className="adm-detail-grid">
        <form className="adm-card" onSubmit={saveDetails}>
          <h2>Company details</h2>
          <div className="adm-form-grid">
            <label className="adm-field adm-span-2">
              <span>Company name</span>
              <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} required />
            </label>

            <label className="adm-field">
              <span>Contact person</span>
              <input type="text" value={contact} onChange={e => setContact(e.target.value)} required />
            </label>

            <label className="adm-field">
              <span>Phone number</span>
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} />
            </label>

            <label className="adm-field adm-span-2">
              <span>Email address</span>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </label>
          </div>

          <div className="adm-form-footer" style={{ justifyContent: 'flex-start' }}>
            <button type="submit" className="adm-btn adm-btn-primary">
              <Check size={15} /> Save company details
            </button>
          </div>
        </form>

        <aside className="adm-detail-side">
          <section className="adm-card">
            <h2>Saved addresses</h2>

            <div className="adm-meta-label">COMPANY / BILLING ADDRESS</div>
            <div className="adm-addr-block">
              <strong>{customer.billingAddress.street}</strong>
              <span>
                {customer.billingAddress.postcode} {customer.billingAddress.city}, {customer.billingAddress.country ?? 'Germany'}
              </span>
            </div>

            <div className="adm-divider" />

            <div className="adm-meta-label">DELIVERY ADDRESS</div>
            <div className="adm-addr-block">
              <strong>{customer.deliveryAddress.street}</strong>
              <span>
                {customer.deliveryAddress.postcode} {customer.deliveryAddress.city}, {customer.deliveryAddress.country ?? 'Germany'}
              </span>
            </div>

            <div style={{ marginTop: '16px' }}>
              <Link to={`/admin/customers/${encodeURIComponent(customer.id)}/address`} className="adm-btn adm-btn-outline">
                <Edit3 size={14} /> Edit addresses
              </Link>
            </div>
          </section>
        </aside>
      </div>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Order history</h2>
            <p>Orders placed by this company during the selected week.</p>
          </div>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Placed</th>
                <th>Method</th>
                <th>Customer-visible status</th>
                <th>Payment</th>
                <th className="is-right">Order value</th>
              </tr>
            </thead>
            <tbody>
              {companyOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="adm-empty-cell">
                    No orders placed by this company yet.
                  </td>
                </tr>
              ) : (
                companyOrders.map(order => {
                  const label = statusLabel(order)
                  return (
                    <tr key={order.id}>
                      <td>
                        <Link to={`/admin/orders/${encodeURIComponent(order.id)}`} className="adm-link-id">
                          {order.id}
                        </Link>
                      </td>
                      <td>{formatFullDate(order.date)}</td>
                      <td>{order.fulfillment}</td>
                      <td>
                        <span className={`adm-pill ${statusTone(label)}`}>{label}</span>
                      </td>
                      <td>{order.payment}</td>
                      <td className="is-right adm-cell-strong">{money(subtotal(order.lines))}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <p className="adm-cell-muted" style={{ marginTop: '14px' }}>
          Customers manage favourites and reorder from their own account. Reorders use current availability.
        </p>
      </section>
    </div>
  )
}

export function EditSavedAddress() {
  const { id } = useParams()
  const { state, update, announce } = useStore()
  const navigate = useNavigate()

  const customers = useMemo(() => getEffectiveCustomers(state), [state.adminCustomers, state.company, state.orders])
  const rules = getEffectiveDeliveryRules(state)
  const customer = customers.find(c => c.id === id)

  const [companyLabel, setCompanyLabel] = useState(customer?.company ?? '')
  const [street, setStreet] = useState(customer?.deliveryAddress.street ?? '')
  const [postcode, setPostcode] = useState(customer?.deliveryAddress.postcode ?? '')
  const [city, setCity] = useState(customer?.deliveryAddress.city ?? '')
  const [country, setCountry] = useState(customer?.deliveryAddress.country ?? 'Germany')
  const [useFor, setUseFor] = useState<'Delivery' | 'Billing' | 'Delivery & Billing'>(
    customer?.deliveryAddress.useFor ?? 'Delivery',
  )

  if (!customer) {
    return (
      <div className="adm-page">
        <div className="adm-card">
          <h2>Customer not found</h2>
          <Link to="/admin/customers" className="adm-btn adm-btn-outline">
            <ArrowLeft size={15} /> Back
          </Link>
        </div>
      </div>
    )
  }

  const areaEligible = isAddressInServiceArea(postcode, city)

  function saveAddress(e: FormEvent) {
    e.preventDefault()
    if (!street.trim() || !postcode.trim() || !city.trim()) return

    const updatedAddr: Address = {
      ...customer!.deliveryAddress,
      label: companyLabel.trim() || customer!.company,
      company: companyLabel.trim() || customer!.company,
      street: street.trim(),
      postcode: postcode.trim(),
      city: city.trim(),
      country,
      region: areaEligible ? 'Main-Kinzig-Kreis' : 'Outside service area',
      eligible: areaEligible,
      useFor,
    }

    const nextCustomers = customers.map(c =>
      c.id === customer!.id
        ? {
            ...c,
            town: city.trim(),
            deliveryAddress: useFor === 'Billing' ? c.deliveryAddress : updatedAddr,
            billingAddress: useFor === 'Delivery' ? c.billingAddress : { ...updatedAddr, id: c.billingAddress.id },
          }
        : c,
    )

    const isSignedInCompany =
      state.company && state.company.company.toLowerCase() === customer!.company.toLowerCase()

    update(prev => ({
      ...prev,
      adminCustomers: nextCustomers,
      addresses: isSignedInCompany
        ? prev.addresses.map(a => (a.id === updatedAddr.id ? updatedAddr : a))
        : prev.addresses,
    }))
    announce(`Updated saved address for ${customer!.company}.`)
    navigate(`/admin/customers/${encodeURIComponent(customer!.id)}`)
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">RELATIONSHIPS / ACCOUNTS / {customer.company.toUpperCase()}</div>
          <h1>Edit a saved address</h1>
          <p className="adm-page-sub">Maintain the delivery address that this business can select at checkout.</p>
        </div>
        <Link to={`/admin/customers/${encodeURIComponent(customer.id)}`} className="adm-btn adm-btn-outline">
          <ArrowLeft size={15} /> Business account
        </Link>
      </div>

      <div className="adm-detail-grid">
        <form className="adm-card" onSubmit={saveAddress}>
          <h2>Address details</h2>
          <div className="adm-form-grid">
            <label className="adm-field adm-span-2">
              <span>Company</span>
              <input type="text" value={companyLabel} onChange={e => setCompanyLabel(e.target.value)} required />
            </label>

            <label className="adm-field adm-span-2">
              <span>Street and house number</span>
              <input type="text" value={street} onChange={e => setStreet(e.target.value)} required />
            </label>

            <label className="adm-field">
              <span>Postcode</span>
              <input type="text" value={postcode} onChange={e => setPostcode(e.target.value)} required />
            </label>

            <label className="adm-field">
              <span>Town / city</span>
              <input type="text" value={city} onChange={e => setCity(e.target.value)} required />
            </label>

            <label className="adm-field">
              <span>Country</span>
              <select value={country} onChange={e => setCountry(e.target.value)}>
                <option value="Germany">Germany</option>
                <option value="Austria">Austria</option>
                <option value="Switzerland">Switzerland</option>
                <option value="Netherlands">Netherlands</option>
                <option value="France">France</option>
              </select>
            </label>

            <label className="adm-field">
              <span>Use for</span>
              <select value={useFor} onChange={e => setUseFor(e.target.value as 'Delivery' | 'Billing' | 'Delivery & Billing')}>
                <option value="Delivery">Delivery</option>
                <option value="Billing">Billing</option>
                <option value="Delivery & Billing">Delivery &amp; Billing</option>
              </select>
            </label>
          </div>

          <div className="adm-form-footer" style={{ marginTop: '24px' }}>
            <Link to={`/admin/customers/${encodeURIComponent(customer.id)}`} className="adm-btn adm-btn-outline">
              Cancel
            </Link>
            <button type="submit" className="adm-btn adm-btn-primary">
              <Check size={15} /> Save address
            </button>
          </div>
        </form>

        <aside className="adm-detail-side">
          <section className="adm-card">
            <h2>Delivery area</h2>
            <div className="adm-area-badge">
              <MapPin size={18} />
            </div>
            <h3 style={{ marginTop: '14px' }}>
              {areaEligible ? `Inside ${rules.serviceRegion}` : `Outside ${rules.serviceRegion}`}
            </h3>
            <p className="adm-page-sub" style={{ marginTop: '6px' }}>
              {areaEligible
                ? 'This sample address passes the service-area check. Delivery also requires a qualifying order value.'
                : 'This postcode/town is outside the 200 km delivery radius. Pickup remains available at no minimum.'}
            </p>

            <dl className="adm-kv-list" style={{ marginTop: '16px' }}>
              <div>
                <dt>Minimum for delivery</dt>
                <dd>{money(rules.minimumCents)}</dd>
              </div>
              <div>
                <dt>Fee when eligible</dt>
                <dd>{money(rules.feeWhenEligibleCents)}</dd>
              </div>
            </dl>

            <div style={{ marginTop: '16px' }}>
              <Link to="/admin/delivery-rules" className="adm-btn adm-btn-soft">
                <MapPin size={14} /> View delivery rules
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

export function NotificationsPage() {
  const { state } = useStore()
  const notifications = useMemo(() => getEffectiveNotifications(state), [state.adminNotifications])
  const [selectedId, setSelectedId] = useState(notifications[0]?.id ?? '')

  const selected = notifications.find(n => n.id === selectedId) ?? notifications[0]

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">RELATIONSHIPS / NOTIFICATIONS</div>
          <h1>Customer notifications</h1>
          <p className="adm-page-sub">Review the four transactional updates that keep buyers informed about their orders.</p>
        </div>
      </div>

      <div className="adm-split-58">
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>Notification log</h2>
              <p>Recent examples from the order lifecycle.</p>
            </div>
          </div>

          <div className="adm-table-wrap">
            <table className="adm-table adm-table-clickable">
              <thead>
                <tr>
                  <th>Order / company</th>
                  <th>Event</th>
                  <th>Delivery</th>
                  <th className="is-right">Sent at</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map(n => (
                  <tr
                    key={n.id}
                    className={selected?.id === n.id ? 'is-selected-row' : ''}
                    onClick={() => setSelectedId(n.id)}
                  >
                    <td>
                      <div className="adm-cell-strong">{n.orderId}</div>
                      <div className="adm-cell-muted">{n.company}</div>
                    </td>
                    <td>{n.event}</td>
                    <td>
                      <span className="adm-pill is-green">{n.deliveryStatus}</span>
                    </td>
                    <td className="is-right adm-cell-muted">{formatShortDateTime(n.sentAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="adm-cell-muted" style={{ marginTop: '14px' }}>
            Order confirmation is distinct from packing or dispatch.
          </p>
        </section>

        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>Message preview</h2>
              <p>Selected event · {selected?.orderId ?? '—'}</p>
            </div>
          </div>

          {selected && (
            <>
              <div className="adm-notif-preview-box">
                <div className="adm-notif-brand">
                  <Bell size={14} />
                  <span>SUPER 8 PACK</span>
                </div>
                <h3>{selected.title}</h3>
                <p>{selected.body}</p>
              </div>

              <dl className="adm-kv-list" style={{ marginTop: '18px' }}>
                <div>
                  <dt>Company</dt>
                  <dd>{selected.company}</dd>
                </div>
                <div>
                  <dt>Order method</dt>
                  <dd>{selected.method}</dd>
                </div>
                <div>
                  <dt>Trigger</dt>
                  <dd>{selected.trigger}</dd>
                </div>
              </dl>
            </>
          )}
        </section>
      </div>

      <div className="adm-info-bar">
        <Info size={16} />
        <div>
          <strong>Notification scope</strong>
          <p>The proposal includes order confirmations, pickup readiness, dispatch and delivery. Offers and new-product campaigns are optional future work.</p>
        </div>
      </div>
    </div>
  )
}

type ReportTab = 'sales' | 'products' | 'customers' | 'fulfilment'
type Timeframe = 'Day' | 'Week' | 'Month' | 'Year'

export function ReportsPage() {
  const { state } = useStore()
  const { liveProductMap } = useLiveCatalog()
  const [searchParams, setSearchParams] = useSearchParams()

  const tab = (searchParams.get('tab') as ReportTab) || 'sales'
  const [timeframe, setTimeframe] = useState<Timeframe>('Week')

  const orders = useMemo(() => getEffectiveOrders(state), [state.orders, state.adminOrders, state.company])
  const customers = useMemo(() => getEffectiveCustomers(state), [state.adminCustomers, state.company, state.orders])

  const mult = timeframe === 'Day' ? 0.2 : timeframe === 'Week' ? 1 : timeframe === 'Month' ? 4 : 48

  const totalRevenue = useMemo(
    () => Math.round(orders.reduce((sum, o) => sum + subtotal(o.lines), 0) * mult),
    [orders, mult],
  )
  const orderCount = Math.max(1, Math.round(orders.length * mult))
  const avgOrderValue = Math.round(totalRevenue / orderCount)

  const orderingBusinessNames = useMemo(() => {
    return new Set(orders.map(o => (o.companyName ?? 'Guest').toLowerCase()))
  }, [orders])

  // Daily breakdown for 30 Nov – 6 Dec 2026 (computed from live orders; any orders outside the 7-day window roll into Sun 06 Dec so live checkout shows up)
  const dailySeries = useMemo(() => {
    const days = [
      { key: '2026-11-30', label: 'Mon', sub: '30 Nov', full: 'Mon, 30 Nov' },
      { key: '2026-12-01', label: 'Tue', sub: '01 Dec', full: 'Tue, 01 Dec' },
      { key: '2026-12-02', label: 'Wed', sub: '02 Dec', full: 'Wed, 02 Dec' },
      { key: '2026-12-03', label: 'Thu', sub: '03 Dec', full: 'Thu, 03 Dec' },
      { key: '2026-12-04', label: 'Fri', sub: '04 Dec', full: 'Fri, 04 Dec' },
      { key: '2026-12-05', label: 'Sat', sub: '05 Dec', full: 'Sat, 05 Dec' },
      { key: '2026-12-06', label: 'Sun', sub: '06 Dec', full: 'Sun, 06 Dec' },
    ]
    const map = new Map<string, { cents: number; count: number }>(days.map(d => [d.key, { cents: 0, count: 0 }]))
    for (const o of orders) {
      const isoDay = o.date.slice(0, 10)
      const target = map.has(isoDay) ? isoDay : '2026-12-06'
      const cur = map.get(target)!
      cur.cents += subtotal(o.lines)
      cur.count += 1
    }
    return days.map(d => {
      const val = map.get(d.key)!
      return {
        ...d,
        cents: Math.round(val.cents * mult),
        count: Math.max(0, Math.round(val.count * mult)),
      }
    })
  }, [orders, mult])

  const maxDayCents = Math.max(80000, ...dailySeries.map(d => d.cents))

  // Product & category breakdown
  const productStats = useMemo(() => {
    const byProd = new Map<string, { id: string; name: string; sku: string; photo: string; cartons: number; revenue: number }>()
    const byDept = new Map<string, number>()
    let totalCartons = 0

    for (const o of orders) {
      const orderDepts = new Set<string>()
      for (const l of o.lines) {
        const live = liveProductMap.get(l.id)
        const qty = Math.round(l.quantity * mult)
        const rev = Math.round(l.price * l.quantity * mult)
        totalCartons += qty
        const prev = byProd.get(l.id)
        if (prev) {
          prev.cartons += qty
          prev.revenue += rev
        } else {
          byProd.set(l.id, {
            id: l.id,
            name: live?.name ?? l.name,
            sku: live?.number ?? l.number,
            photo: live?.photo ?? l.photo ?? '',
            cartons: qty,
            revenue: rev,
          })
        }
        const deptName = getDepartmentLabel(live?.department ?? 'takeaway')
        orderDepts.add(deptName)
      }
      for (const dept of orderDepts) {
        byDept.set(dept, (byDept.get(dept) ?? 0) + Math.round(1 * mult))
      }
    }

    const topProducts = Array.from(byProd.values()).sort((a, b) => b.cartons - a.cartons)
    const topDepts = Array.from(byDept.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    return { totalCartons, topProducts, topDepts }
  }, [orders, liveProductMap, mult])

  // Customer activity breakdown
  const customerActivity = useMemo(() => {
    return customers
      .map(c => {
        const custOrders = orders.filter(
          o =>
            o.customerId === c.id ||
            (o.companyName ?? '').toLowerCase() === c.company.toLowerCase() ||
            (o.customerEmail ?? '').toLowerCase() === c.email.toLowerCase(),
        )
        const rev = Math.round(custOrders.reduce((s, o) => s + subtotal(o.lines), 0) * mult)
        const cnt = Math.round(custOrders.length * mult)
        const activity = cnt === 0 ? 'No orders yet' : c.returning ? 'Returning' : 'First-time buyer'
        return {
          customer: c,
          orders: cnt,
          revenue: rev,
          avgOrder: cnt > 0 ? Math.round(rev / cnt) : 0,
          activity,
        }
      })
      .sort((a, b) => b.revenue - a.revenue)
  }, [customers, orders, mult])

  // Fulfilment & payment breakdown
  const fulfilmentStats = useMemo(() => {
    const pickup = orders.filter(o => o.fulfillment === 'Pickup')
    const deliv = orders.filter(o => o.fulfillment === 'Delivery')
    const pickupVal = Math.round(pickup.reduce((s, o) => s + subtotal(o.lines), 0) * mult)
    const delivVal = Math.round(deliv.reduce((s, o) => s + subtotal(o.lines), 0) * mult)
    const pickupCnt = Math.round(pickup.length * mult)
    const delivCnt = Math.round(deliv.length * mult)
    const totalCnt = Math.max(1, pickupCnt + delivCnt)
    const pickupShare = Math.round((pickupCnt / totalCnt) * 100)
    const delivShare = 100 - pickupShare

    const methods: ('Invoice' | 'Credit card' | 'PayPal' | 'Giro')[] = ['Invoice', 'Credit card', 'PayPal', 'Giro']
    const paymentRows = methods.map(m => {
      const matched = orders.filter(o => o.payment === m)
      const cnt = Math.round(matched.length * mult)
      const val = Math.round(matched.reduce((s, o) => s + subtotal(o.lines), 0) * mult)
      return {
        method: m,
        orders: cnt,
        share: ((cnt / totalCnt) * 100).toFixed(1) + '%',
        value: val,
      }
    }).sort((a, b) => b.orders - a.orders)

    return { pickupCnt, delivCnt, pickupVal, delivVal, pickupShare, delivShare, totalCnt, paymentRows }
  }, [orders, mult])

  const tabHeading =
    tab === 'products'
      ? 'Products & categories'
      : tab === 'customers'
        ? 'Customer activity'
        : tab === 'fulfilment'
          ? 'Fulfilment & payments'
          : 'Sales performance'

  const tabSubtitle =
    tab === 'products'
      ? 'Compare best-selling items by cartons and most-ordered departments by distinct orders.'
      : tab === 'customers'
        ? 'See account registrations, returning buyers, order frequency and spend by company.'
        : tab === 'fulfilment'
          ? 'Compare pickup and delivery volumes alongside the four proposed payment methods.'
          : 'Revenue and order volume for the selected period.'

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">ANALYSIS / REPORTS</div>
          <h1>{tabHeading}</h1>
          <p className="adm-page-sub">{tabSubtitle}</p>
        </div>
        <div className="adm-date-pill">
          <Calendar size={15} />
          <span>30 Nov – 6 Dec 2026</span>
        </div>
      </div>

      <div className="adm-reports-toolbar">
        <div className="adm-subtabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sales'}
            className={'adm-subtab' + (tab === 'sales' ? ' is-active' : '')}
            onClick={() => setSearchParams({})}
          >
            Sales performance
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'products'}
            className={'adm-subtab' + (tab === 'products' ? ' is-active' : '')}
            onClick={() => setSearchParams({ tab: 'products' })}
          >
            Products &amp; categories
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'customers'}
            className={'adm-subtab' + (tab === 'customers' ? ' is-active' : '')}
            onClick={() => setSearchParams({ tab: 'customers' })}
          >
            Customers
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'fulfilment'}
            className={'adm-subtab' + (tab === 'fulfilment' ? ' is-active' : '')}
            onClick={() => setSearchParams({ tab: 'fulfilment' })}
          >
            Fulfilment &amp; payments
          </button>
        </div>

        <div className="adm-seg-pills" role="group" aria-label="Timeframe">
          {(['Day', 'Week', 'Month', 'Year'] as Timeframe[]).map(tf => (
            <button
              key={tf}
              type="button"
              className={'adm-seg-btn' + (timeframe === tf ? ' is-active' : '')}
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {tab === 'sales' && (
        <div className="adm-page-stack">
          <section className="adm-kpi-grid adm-kpi-4">
            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Revenue</span>
                <span className="adm-kpi-icon"><Wallet size={16} /></span>
              </div>
              <div className="adm-kpi-value">{money(totalRevenue).replace(/\.00$/, '')}</div>
              <div className="adm-kpi-foot">Placed order totals</div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Orders</span>
                <span className="adm-kpi-icon"><Package size={16} /></span>
              </div>
              <div className="adm-kpi-value">{orderCount}</div>
              <div className="adm-kpi-foot">All fulfilment methods</div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Average order value</span>
                <span className="adm-kpi-icon"><BarChart2 size={16} /></span>
              </div>
              <div className="adm-kpi-value">{money(avgOrderValue)}</div>
              <div className="adm-kpi-foot">Revenue divided by orders</div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Ordering businesses</span>
                <span className="adm-kpi-icon"><Users size={16} /></span>
              </div>
              <div className="adm-kpi-value">{orderingBusinessNames.size}</div>
              <div className="adm-kpi-foot">Distinct buyers</div>
            </article>
          </section>

          <div className="adm-split-66">
            <section className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>Revenue over time</h2>
                  <p>Daily totals · EUR</p>
                </div>
              </div>

              <div className="adm-bar-chart" role="img" aria-label="Daily revenue bar chart">
                <div className="adm-y-axis">
                  <span>{money(maxDayCents).replace(/\.00$/, '')}</span>
                  <span>{money(Math.round(maxDayCents * 0.75)).replace(/\.00$/, '')}</span>
                  <span>{money(Math.round(maxDayCents * 0.5)).replace(/\.00$/, '')}</span>
                  <span>{money(Math.round(maxDayCents * 0.25)).replace(/\.00$/, '')}</span>
                  <span>€0</span>
                </div>
                <div className="adm-bars-plot">
                  <div className="adm-gridlines">
                    <span /><span /><span /><span /><span />
                  </div>
                  <div className="adm-bars-row">
                    {dailySeries.map(day => {
                      const pct = Math.max(4, Math.round((day.cents / maxDayCents) * 100))
                      const isPeak = day.cents === Math.max(...dailySeries.map(d => d.cents))
                      return (
                        <div className="adm-bar-col" key={day.key}>
                          <span className="adm-bar-val">{money(day.cents).replace(/\.00$/, '')}</span>
                          <div className="adm-bar-track">
                            <div
                              className={'adm-bar-fill' + (isPeak ? ' is-peak' : '')}
                              style={{ height: `${pct}%` }}
                              title={`${day.full}: ${money(day.cents)} (${day.count} orders)`}
                            />
                          </div>
                          <div className="adm-bar-lbl">
                            <strong>{day.label}</strong>
                            <small>{day.sub}</small>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </section>

            <section className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>Order volume</h2>
                  <p>Orders received on each day.</p>
                </div>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th className="is-right">Orders</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dailySeries.map(day => (
                      <tr key={day.key}>
                        <td>{day.full}</td>
                        <td className="is-right adm-cell-strong">{day.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <div className="adm-info-bar">
            <Info size={16} />
            <div>
              <strong>Revenue definition</strong>
              <p>For this prototype, revenue is the sum of placed order totals during the selected period. Each order is counted once.</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="adm-page-stack">
          <section className="adm-kpi-grid adm-kpi-3">
            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Cartons ordered</span>
                <span className="adm-kpi-icon"><Package size={16} /></span>
              </div>
              <div className="adm-kpi-value">{productStats.totalCartons}</div>
              <div className="adm-kpi-foot">Across {productStats.topProducts.length} ordered items</div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Best-selling product</span>
                <span className="adm-kpi-icon"><Layers size={16} /></span>
              </div>
              <div className="adm-kpi-value adm-kpi-text">{productStats.topProducts[0]?.name ?? '—'}</div>
              <div className="adm-kpi-foot">{productStats.topProducts[0]?.cartons ?? 0} cartons ordered</div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Most-ordered category</span>
                <span className="adm-kpi-icon"><FolderTree size={16} /></span>
              </div>
              <div className="adm-kpi-value adm-kpi-text">{productStats.topDepts[0]?.name ?? 'Packaging'}</div>
              <div className="adm-kpi-foot">
                Present in {productStats.topDepts[0]?.count ?? 0} of {orderCount} orders
              </div>
            </article>
          </section>

          <div className="adm-split-58">
            <section className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>Best-selling products</h2>
                  <p>Ranked by cartons in the selected period.</p>
                </div>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Cartons</th>
                      <th className="is-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productStats.topProducts.slice(0, 6).map(item => (
                      <tr key={item.id}>
                        <td>
                          <Link to={`/admin/products/${encodeURIComponent(item.id)}`} className="adm-item-cell">
                            <img src={productImageSrc(item.photo)} alt={item.name} width={34} height={34} className="adm-thumb-sm" />
                            <div>
                              <div className="adm-cell-strong">{item.name}</div>
                              <div className="adm-cell-muted">{item.sku}</div>
                            </div>
                          </Link>
                        </td>
                        <td>{item.cartons}</td>
                        <td className="is-right adm-cell-strong">{money(item.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="adm-cell-muted" style={{ marginTop: '14px' }}>
                Showing the top {Math.min(6, productStats.topProducts.length)} of {productStats.topProducts.length} products with orders.
              </p>
            </section>

            <section className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>Most-ordered categories</h2>
                  <p>Each category counts once per order.</p>
                </div>
              </div>

              <div className="adm-cat-bars">
                {productStats.topDepts.map((dept, idx) => {
                  const pct = Math.max(8, Math.round((dept.count / orderCount) * 100))
                  return (
                    <div className="adm-cat-bar-item" key={dept.name}>
                      <div className="adm-cat-bar-head">
                        <strong>{dept.name}</strong>
                        <span>
                          {dept.count} {dept.count === 1 ? 'order' : 'orders'}
                        </span>
                      </div>
                      <div className="adm-progress-track">
                        <div
                          className={'adm-progress-fill' + (idx === 0 ? ' is-primary' : '')}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>

              <p className="adm-cell-muted" style={{ marginTop: '20px' }}>
                An order can contain items from more than one category.
              </p>
            </section>
          </div>
        </div>
      )}

      {tab === 'customers' && (
        <div className="adm-page-stack">
          <section className="adm-kpi-grid adm-kpi-4">
            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Registered accounts</span>
                <span className="adm-kpi-icon"><Users size={16} /></span>
              </div>
              <div className="adm-kpi-value">{customers.length}</div>
              <div className="adm-kpi-foot">At period end</div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>New registrations</span>
                <span className="adm-kpi-icon"><UserPlus size={16} /></span>
              </div>
              <div className="adm-kpi-value">{customers.filter(c => c.newThisWeek).length}</div>
              <div className="adm-kpi-foot">Accounts created this week</div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Returning buyers</span>
                <span className="adm-kpi-icon"><ShoppingBag size={16} /></span>
              </div>
              <div className="adm-kpi-value">
                {customerActivity.filter(r => r.activity === 'Returning').length}
              </div>
              <div className="adm-kpi-foot">Ordered before and this week</div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Ordering companies</span>
                <span className="adm-kpi-icon"><Users size={16} /></span>
              </div>
              <div className="adm-kpi-value">{customerActivity.filter(r => r.orders > 0).length}</div>
              <div className="adm-kpi-foot">Distinct buyers this week</div>
            </article>
          </section>

          <section className="adm-card">
            <div className="adm-card-head">
              <div>
                <h2>Orders and revenue by customer</h2>
                <p>All accounts, ranked by revenue during the selected period.</p>
              </div>
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Business customer</th>
                    <th>Registered</th>
                    <th>Buying activity</th>
                    <th>Orders</th>
                    <th className="is-right">Revenue</th>
                    <th className="is-right">Avg. order</th>
                  </tr>
                </thead>
                <tbody>
                  {customerActivity.map(row => (
                    <tr key={row.customer.id}>
                      <td>
                        <Link to={`/admin/customers/${encodeURIComponent(row.customer.id)}`} className="adm-link-id">
                          {row.customer.company}
                        </Link>
                      </td>
                      <td>{formatFullDate(row.customer.joined)}</td>
                      <td>
                        <span
                          className={
                            'adm-pill ' +
                            (row.activity === 'First-time buyer'
                              ? 'is-blue'
                              : row.activity === 'Returning'
                                ? 'is-grey'
                                : 'is-grey-soft')
                          }
                        >
                          {row.activity}
                        </span>
                      </td>
                      <td>{row.orders}</td>
                      <td className="is-right adm-cell-strong">{money(row.revenue)}</td>
                      <td className="is-right">{row.orders > 0 ? money(row.avgOrder) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="adm-cell-muted" style={{ marginTop: '14px' }}>
              A new registration can have zero orders. Returning buyers placed an order before this period and at least one within it.
            </p>
          </section>
        </div>
      )}

      {tab === 'fulfilment' && (
        <div className="adm-page-stack">
          <section className="adm-kpi-grid adm-kpi-3">
            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Pickup share</span>
                <span className="adm-kpi-icon"><ShoppingBag size={16} /></span>
              </div>
              <div className="adm-kpi-value">{fulfilmentStats.pickupShare}%</div>
              <div className="adm-kpi-foot">
                {fulfilmentStats.pickupCnt} of {fulfilmentStats.totalCnt} orders
              </div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Delivery share</span>
                <span className="adm-kpi-icon"><Truck size={16} /></span>
              </div>
              <div className="adm-kpi-value">{fulfilmentStats.delivShare}%</div>
              <div className="adm-kpi-foot">
                {fulfilmentStats.delivCnt} of {fulfilmentStats.totalCnt} orders
              </div>
            </article>

            <article className="adm-kpi-card">
              <div className="adm-kpi-top">
                <span>Most-used payment</span>
                <span className="adm-kpi-icon"><Wallet size={16} /></span>
              </div>
              <div className="adm-kpi-value">{fulfilmentStats.paymentRows[0]?.method ?? 'Invoice'}</div>
              <div className="adm-kpi-foot">
                {fulfilmentStats.paymentRows[0]?.orders ?? 0} of {fulfilmentStats.totalCnt} orders
              </div>
            </article>
          </section>

          <div className="adm-two-col">
            <section className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>Pickup vs delivery</h2>
                  <p>Share of order count</p>
                </div>
              </div>

              <div className="adm-donut-wrap">
                <svg viewBox="0 0 180 180" className="adm-donut-svg" aria-label="Pickup versus delivery order share">
                  <circle cx="90" cy="90" r="64" fill="none" stroke="#b9c3b6" strokeWidth="22" />
                  <circle
                    cx="90"
                    cy="90"
                    r="64"
                    fill="none"
                    stroke="#2054e8"
                    strokeWidth="22"
                    strokeDasharray={`${(fulfilmentStats.pickupShare / 100) * 402.12} 402.12`}
                    transform="rotate(90 90 90)"
                  />
                  <text x="90" y="86" textAnchor="middle" className="adm-donut-num">
                    {fulfilmentStats.totalCnt}
                  </text>
                  <text x="90" y="106" textAnchor="middle" className="adm-donut-lbl">
                    orders
                  </text>
                </svg>
              </div>

              <div className="adm-donut-legend">
                <div>
                  <span className="adm-legend-dot is-blue" />
                  <span>Pickup</span>
                  <strong>
                    {fulfilmentStats.pickupCnt} orders · {money(fulfilmentStats.pickupVal).replace(/\.00$/, '')}
                  </strong>
                </div>
                <div>
                  <span className="adm-legend-dot is-sage" />
                  <span>Delivery</span>
                  <strong>
                    {fulfilmentStats.delivCnt} orders · {money(fulfilmentStats.delivVal).replace(/\.00$/, '')}
                  </strong>
                </div>
              </div>
            </section>

            <section className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>Payment methods</h2>
                  <p>Order count, share and order value.</p>
                </div>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Method</th>
                      <th>Orders</th>
                      <th>Share</th>
                      <th className="is-right">Order value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fulfilmentStats.paymentRows.map(row => (
                      <tr key={row.method}>
                        <td className="adm-cell-strong">{row.method}</td>
                        <td>{row.orders}</td>
                        <td>{row.share}</td>
                        <td className="is-right adm-cell-strong">{money(row.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className="adm-cell-strong">Total order value</td>
                      <td className="is-right adm-cell-strong">{money(totalRevenue)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
