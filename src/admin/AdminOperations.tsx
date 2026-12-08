import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Box,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Info,
  MapPin,
  Search,
  ShoppingBag,
  Truck,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import {
  createNotificationForOrder,
  formatFullDate,
  formatShortDateTime,
  getEffectiveCustomers,
  getEffectiveDeliveryRules,
  getEffectiveNotifications,
  getEffectiveOrders,
  isAddressInServiceArea,
} from '../adminData'
import { money, productImageSrc, subtotal, timeline, type Order } from '../model'
import { useLiveCatalog, useStore } from '../store'

export function statusLabel(order: Order): string {
  const stages = timeline(order.fulfillment)
  return stages[Math.min(order.status, stages.length - 1)] ?? 'Received'
}

export function statusTone(label: string): string {
  if (label === 'Processing') return 'is-amber'
  if (label === 'Ready for pickup' || label === 'Delivered') return 'is-green'
  return 'is-blue'
}

export function AdminOverview() {
  const { state } = useStore()
  const { liveProducts } = useLiveCatalog()
  const orders = useMemo(() => getEffectiveOrders(state), [state.orders, state.adminOrders, state.company])

  const totalValue = useMemo(() => orders.reduce((sum, o) => sum + subtotal(o.lines), 0), [orders])
  const awaitingCount = useMemo(() => orders.filter(o => o.status === 0).length, [orders])
  const pickupOrders = useMemo(() => orders.filter(o => o.fulfillment === 'Pickup'), [orders])
  const deliveryOrders = useMemo(() => orders.filter(o => o.fulfillment === 'Delivery'), [orders])
  const readyPickupCount = useMemo(() => pickupOrders.filter(o => o.status === 2).length, [pickupOrders])

  const pickupReceived = pickupOrders.filter(o => o.status === 0).length
  const pickupProcessing = pickupOrders.filter(o => o.status === 1).length
  const pickupReady = pickupOrders.filter(o => o.status === 2).length

  const deliveryReceived = deliveryOrders.filter(o => o.status === 0).length
  const deliveryProcessing = deliveryOrders.filter(o => o.status === 1).length
  const deliveryTransit = deliveryOrders.filter(o => o.status === 2).length
  const deliveryDone = deliveryOrders.filter(o => o.status === 3).length

  const dispatchCandidate = deliveryOrders.find(o => o.status === 1 && subtotal(o.lines) >= 30000) ?? deliveryOrders[0]
  const unavailableActiveCount = liveProducts.filter(p => p.active !== false && !p.available).length

  const latestOrders = orders.slice(0, 4)

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">WORKSPACE / OVERVIEW</div>
          <h1>Operations overview</h1>
          <p className="adm-page-sub">Weekly order activity and the work waiting at the packing desk.</p>
        </div>
        <div className="adm-date-pill">
          <Calendar size={15} />
          <span>30 Nov – 6 Dec 2026</span>
        </div>
      </div>

      <section className="adm-kpi-grid adm-kpi-4" aria-label="Operations summary metrics">
        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Order value</span>
            <span className="adm-kpi-icon"><Wallet size={16} /></span>
          </div>
          <div className="adm-kpi-value">{money(totalValue).replace(/\.00$/, '')}</div>
          <div className="adm-kpi-foot">Selected week</div>
        </article>

        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Orders received</span>
            <span className="adm-kpi-icon"><FileText size={16} /></span>
          </div>
          <div className="adm-kpi-value">{orders.length}</div>
          <div className="adm-kpi-foot">Pickup and delivery</div>
        </article>

        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Awaiting processing</span>
            <span className="adm-kpi-icon"><Clock size={16} /></span>
          </div>
          <div className="adm-kpi-value">{awaitingCount}</div>
          <div className="adm-kpi-foot">New in the order queue</div>
        </article>

        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Ready for pickup</span>
            <span className="adm-kpi-icon"><ShoppingBag size={16} /></span>
          </div>
          <div className="adm-kpi-value">{readyPickupCount}</div>
          <div className="adm-kpi-foot">Awaiting handover</div>
        </article>
      </section>

      <div className="adm-split-62">
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2>Fulfilment queues</h2>
              <p>Orders by the most recent customer-visible status.</p>
            </div>
          </div>

          <div className="adm-queue-matrix">
            <div className="adm-queue-row">
              <div className="adm-queue-label">Pickup</div>
              <div className="adm-queue-stats">
                <Link to="/admin/orders?method=Pickup&status=Received" className="adm-queue-cell">
                  <strong>{pickupReceived}</strong>
                  <span>Received</span>
                </Link>
                <Link to="/admin/orders?method=Pickup&status=Processing" className="adm-queue-cell is-accent">
                  <strong>{pickupProcessing}</strong>
                  <span>Processing</span>
                </Link>
                <Link to="/admin/orders?method=Pickup&status=Ready+for+pickup" className="adm-queue-cell">
                  <strong>{pickupReady}</strong>
                  <span>Ready</span>
                </Link>
              </div>
            </div>

            <div className="adm-queue-row">
              <div className="adm-queue-label">Delivery</div>
              <div className="adm-queue-stats">
                <Link to="/admin/orders?method=Delivery&status=Received" className="adm-queue-cell">
                  <strong>{deliveryReceived}</strong>
                  <span>Received</span>
                </Link>
                <Link to="/admin/orders?method=Delivery&status=Processing" className="adm-queue-cell is-accent">
                  <strong>{deliveryProcessing}</strong>
                  <span>Processing</span>
                </Link>
                <Link to="/admin/orders?method=Delivery&status=Out+for+delivery" className="adm-queue-cell">
                  <strong>{deliveryTransit}</strong>
                  <span>On the road</span>
                </Link>
                <Link to="/admin/orders?method=Delivery&status=Delivered" className="adm-queue-cell">
                  <strong>{deliveryDone}</strong>
                  <span>Delivered</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="adm-dark-card">
          <h2>Next actions</h2>
          <div className="adm-action-list">
            <Link to="/admin/orders?status=Received" className="adm-action-item">
              <span className="adm-action-icon"><FileText size={16} /></span>
              <div>
                <strong>Process new orders</strong>
                <small>{awaitingCount} {awaitingCount === 1 ? 'order' : 'orders'} received</small>
              </div>
              <ChevronRight size={15} />
            </Link>

            {dispatchCandidate && (
              <Link to={`/admin/orders/${encodeURIComponent(dispatchCandidate.id)}`} className="adm-action-item">
                <span className="adm-action-icon"><Truck size={16} /></span>
                <div>
                  <strong>Review dispatch eligibility</strong>
                  <small>{dispatchCandidate.id} · qualifying basket</small>
                </div>
                <ChevronRight size={15} />
              </Link>
            )}

            <Link to="/admin/products?availability=unavailable" className="adm-action-item">
              <span className="adm-action-icon"><Box size={16} /></span>
              <div>
                <strong>Review unavailable products</strong>
                <small>{unavailableActiveCount} active {unavailableActiveCount === 1 ? 'item' : 'items'} unavailable</small>
              </div>
              <ChevronRight size={15} />
            </Link>
          </div>
        </section>
      </div>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Latest orders</h2>
          <Link to="/admin/orders" className="adm-btn adm-btn-soft">
            View order queue
          </Link>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Business customer</th>
                <th>First item in order</th>
                <th>Method</th>
                <th>Status</th>
                <th className="is-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {latestOrders.map(order => {
                const first = order.lines[0]
                const totalCartons = order.lines.reduce((sum, l) => sum + l.quantity, 0)
                const label = statusLabel(order)
                return (
                  <tr key={order.id}>
                    <td>
                      <Link to={`/admin/orders/${encodeURIComponent(order.id)}`} className="adm-link-id">
                        {order.id}
                      </Link>
                    </td>
                    <td>{order.companyName ?? 'Business customer'}</td>
                    <td>
                      {first && (
                        <div className="adm-item-cell">
                          <img
                            src={productImageSrc(first.photo ?? '')}
                            alt={first.name}
                            width={34}
                            height={34}
                            className="adm-thumb-sm"
                          />
                          <div>
                            <div className="adm-cell-strong">{first.name}</div>
                            <div className="adm-cell-muted">{totalCartons} cartons in order</div>
                          </div>
                        </div>
                      )}
                    </td>
                    <td>{order.fulfillment}</td>
                    <td>
                      <span className={`adm-pill ${statusTone(label)}`}>{label}</span>
                    </td>
                    <td className="is-right adm-cell-strong">{money(subtotal(order.lines)).replace(/\.00$/, '')}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export function OrderQueue() {
  const { state } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const [page, setPage] = useState(1)

  const q = searchParams.get('q') ?? ''
  const statusFilter = searchParams.get('status') ?? ''
  const methodFilter = searchParams.get('method') ?? ''
  const paymentFilter = searchParams.get('payment') ?? ''

  const orders = useMemo(() => getEffectiveOrders(state), [state.orders, state.adminOrders, state.company])

  const filtered = useMemo(() => {
    const queryLower = q.trim().toLowerCase()
    return orders.filter(order => {
      const label = statusLabel(order)
      if (statusFilter && label !== statusFilter) return false
      if (methodFilter && order.fulfillment !== methodFilter) return false
      if (paymentFilter && order.payment !== paymentFilter) return false
      if (queryLower) {
        const hay = `${order.id} ${order.companyName ?? ''} ${order.contactName ?? ''}`.toLowerCase()
        if (!hay.includes(queryLower)) return false
      }
      return true
    })
  }, [orders, q, statusFilter, methodFilter, paymentFilter])

  const pageSize = 8
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
    setPage(1)
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">OPERATIONS / ORDERS</div>
          <h1>Order queue</h1>
          <p className="adm-page-sub">Find a business order, verify its fulfilment method and open its status history.</p>
        </div>
        <div className="adm-date-pill">
          <Calendar size={15} />
          <span>30 Nov – 6 Dec 2026</span>
        </div>
      </div>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>All orders</h2>
            <p>{filtered.length} orders in the selected week</p>
          </div>
        </div>

        <div className="adm-filter-bar">
          <div className="adm-input-icon">
            <Search size={15} />
            <input
              type="search"
              placeholder="Order number or company"
              value={q}
              onChange={e => updateParam('q', e.target.value)}
            />
          </div>

          <select aria-label="Filter by status" value={statusFilter} onChange={e => updateParam('status', e.target.value)}>
            <option value="">All statuses</option>
            <option value="Received">Received</option>
            <option value="Processing">Processing</option>
            <option value="Ready for pickup">Ready for pickup</option>
            <option value="Out for delivery">Out for delivery</option>
            <option value="Delivered">Delivered</option>
          </select>

          <select aria-label="Filter by fulfilment method" value={methodFilter} onChange={e => updateParam('method', e.target.value)}>
            <option value="">Both methods</option>
            <option value="Delivery">Delivery</option>
            <option value="Pickup">Pickup</option>
          </select>

          <select aria-label="Filter by payment method" value={paymentFilter} onChange={e => updateParam('payment', e.target.value)}>
            <option value="">All payments</option>
            <option value="Invoice">Invoice</option>
            <option value="Credit card">Credit card</option>
            <option value="PayPal">PayPal</option>
            <option value="Giro">Giro</option>
          </select>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Order / placed</th>
                <th>Business customer</th>
                <th>Method</th>
                <th>Current status</th>
                <th>Payment</th>
                <th className="is-right">Order value</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="adm-empty-cell">
                    No orders match your current filters.
                  </td>
                </tr>
              ) : (
                pageRows.map(order => {
                  const label = statusLabel(order)
                  return (
                    <tr key={order.id}>
                      <td>
                        <Link to={`/admin/orders/${encodeURIComponent(order.id)}`} className="adm-link-id">
                          {order.id}
                        </Link>
                        <div className="adm-cell-muted">{formatShortDateTime(order.date)}</div>
                      </td>
                      <td>{order.companyName ?? 'Business customer'}</td>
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

        <div className="adm-table-footer">
          <span>
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} orders
          </span>
          <div className="adm-pager">
            <button
              type="button"
              className="adm-pager-btn"
              disabled={currentPage <= 1}
              aria-label="Previous page"
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} />
            </button>
            <span className="adm-pager-pill">{currentPage} of {totalPages}</span>
            <button
              type="button"
              className="adm-pager-btn"
              disabled={currentPage >= totalPages}
              aria-label="Next page"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, update, announce } = useStore()
  const { liveProductMap } = useLiveCatalog()
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false)

  const orders = useMemo(() => getEffectiveOrders(state), [state.orders, state.adminOrders, state.company])
  const customers = useMemo(() => getEffectiveCustomers(state), [state.adminCustomers, state.company, state.orders])
  const rules = getEffectiveDeliveryRules(state)

  const order = orders.find(o => o.id === id)
  if (!order) {
    return (
      <div className="adm-page">
        <div className="adm-card">
          <h2>Order not found</h2>
          <p className="adm-page-sub">The requested order could not be found in the queue.</p>
          <div style={{ marginTop: '16px' }}>
            <Link to="/admin/orders" className="adm-btn adm-btn-secondary">
              <ArrowLeft size={15} /> Back to orders
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const stages = timeline(order.fulfillment)
  const currentLabel = statusLabel(order)
  const total = subtotal(order.lines)
  const matchedCustomer = customers.find(
    c => c.id === order.customerId || c.company.toLowerCase() === (order.companyName ?? '').toLowerCase(),
  )
  const addrEligible = order.address ? isAddressInServiceArea(order.address.postcode, order.address.city) && total >= rules.minimumCents : false

  const placedDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(order.date))
  const placedTime = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(order.date))
  const subtitleSuffix =
    order.status === 0
      ? ' · At intake'
      : order.fulfillment === 'Pickup' && order.status === 2
        ? ' · After pickup update'
        : order.fulfillment === 'Delivery' && order.status === 2
          ? ' · After dispatch'
          : order.fulfillment === 'Delivery' && order.status === 3
            ? ' · After delivery'
            : ''

  function advanceStatus(nextStatus: number) {
    const nextOrders = orders.map(o => (o.id === order!.id ? { ...o, status: nextStatus } : o))
    const nextCustomerOrders = state.orders.map(o => (o.id === order!.id ? { ...o, status: nextStatus } : o))
    const stageName = stages[nextStatus]

    let notif = null
    if (stageName === 'Ready for pickup' || stageName === 'Out for delivery' || stageName === 'Delivered') {
      notif = createNotificationForOrder({ ...order!, status: nextStatus }, stageName)
    }

    update(prev => ({
      ...prev,
      orders: nextCustomerOrders,
      adminOrders: nextOrders,
      adminNotifications: notif ? [notif, ...getEffectiveNotifications(prev)] : prev.adminNotifications,
    }))
    setDispatchModalOpen(false)
    announce(`Order ${order!.id} updated to ${stageName}. Customer storefront synced.`)
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">OPERATIONS / ORDERS / {order.id}</div>
          <h1>{order.id} · {order.fulfillment.toLowerCase()} order</h1>
          <p className="adm-page-sub">
            {order.companyName ?? 'Business customer'} · Placed {placedDate} at {placedTime}
            {subtitleSuffix}
          </p>
        </div>
        <Link to="/admin/orders" className="adm-btn adm-btn-outline">
          <ArrowLeft size={15} /> Back to orders
        </Link>
      </div>

      <div className="adm-detail-grid">
        <div className="adm-detail-main">
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>Order progress</h2>
              <span className={`adm-pill ${statusTone(currentLabel)}`}>{currentLabel}</span>
            </div>

            <div className="adm-stepper" role="list" aria-label="Order progress stages">
              {stages.map((stage, idx) => {
                const isDone = idx < order.status || (idx === stages.length - 1 && order.status === stages.length - 1)
                const isCurrent = idx === order.status
                return (
                  <div key={stage} role="listitem" className={'adm-step' + (isDone ? ' is-done' : '') + (isCurrent ? ' is-current' : '')}>
                    <div className="adm-step-track">
                      <span className="adm-step-node">
                        {isDone && !(isCurrent && idx < stages.length - 1) ? <Check size={12} strokeWidth={3} /> : <span className="adm-step-dot" />}
                      </span>
                      {idx < stages.length - 1 && <span className={'adm-step-line' + (idx < order.status ? ' is-filled' : '')} />}
                    </div>
                    <span className="adm-step-label">{stage}</span>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="adm-card">
            <div className="adm-card-head">
              <div>
                <h2>Items in this order</h2>
                <p>Quantities are cartons. Prices are per carton.</p>
              </div>
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Pack size</th>
                    <th>Cartons</th>
                    <th className="is-right">Unit price</th>
                    <th className="is-right">Line total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.lines.map(line => {
                    const live = liveProductMap.get(line.id)
                    const photo = line.photo ?? live?.photo ?? ''
                    const pack = line.packSize ?? live?.packSize ?? line.contents
                    return (
                      <tr key={line.id}>
                        <td>
                          <div className="adm-item-cell">
                            <img src={productImageSrc(photo)} alt={line.name} width={36} height={36} className="adm-thumb-sm" />
                            <div>
                              <div className="adm-cell-strong">{line.name}</div>
                              <div className="adm-cell-muted">{line.number}</div>
                            </div>
                          </div>
                        </td>
                        <td>{pack}</td>
                        <td>{line.quantity}</td>
                        <td className="is-right">{money(line.price)}</td>
                        <td className="is-right adm-cell-strong">{money(line.price * line.quantity)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="adm-order-totals">
              <div>
                <span>Items subtotal</span>
                <strong>{money(total)}</strong>
              </div>
              <div>
                <span>{order.fulfillment === 'Delivery' ? 'Delivery fee' : 'Pickup fee'}</span>
                <strong>{money(0)}</strong>
              </div>
              <div className="is-grand">
                <span>Order total</span>
                <strong>{money(total)}</strong>
              </div>
            </div>
          </section>
        </div>

        <aside className="adm-detail-side">
          <section className="adm-card">
            <h2>Fulfilment details</h2>
            {order.fulfillment === 'Delivery' ? (
              <>
                <div className="adm-meta-label">DELIVERY ADDRESS</div>
                <div className="adm-addr-block">
                  <strong>{order.address?.street ?? 'Warehouse Lane 8'}</strong>
                  <span>
                    {order.address?.postcode ?? '63450'} {order.address?.city ?? 'Hanau'}
                    {order.address?.region ? ` · ${order.address.region}` : ' · Main-Kinzig-Kreis'}
                  </span>
                </div>
                <div className={'adm-callout ' + (addrEligible ? 'is-green' : 'is-amber')}>
                  <Check size={16} />
                  <div>
                    <strong>{addrEligible ? 'Eligible for free delivery' : 'Delivery threshold check'}</strong>
                    <p>
                      {addrEligible
                        ? `The ${money(total).replace(/\.00$/, '')} basket meets the minimum and this address is inside the service area.`
                        : `Basket is ${money(total)} (minimum ${money(rules.minimumCents)} for eligible addresses).`}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="adm-meta-label">PICKUP LOCATION</div>
                <div className="adm-addr-block">
                  <strong>SUPER 8 PACK collection desk</strong>
                  <span>Customer collects the packed cartons.</span>
                </div>
                <div className="adm-callout is-blue">
                  <Info size={16} />
                  <div>
                    <strong>Pickup has no minimum</strong>
                    <p>
                      This {money(total).replace(/\.00$/, '')} basket can be collected. Delivery starts at {money(rules.minimumCents).replace(/\.00$/, '')} for eligible addresses.
                    </p>
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="adm-card">
            <h2>Business and payment</h2>
            <dl className="adm-kv-list">
              <div>
                <dt>Company</dt>
                <dd>{order.companyName ?? 'Business customer'}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>{order.contactName ?? matchedCustomer?.contact ?? 'Store buyer'}</dd>
              </div>
              <div>
                <dt>Payment method</dt>
                <dd>{order.payment}</dd>
              </div>
            </dl>
            <div className="adm-card-actions-row">
              {matchedCustomer ? (
                <Link to={`/admin/customers/${encodeURIComponent(matchedCustomer.id)}`} className="adm-btn adm-btn-soft">
                  Open business account
                </Link>
              ) : (
                <span className="adm-cell-muted">{order.customerEmail ?? 'orders@example.test'}</span>
              )}
              <Link to={`/order/${encodeURIComponent(order.id)}`} className="adm-btn adm-btn-outline" title="See how this order looks on the customer side">
                Customer view
              </Link>
            </div>
          </section>
        </aside>
      </div>

      <section className="adm-card adm-next-banner">
        {order.status === 0 && (
          <>
            <div>
              <h3>Next update</h3>
              <p>Begin preparing the cartons. The customer will see the order move to Processing.</p>
            </div>
            <button type="button" className="adm-btn adm-btn-primary" onClick={() => advanceStatus(1)}>
              <Box size={16} /> Start processing
            </button>
          </>
        )}

        {order.fulfillment === 'Pickup' && order.status === 1 && (
          <>
            <div>
              <h3>Next update</h3>
              <p>When the cartons are packed, mark the order ready. The customer receives a pickup notice.</p>
            </div>
            <button type="button" className="adm-btn adm-btn-primary" onClick={() => advanceStatus(2)}>
              <ShoppingBag size={16} /> Mark ready for pickup
            </button>
          </>
        )}

        {order.fulfillment === 'Pickup' && order.status >= 2 && (
          <>
            <div>
              <h3>Pickup notice sent</h3>
              <p>The business customer can now collect the cartons. Ready for pickup is the last customer-visible pickup stage in the brief.</p>
            </div>
            <Link to="/admin/fulfilment" className="adm-btn adm-btn-primary">
              <ShoppingBag size={16} /> Open fulfilment desk
            </Link>
          </>
        )}

        {order.fulfillment === 'Delivery' && order.status === 1 && (
          <>
            <div>
              <h3>Next update</h3>
              <p>Dispatching this order triggers the customer’s out-for-delivery notice.</p>
            </div>
            <button type="button" className="adm-btn adm-btn-primary" onClick={() => setDispatchModalOpen(true)}>
              <Truck size={16} /> Review dispatch update
            </button>
          </>
        )}

        {order.fulfillment === 'Delivery' && order.status === 2 && (
          <>
            <div>
              <h3>Next update</h3>
              <p>Once the cartons have been handed to the customer, mark this order delivered. This sends the delivery confirmation.</p>
            </div>
            <button type="button" className="adm-btn adm-btn-primary" onClick={() => advanceStatus(3)}>
              <Check size={16} /> Mark as delivered
            </button>
          </>
        )}

        {order.fulfillment === 'Delivery' && order.status >= 3 && (
          <>
            <div>
              <h3>Delivery completed</h3>
              <p>The delivery confirmation has been triggered. The order remains available in the company’s order history.</p>
            </div>
            {matchedCustomer ? (
              <button
                type="button"
                className="adm-btn adm-btn-primary"
                onClick={() => navigate(`/admin/customers/${encodeURIComponent(matchedCustomer.id)}`)}
              >
                <Users size={16} /> Open business account
              </button>
            ) : (
              <Link to="/admin/orders" className="adm-btn adm-btn-primary">
                Back to order queue
              </Link>
            )}
          </>
        )}
      </section>

      {dispatchModalOpen && (
        <div className="adm-modal-backdrop" role="presentation" onClick={() => setDispatchModalOpen(false)}>
          <div
            className="adm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dispatch-modal-title"
            onClick={e => e.stopPropagation()}
          >
            <div className="adm-modal-top">
              <span className="adm-modal-icon">
                <Truck size={18} />
              </span>
              <button type="button" className="adm-modal-close" aria-label="Close modal" onClick={() => setDispatchModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="adm-modal-eyebrow">ORDER {order.id}</div>
            <h2 id="dispatch-modal-title">Send this order out for delivery?</h2>
            <p className="adm-modal-sub">The change will be visible to {order.companyName ?? 'the customer'}.</p>

            <div className="adm-modal-transition">
              <span className="adm-pill is-amber">Processing</span>
              <ArrowRight size={15} />
              <span className="adm-pill is-blue">Out for delivery</span>
            </div>

            <div className="adm-modal-notif">
              <Bell size={16} />
              <div>
                <strong>Customer notification</strong>
                <p>“Your order {order.id} is out for delivery.”</p>
              </div>
            </div>

            <div className="adm-modal-actions">
              <button type="button" className="adm-btn adm-btn-outline" onClick={() => setDispatchModalOpen(false)}>
                Cancel
              </button>
              <button type="button" className="adm-btn adm-btn-primary" onClick={() => advanceStatus(2)}>
                Update status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function FulfilmentDesk() {
  const { state } = useStore()
  const orders = useMemo(() => getEffectiveOrders(state), [state.orders, state.adminOrders, state.company])

  const pickup = orders.filter(o => o.fulfillment === 'Pickup')
  const deliveryList = orders.filter(o => o.fulfillment === 'Delivery')

  const pickupStages = [
    { label: 'Received', items: pickup.filter(o => o.status === 0), activeDot: false },
    { label: 'Processing', items: pickup.filter(o => o.status === 1), activeDot: true },
    { label: 'Ready for pickup', items: pickup.filter(o => o.status === 2), activeDot: false },
  ]

  const deliveryStages = [
    { label: 'Received', items: deliveryList.filter(o => o.status === 0), activeDot: false },
    { label: 'Processing', items: deliveryList.filter(o => o.status === 1), activeDot: true },
    { label: 'Out for delivery', items: deliveryList.filter(o => o.status === 2), activeDot: false },
    { label: 'Delivered', items: deliveryList.filter(o => o.status === 3), activeDot: false },
  ]

  const pickupExample = pickup.find(o => o.status === 1) ?? pickup[0]
  const deliveryExample = deliveryList.find(o => o.status === 1) ?? deliveryList[0]

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">OPERATIONS / FULFILMENT</div>
          <h1>Fulfilment desk</h1>
          <p className="adm-page-sub">Follow each order from the packing desk to collection or delivery.</p>
        </div>
        <Link to="/admin/delivery-rules" className="adm-btn adm-btn-primary">
          <MapPin size={15} /> Delivery eligibility
        </Link>
      </div>

      <div className="adm-two-col">
        <section className="adm-card adm-fulfil-card">
          <div className="adm-fulfil-head">
            <span className="adm-fulfil-icon"><ShoppingBag size={18} /></span>
            <div>
              <h2>Pickup</h2>
              <p>Any order value</p>
            </div>
          </div>

          <div className="adm-timeline-list">
            {pickupStages.map((stage, idx) => (
              <div className="adm-timeline-row" key={stage.label}>
                <div className="adm-timeline-rail">
                  <span className={'adm-tl-dot' + (stage.activeDot ? ' is-blue' : '')} />
                  {idx < pickupStages.length - 1 && <span className="adm-tl-line" />}
                </div>
                <div className="adm-timeline-body">
                  <div className="adm-timeline-title">{stage.label}</div>
                  <div className="adm-timeline-ids">
                    {stage.items.length ? (
                      stage.items.map((o, i) => (
                        <span key={o.id}>
                          <Link to={`/admin/orders/${encodeURIComponent(o.id)}`} className="adm-inline-order-link">
                            {o.id}
                          </Link>
                          {i < stage.items.length - 1 ? ', ' : ''}
                        </span>
                      ))
                    ) : (
                      <span className="adm-cell-muted">None</span>
                    )}
                  </div>
                </div>
                <div className="adm-timeline-count">{stage.items.length}</div>
              </div>
            ))}
          </div>

          {pickupExample && (
            <Link to={`/admin/orders/${encodeURIComponent(pickupExample.id)}`} className="adm-btn adm-btn-soft">
              <ShoppingBag size={15} /> Open pickup example
            </Link>
          )}
        </section>

        <section className="adm-card adm-fulfil-card">
          <div className="adm-fulfil-head">
            <span className="adm-fulfil-icon"><Truck size={18} /></span>
            <div>
              <h2>Delivery</h2>
              <p>€300 minimum · eligible addresses</p>
            </div>
          </div>

          <div className="adm-timeline-list">
            {deliveryStages.map((stage, idx) => (
              <div className="adm-timeline-row" key={stage.label}>
                <div className="adm-timeline-rail">
                  <span className={'adm-tl-dot' + (stage.activeDot ? ' is-blue' : '')} />
                  {idx < deliveryStages.length - 1 && <span className="adm-tl-line" />}
                </div>
                <div className="adm-timeline-body">
                  <div className="adm-timeline-title">{stage.label}</div>
                  <div className="adm-timeline-ids">
                    {stage.items.length ? (
                      stage.items.map((o, i) => (
                        <span key={o.id}>
                          <Link to={`/admin/orders/${encodeURIComponent(o.id)}`} className="adm-inline-order-link">
                            {o.id}
                          </Link>
                          {i < stage.items.length - 1 ? ', ' : ''}
                        </span>
                      ))
                    ) : (
                      <span className="adm-cell-muted">None</span>
                    )}
                  </div>
                </div>
                <div className="adm-timeline-count">{stage.items.length}</div>
              </div>
            ))}
          </div>

          {deliveryExample && (
            <Link to={`/admin/orders/${encodeURIComponent(deliveryExample.id)}`} className="adm-btn adm-btn-soft">
              <Truck size={15} /> Open delivery example
            </Link>
          )}
        </section>
      </div>

      <div className="adm-info-bar">
        <Info size={16} />
        <div>
          <strong>Customer-visible stages</strong>
          <p>Pickup ends at Ready for pickup in the proposed flow. Delivery continues from Processing to Out for delivery and then Delivered.</p>
        </div>
      </div>
    </div>
  )
}

export function DeliveryEligibility() {
  const { state } = useStore()
  const rules = getEffectiveDeliveryRules(state)

  const examples = [
    { basket: '€299.00', address: 'Inside the district', delivery: 'Blocked', fee: '—', pickup: 'Available', outcome: '€1 below minimum' },
    { basket: '€300.00', address: 'Inside the district', delivery: 'Eligible', fee: '€0.00', pickup: 'Available', outcome: 'Minimum reached' },
    { basket: '€300.00', address: 'Outside district · 200 km', delivery: 'Eligible', fee: '€0.00', pickup: 'Available', outcome: 'At radius limit' },
    { basket: '€420.00', address: 'Outside district · 201 km', delivery: 'Blocked', fee: '—', pickup: 'Available', outcome: 'Beyond radius' },
  ]

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">OPERATIONS / FULFILMENT</div>
          <h1>Delivery eligibility</h1>
          <p className="adm-page-sub">Check when the customer can choose delivery and what they will pay.</p>
        </div>
        <Link to="/admin/fulfilment" className="adm-btn adm-btn-outline">
          <ArrowLeft size={15} /> Fulfilment desk
        </Link>
      </div>

      <section className="adm-kpi-grid adm-kpi-4">
        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Delivery minimum</span>
            <span className="adm-kpi-icon"><Wallet size={16} /></span>
          </div>
          <div className="adm-kpi-value">{money(rules.minimumCents).replace(/\.00$/, '')}</div>
          <div className="adm-kpi-foot">The boundary is inclusive</div>
        </article>

        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Eligible delivery fee</span>
            <span className="adm-kpi-icon"><Truck size={16} /></span>
          </div>
          <div className="adm-kpi-value">{money(rules.feeWhenEligibleCents).replace(/\.00$/, '')}</div>
          <div className="adm-kpi-foot">For a qualifying basket and area</div>
        </article>

        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Service radius</span>
            <span className="adm-kpi-icon"><MapPin size={16} /></span>
          </div>
          <div className="adm-kpi-value">Up to {rules.radiusKm} km</div>
          <div className="adm-kpi-foot">{rules.serviceRegion} plus the radius</div>
        </article>

        <article className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>Pickup minimum</span>
            <span className="adm-kpi-icon"><ShoppingBag size={16} /></span>
          </div>
          <div className="adm-kpi-value">None</div>
          <div className="adm-kpi-foot">Available at any basket value</div>
        </article>
      </section>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Checkout examples</h2>
            <p>The address must qualify as well as the basket.</p>
          </div>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Basket value</th>
                <th>Address check</th>
                <th>Delivery</th>
                <th>Delivery fee</th>
                <th>Pickup</th>
                <th>Outcome</th>
              </tr>
            </thead>
            <tbody>
              {examples.map((row, idx) => (
                <tr key={idx}>
                  <td className="adm-cell-strong">{row.basket}</td>
                  <td>{row.address}</td>
                  <td>
                    <span className={'adm-pill ' + (row.delivery === 'Eligible' ? 'is-green' : 'is-red')}>
                      {row.delivery}
                    </span>
                  </td>
                  <td>{row.fee}</td>
                  <td>{row.pickup}</td>
                  <td>{row.outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="adm-warn-bar">
        <Info size={16} />
        <div>
          <strong>Decisions to confirm with the merchant</strong>
          <p>These examples use the displayed basket value. Confirm whether €300 is measured before or after tax, the exact dispatch origin, and how distance is calculated.</p>
        </div>
      </div>
    </div>
  )
}
