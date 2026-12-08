import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FolderTree,
  Info,
  Layers,
  LayoutGrid,
  Package,
  Plus,
  Search,
  Upload,
} from 'lucide-react'
import {
  getEffectiveCategories,
  type LiveProduct,
} from '../adminData'
import { departments } from '../catalog'
import { money, productImageSrc, randomId, type AdminCategoryNode, type ProductVariant } from '../model'
import { useLiveCatalog, useStore } from '../store'

function parseEuroInput(raw: string, fallbackCents: number): number {
  const cleaned = raw.replace(/[^0-9.,]/g, '').replace(',', '.')
  const num = Number(cleaned)
  if (!Number.isFinite(num) || num < 0) return fallbackCents
  return Math.round(num * 100)
}

function buildCategoryPath(node: AdminCategoryNode, all: AdminCategoryNode[]): string {
  const chain: string[] = [node.name]
  let cur = node
  let guard = 0
  while (cur.parentId && guard < 10) {
    const parent = all.find(n => n.id === cur.parentId)
    if (!parent) break
    chain.unshift(parent.name)
    cur = parent
    guard++
  }
  return chain.join(' / ')
}

export function ProductCatalog() {
  const { allProducts, liveCategories } = useLiveCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const [scopeMode, setScopeMode] = useState<'core' | 'all'>('core')

  const q = searchParams.get('q') ?? ''
  const categoryFilter = searchParams.get('category') ?? ''
  const visibilityFilter = searchParams.get('visibility') ?? ''
  const availabilityFilter = searchParams.get('availability') ?? ''

  const baseList = useMemo(() => {
    if (scopeMode === 'all' || q.trim()) return allProducts
    const core = allProducts.filter(p => p.isCoreSample)
    return core.length ? core : allProducts.slice(0, 12)
  }, [allProducts, scopeMode, q])

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase()
    return baseList.filter(p => {
      if (categoryFilter && p.category !== categoryFilter && !p.categoryPath.includes(categoryFilter)) return false
      if (visibilityFilter === 'active' && p.active === false) return false
      if (visibilityFilter === 'inactive' && p.active !== false) return false
      if (availabilityFilter === 'available' && !p.available) return false
      if (availabilityFilter === 'unavailable' && p.available) return false
      if (ql) {
        const hay = `${p.name} ${p.number} ${p.category} ${p.categoryPath}`.toLowerCase()
        if (!hay.includes(ql)) return false
      }
      return true
    })
  }, [baseList, q, categoryFilter, visibilityFilter, availabilityFilter])

  const activeCount = baseList.filter(p => p.active !== false).length
  const inactiveCount = baseList.length - activeCount

  const categoryOptions = useMemo(() => {
    const names = new Set<string>()
    for (const p of baseList) names.add(p.category)
    for (const c of liveCategories) if (c.parentId !== null) names.add(c.name)
    return Array.from(names)
  }, [baseList, liveCategories])

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">CATALOG / PRODUCTS</div>
          <h1>Product catalog</h1>
          <p className="adm-page-sub">Manage carton pricing, product details and what business customers can order.</p>
        </div>
        <Link to="/admin/products/new" className="adm-btn adm-btn-primary">
          <Plus size={16} /> Create a product
        </Link>
      </div>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Products</h2>
            <p>
              {baseList.length} product records · {activeCount} active · {inactiveCount} inactive
            </p>
          </div>
          <div className="adm-seg-pills" role="group" aria-label="Catalog scope">
            <button
              type="button"
              className={'adm-seg-btn' + (scopeMode === 'core' ? ' is-active' : '')}
              onClick={() => setScopeMode('core')}
            >
              Featured ({allProducts.filter(p => p.isCoreSample).length})
            </button>
            <button
              type="button"
              className={'adm-seg-btn' + (scopeMode === 'all' ? ' is-active' : '')}
              onClick={() => setScopeMode('all')}
            >
              Full storefront ({allProducts.length})
            </button>
          </div>
        </div>

        <div className="adm-filter-bar">
          <div className="adm-input-icon">
            <Search size={15} />
            <input
              type="search"
              placeholder="Search by product name or SKU"
              value={q}
              onChange={e => updateParam('q', e.target.value)}
            />
          </div>

          <select aria-label="Filter by category" value={categoryFilter} onChange={e => updateParam('category', e.target.value)}>
            <option value="">All categories</option>
            {categoryOptions.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select aria-label="Filter by visibility" value={visibilityFilter} onChange={e => updateParam('visibility', e.target.value)}>
            <option value="">All visibility</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select aria-label="Filter by availability" value={availabilityFilter} onChange={e => updateParam('availability', e.target.value)}>
            <option value="">All availability</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table adm-table-clickable">
            <thead>
              <tr>
                <th>Product / item number</th>
                <th>Category</th>
                <th>Pack size</th>
                <th className="is-right">Price / carton</th>
                <th>Visibility</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="adm-empty-cell">
                    No products match your filters.
                  </td>
                </tr>
              ) : (
                filtered.slice(0, 60).map(item => {
                  const displayCat = item.categoryPath.split(' / ').pop() || item.category
                  return (
                    <tr key={item.id}>
                      <td>
                        <Link to={`/admin/products/${encodeURIComponent(item.id)}`} className="adm-item-cell">
                          <img
                            src={productImageSrc(item.photo)}
                            alt={item.name}
                            width={36}
                            height={36}
                            className="adm-thumb-sm"
                          />
                          <div>
                            <div className="adm-cell-strong">{item.name}</div>
                            <div className="adm-cell-muted">{item.number}</div>
                          </div>
                        </Link>
                      </td>
                      <td>{displayCat}</td>
                      <td>{item.packSize}</td>
                      <td className="is-right adm-cell-strong">{money(item.price)}</td>
                      <td>
                        <span className={'adm-pill ' + (item.active !== false ? 'is-green' : 'is-grey')}>
                          {item.active !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <span className={'adm-pill ' + (item.available ? 'is-green' : 'is-red')}>
                          {item.available ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="adm-table-footer">
          <span>
            Showing {Math.min(60, filtered.length)} of {filtered.length} product records
          </span>
          <Link to="/admin/categories" className="adm-btn adm-btn-soft">
            Manage categories
          </Link>
        </div>
      </section>
    </div>
  )
}

export function CreateProduct() {
  const { update, announce } = useStore()
  const { liveCategories } = useLiveCatalog()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState('Kraft soup bowl, 1 L')
  const [sku, setSku] = useState('BW-1000')
  const [catPath, setCatPath] = useState('Packaging / Bowls & lids')
  const [material, setMaterial] = useState('Kraft paperboard')
  const [dimensions, setDimensions] = useState('1,000 ml · Ø 150 × 80 mm')
  const [packUnit, setPackUnit] = useState('250 pieces per carton')
  const [priceStr, setPriceStr] = useState('€44.00')
  const [description, setDescription] = useState(
    'Round kraft bowl for hot and cold takeaway meals. Supplied in cartons of 250. Matching lids sold separately.',
  )
  const [photoUrl, setPhotoUrl] = useState('/categories/soup-bowls.webp')
  const [active, setActive] = useState(false)
  const [available, setAvailable] = useState(true)
  const [error, setError] = useState('')

  const categoryChoices = useMemo(() => {
    const paths = liveCategories
      .filter(c => c.parentId !== null)
      .map(c => ({ node: c, path: buildCategoryPath(c, liveCategories) }))
    return paths
  }, [liveCategories])

  function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !sku.trim()) {
      setError('Enter both a product name and an item number / SKU.')
      return
    }
    const matchedCat = categoryChoices.find(c => c.path === catPath)
    const department = matchedCat?.node.departmentId ?? 'takeaway'
    const category = matchedCat?.node.storefrontCategory ?? matchedCat?.node.name ?? 'Soup bowls'
    const priceCents = parseEuroInput(priceStr, 4400)
    const slugBase = `${sku.trim().toLowerCase()}-${name.trim().toLowerCase()}`
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    const id = `${slugBase}-${randomId().slice(0, 4).toLowerCase()}`

    const newProduct: LiveProduct = {
      id,
      slug: id,
      number: sku.trim(),
      name: name.trim(),
      department,
      category,
      categoryPath: catPath,
      photo: photoUrl || '/categories/soup-bowls.webp',
      unit: 'carton',
      contents: packUnit.trim() || '250 pieces per carton',
      packSize: packUnit.trim().replace('pieces per carton', 'pcs'),
      price: priceCents,
      available,
      active,
      isCoreSample: true,
      material: material.trim(),
      dimensions: dimensions.trim(),
      description: description.trim(),
      attributes: {
        material: material.trim() || 'Paperboard',
        dimensions: dimensions.trim(),
        units: packUnit.replace(/\D/g, '') || '250',
      },
      gallery: [{ url: photoUrl || '/categories/soup-bowls.webp', caption: name.trim() }],
    }

    update(prev => ({
      ...prev,
      customProducts: [newProduct, ...(prev.customProducts ?? [])],
    }))
    announce(`Created ${newProduct.name} (${newProduct.number}).`)
    navigate(`/admin/products/${encodeURIComponent(newProduct.id)}`)
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">CATALOG / PRODUCTS</div>
          <h1>Create a product</h1>
          <p className="adm-page-sub">Enter the details buyers need to compare packaging and order the correct carton.</p>
        </div>
        <Link to="/admin/products" className="adm-btn adm-btn-outline">
          <ArrowLeft size={15} /> Back to catalog
        </Link>
      </div>

      <form className="adm-detail-grid" onSubmit={handleSubmit} noValidate>
        <section className="adm-card">
          <h2>Product details</h2>
          {error && (
            <div className="adm-alert is-error" role="alert">
              {error}
            </div>
          )}

          <div className="adm-form-grid">
            <label className="adm-field adm-span-2">
              <span>Product name</span>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required />
            </label>

            <label className="adm-field">
              <span>Item number / SKU</span>
              <input type="text" value={sku} onChange={e => setSku(e.target.value)} required />
            </label>

            <label className="adm-field">
              <span>Category</span>
              <select value={catPath} onChange={e => setCatPath(e.target.value)}>
                {categoryChoices.map(c => (
                  <option key={c.node.id} value={c.path}>
                    {c.path}
                  </option>
                ))}
              </select>
            </label>

            <label className="adm-field">
              <span>Material</span>
              <input type="text" value={material} onChange={e => setMaterial(e.target.value)} />
            </label>

            <label className="adm-field">
              <span>Size / dimensions</span>
              <input type="text" value={dimensions} onChange={e => setDimensions(e.target.value)} />
            </label>

            <label className="adm-field">
              <span>Packaging unit</span>
              <input type="text" value={packUnit} onChange={e => setPackUnit(e.target.value)} />
            </label>

            <label className="adm-field">
              <span>Price per carton</span>
              <input type="text" value={priceStr} onChange={e => setPriceStr(e.target.value)} />
            </label>

            <label className="adm-field adm-span-2">
              <span>Description &amp; product information</span>
              <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} />
            </label>
          </div>

          <div className="adm-draft-foot">
            <span className="adm-pill is-grey">Draft</span>
            <p className="adm-cell-muted">Example product awaiting its first save.</p>
          </div>
        </section>

        <aside className="adm-detail-side">
          <section className="adm-card">
            <h2>Product photo</h2>
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={handleUpload} />
            <button type="button" className="adm-upload-box" onClick={() => fileRef.current?.click()}>
              {photoUrl ? (
                <img src={photoUrl} alt="Product preview" className="adm-upload-preview" />
              ) : (
                <>
                  <Upload size={20} />
                  <strong>Upload the first product photo</strong>
                </>
              )}
            </button>
            <p className="adm-cell-muted" style={{ marginTop: '10px' }}>
              The cover photo appears in the catalog. Click box to choose a custom image.
            </p>
          </section>

          <section className="adm-card">
            <h2>Publishing</h2>
            <div className="adm-toggle-list">
              <div className="adm-toggle-row">
                <div>
                  <strong>Active in the catalog</strong>
                  <p>Keep hidden while preparing the listing.</p>
                </div>
                <label className="adm-switch">
                  <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} />
                  <span className="adm-switch-track" />
                </label>
              </div>

              <div className="adm-toggle-row">
                <div>
                  <strong>Available to order</strong>
                  <p>Applies when the product is active.</p>
                </div>
                <label className="adm-switch">
                  <input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} />
                  <span className="adm-switch-track" />
                </label>
              </div>
            </div>

            <button type="submit" className="adm-btn adm-btn-primary adm-btn-block" style={{ marginTop: '16px' }}>
              <Plus size={16} /> Create product
            </button>
          </section>
        </aside>
      </form>
    </div>
  )
}

export function EditProduct() {
  const { id } = useParams()
  const { update, announce } = useStore()
  const { allProducts, liveCategories } = useLiveCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const fileRef = useRef<HTMLInputElement>(null)

  const product = allProducts.find(p => p.id === id)
  const tab = (searchParams.get('tab') as 'details' | 'media' | 'visibility') || 'details'

  const [name, setName] = useState(product?.name ?? '')
  const [sku, setSku] = useState(product?.number ?? '')
  const [catPath, setCatPath] = useState(product?.categoryPath ?? 'Takeaway boxes / Burger boxes')
  const [material, setMaterial] = useState(product?.material ?? '')
  const [dimensions, setDimensions] = useState(product?.dimensions ?? '')
  const [packUnit, setPackUnit] = useState(product?.contents ?? '')
  const [priceStr, setPriceStr] = useState(product ? money(product.price) : '€0.00')
  const [description, setDescription] = useState(product?.description ?? '')

  const [gallery, setGallery] = useState<{ url: string; caption: string }[]>(
    product?.gallery ?? [{ url: product ? productImageSrc(product.photo) : '/categories/bagasse-boxes.webp', caption: product?.name ?? '' }],
  )
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [variants, setVariants] = useState<ProductVariant[]>(
    product?.variants ?? [
      {
        id: 'var-default',
        option: 'Standard',
        dimensions: product?.dimensions ?? 'Standard',
        sku: product?.number ?? 'SKU',
        piecesPerCarton: product?.attributes.units ?? '250',
        price: product?.price ?? 0,
        available: product?.available ?? true,
      },
    ],
  )
  const [addingVariant, setAddingVariant] = useState(false)
  const [newVarOpt, setNewVarOpt] = useState('')
  const [newVarDim, setNewVarDim] = useState('')
  const [newVarSku, setNewVarSku] = useState('')
  const [newVarPcs, setNewVarPcs] = useState('200')
  const [newVarPrice, setNewVarPrice] = useState('€56.00')

  const [activeToggle, setActiveToggle] = useState(product ? product.active !== false : true)
  const [availableToggle, setAvailableToggle] = useState(product ? product.available : true)

  if (!product) {
    return (
      <div className="adm-page">
        <div className="adm-card">
          <h2>Product not found</h2>
          <p className="adm-page-sub">This product record could not be located.</p>
          <div style={{ marginTop: '14px' }}>
            <Link to="/admin/products" className="adm-btn adm-btn-outline">
              <ArrowLeft size={15} /> Back to catalog
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const draftPriceCents = parseEuroInput(priceStr, product.price)
  const hasPriceChange = draftPriceCents !== product.price
  const hasDetailChanges =
    hasPriceChange ||
    name !== product.name ||
    sku !== product.number ||
    catPath !== product.categoryPath ||
    material !== product.material ||
    dimensions !== product.dimensions ||
    packUnit !== product.contents ||
    description !== product.description

  const hasVisibilityChange =
    activeToggle !== (product.active !== false) || availableToggle !== product.available

  const categoryChoices = Array.from(
    new Set([
      product.categoryPath,
      ...liveCategories.filter(c => c.parentId !== null).map(c => buildCategoryPath(c, liveCategories)),
    ]),
  )

  function patchProduct(patch: Partial<LiveProduct>) {
    update(prev => {
      const customIdx = (prev.customProducts ?? []).findIndex(c => c.id === product!.id)
      const nextCustom = [...(prev.customProducts ?? [])]
      if (customIdx >= 0) {
        nextCustom[customIdx] = { ...nextCustom[customIdx], ...patch }
      }
      return {
        ...prev,
        customProducts: nextCustom,
        productOverrides: {
          ...(prev.productOverrides ?? {}),
          [product!.id]: {
            ...(prev.productOverrides?.[product!.id] ?? {}),
            ...patch,
          },
        },
      }
    })
  }

  function saveDetails(e: FormEvent) {
    e.preventDefault()
    patchProduct({
      name: name.trim() || product!.name,
      number: sku.trim() || product!.number,
      categoryPath: catPath,
      material: material.trim(),
      dimensions: dimensions.trim(),
      contents: packUnit.trim(),
      packSize: packUnit.trim().replace(' pieces per ', ' pcs / ').replace(' per carton', ''),
      price: draftPriceCents,
      description: description.trim(),
    })
    announce(`Saved ${name.trim()} (${money(draftPriceCents)}) — synced to customer storefront.`)
  }

  function saveVisibility() {
    patchProduct({
      active: activeToggle,
      available: availableToggle,
    })
    announce(
      `Saved visibility (${activeToggle ? 'Active' : 'Inactive'}) & availability (${availableToggle ? 'Available' : 'Unavailable'}) on customer storefront.`,
    )
  }

  function handleGalleryUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextGallery = [...gallery, { url: reader.result, caption: `${product!.name} photo` }]
        setGallery(nextGallery)
        setSelectedIdx(nextGallery.length - 1)
        patchProduct({
          gallery: nextGallery,
          photo: nextGallery[0].url,
        })
        announce('Added photo to product gallery.')
      }
    }
    reader.readAsDataURL(file)
  }

  function addVariant(e: FormEvent) {
    e.preventDefault()
    if (!newVarOpt.trim() || !newVarSku.trim()) return
    const nextVars: ProductVariant[] = [
      ...variants,
      {
        id: 'var-' + randomId().slice(0, 6),
        option: newVarOpt.trim(),
        dimensions: newVarDim.trim() || product!.dimensions,
        sku: newVarSku.trim(),
        piecesPerCarton: newVarPcs.trim() || '200',
        price: parseEuroInput(newVarPrice, product!.price),
        available: true,
      },
    ]
    setVariants(nextVars)
    patchProduct({ variants: nextVars })
    setAddingVariant(false)
    setNewVarOpt('')
    setNewVarDim('')
    setNewVarSku('')
    announce(`Added variant ${newVarOpt.trim()}.`)
  }

  const pageTitle =
    tab === 'media'
      ? 'Product photos & variants'
      : tab === 'visibility'
        ? 'Visibility & availability'
        : product.name

  const pageSubtitle =
    tab === 'media'
      ? 'Choose the cover image and maintain the packaging options available to buyers.'
      : tab === 'visibility'
        ? `${product.name} · Preview an availability change before saving it.`
        : 'Edit the saved catalog record or prepare a price change.'

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">CATALOG / PRODUCTS / {product.number}</div>
          <h1>{pageTitle}</h1>
          <p className="adm-page-sub">{pageSubtitle}</p>
        </div>
        <div className="adm-head-actions">
          {product.active !== false && (
            <Link to={`/product/${encodeURIComponent(product.slug)}`} className="adm-btn adm-btn-soft">
              View in storefront <ExternalLink size={14} />
            </Link>
          )}
          <Link to="/admin/products" className="adm-btn adm-btn-outline">
            <ArrowLeft size={15} /> Back to catalog
          </Link>
        </div>
      </div>

      <div className="adm-subtabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'details'}
          className={'adm-subtab' + (tab === 'details' ? ' is-active' : '')}
          onClick={() => setSearchParams({})}
        >
          Product details
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'media'}
          className={'adm-subtab' + (tab === 'media' ? ' is-active' : '')}
          onClick={() => setSearchParams({ tab: 'media' })}
        >
          Photos &amp; variants
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'visibility'}
          className={'adm-subtab' + (tab === 'visibility' ? ' is-active' : '')}
          onClick={() => setSearchParams({ tab: 'visibility' })}
        >
          Visibility &amp; availability
        </button>
      </div>

      {tab === 'details' && (
        <div className="adm-detail-grid">
          <form className="adm-card" onSubmit={saveDetails}>
            <h2>Product details</h2>
            <div className="adm-form-grid">
              <label className="adm-field adm-span-2">
                <span>Product name</span>
                <input type="text" value={name} onChange={e => setName(e.target.value)} />
              </label>

              <label className="adm-field">
                <span>Item number / SKU</span>
                <input type="text" value={sku} onChange={e => setSku(e.target.value)} />
              </label>

              <label className="adm-field">
                <span>Category</span>
                <select value={catPath} onChange={e => setCatPath(e.target.value)}>
                  {categoryChoices.map(path => (
                    <option key={path} value={path}>
                      {path}
                    </option>
                  ))}
                </select>
              </label>

              <label className="adm-field">
                <span>Material</span>
                <input type="text" value={material} onChange={e => setMaterial(e.target.value)} />
              </label>

              <label className="adm-field">
                <span>Dimensions</span>
                <input type="text" value={dimensions} onChange={e => setDimensions(e.target.value)} />
              </label>

              <label className="adm-field">
                <span>Packaging unit</span>
                <input type="text" value={packUnit} onChange={e => setPackUnit(e.target.value)} />
              </label>

              <label className="adm-field">
                <span>{hasPriceChange ? 'New price per carton' : 'Price per carton'}</span>
                <input type="text" value={priceStr} onChange={e => setPriceStr(e.target.value)} />
              </label>

              <label className="adm-field adm-span-2">
                <span>Description &amp; product information</span>
                <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} />
              </label>
            </div>

            <div className="adm-form-footer">
              {hasPriceChange ? (
                <span className="adm-pill is-amber">Unsaved price change</span>
              ) : hasDetailChanges ? (
                <span className="adm-pill is-amber">Unsaved changes</span>
              ) : (
                <span className="adm-pill is-green">Saved in catalog</span>
              )}
              <button type="submit" className="adm-btn adm-btn-primary">
                <Check size={15} /> Save changes
              </button>
            </div>
          </form>

          <aside className="adm-detail-side">
            <section className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>Customer listing</h2>
                  <p>{product.active !== false ? 'Currently published' : 'Currently hidden (inactive)'}</p>
                </div>
              </div>

              <div className="adm-listing-preview-img">
                <img src={gallery[0]?.url || productImageSrc(product.photo)} alt={product.name} />
              </div>

              <div className="adm-listing-preview-meta">
                <strong>{name || product.name}</strong>
                <div className="adm-cell-muted">
                  {sku || product.number} · {packUnit || product.contents}
                </div>
                <div className="adm-listing-price-row">
                  <span className="adm-preview-price">{money(product.price)}</span>
                  <span className={'adm-pill ' + (product.available ? 'is-green' : 'is-red')}>
                    {product.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>

              {hasPriceChange && (
                <div className="adm-callout is-blue" style={{ marginTop: '14px' }}>
                  <Info size={16} />
                  <div>
                    <strong>Price preview</strong>
                    <p>
                      Saving this edit changes the carton price from {money(product.price)} to {money(draftPriceCents)}.
                    </p>
                  </div>
                </div>
              )}
            </section>
          </aside>
        </div>
      )}

      {tab === 'media' && (
        <div className="adm-page-stack">
          <div className="adm-two-col">
            <section className="adm-card">
              <h2>Product gallery</h2>
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={handleGalleryUpload} />
              <div className="adm-gallery-grid">
                {gallery.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={'adm-gallery-tile' + (selectedIdx === idx ? ' is-selected' : '')}
                    onClick={() => setSelectedIdx(idx)}
                  >
                    <img src={img.url} alt={img.caption} />
                    {idx === 0 && <span className="adm-pill is-blue adm-cover-tag">Cover photo</span>}
                  </button>
                ))}
                <button type="button" className="adm-upload-tile" onClick={() => fileRef.current?.click()}>
                  <Upload size={18} />
                  <strong>Add photo</strong>
                  <span>Choose a file</span>
                </button>
              </div>
            </section>

            <section className="adm-card">
              <h2>Selected image</h2>
              <label className="adm-field">
                <span>Image description</span>
                <input
                  type="text"
                  value={gallery[selectedIdx]?.caption ?? ''}
                  onChange={e => {
                    const next = gallery.map((g, i) => (i === selectedIdx ? { ...g, caption: e.target.value } : g))
                    setGallery(next)
                    patchProduct({ gallery: next })
                  }}
                />
              </label>
              <dl className="adm-kv-list" style={{ marginTop: '14px' }}>
                <div>
                  <dt>Linked product</dt>
                  <dd>
                    {product.number} · {product.name}
                  </dd>
                </div>
                <div>
                  <dt>Gallery position</dt>
                  <dd>
                    {selectedIdx + 1} of {gallery.length}
                  </dd>
                </div>
                <div>
                  <dt>Usage</dt>
                  <dd>{selectedIdx === 0 ? 'Catalog cover and detail page' : 'Detail page gallery'}</dd>
                </div>
              </dl>
              <button
                type="button"
                className="adm-btn adm-btn-outline"
                style={{ marginTop: '14px' }}
                onClick={() => fileRef.current?.click()}
              >
                <Upload size={14} /> Replace image
              </button>
            </section>
          </div>

          <section className="adm-card">
            <div className="adm-card-head">
              <h2>Variant options</h2>
              <button type="button" className="adm-text-action" onClick={() => setAddingVariant(v => !v)}>
                + Add variant
              </button>
            </div>

            {addingVariant && (
              <form className="adm-variant-form" onSubmit={addVariant}>
                <input placeholder="Option (e.g. Large)" value={newVarOpt} onChange={e => setNewVarOpt(e.target.value)} required />
                <input placeholder="Dimensions (e.g. 180 × 180 × 90 mm)" value={newVarDim} onChange={e => setNewVarDim(e.target.value)} />
                <input placeholder="SKU (e.g. BX-180)" value={newVarSku} onChange={e => setNewVarSku(e.target.value)} required />
                <input placeholder="Pieces / carton" value={newVarPcs} onChange={e => setNewVarPcs(e.target.value)} />
                <input placeholder="Price (€56.00)" value={newVarPrice} onChange={e => setNewVarPrice(e.target.value)} />
                <button type="submit" className="adm-btn adm-btn-primary">Save</button>
              </form>
            )}

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Option</th>
                    <th>Dimensions</th>
                    <th>SKU</th>
                    <th>Pieces / carton</th>
                    <th className="is-right">Price / carton</th>
                    <th>Orderability</th>
                  </tr>
                </thead>
                <tbody>
                  {variants.map(v => (
                    <tr key={v.id}>
                      <td className="adm-cell-strong">{v.option}</td>
                      <td>{v.dimensions}</td>
                      <td>{v.sku}</td>
                      <td>{v.piecesPerCarton}</td>
                      <td className="is-right adm-cell-strong">{money(v.price)}</td>
                      <td>
                        <button
                          type="button"
                          className={'adm-pill-btn ' + (v.available ? 'is-green' : 'is-red')}
                          onClick={() => {
                            const nextVars = variants.map(x => (x.id === v.id ? { ...x, available: !x.available } : x))
                            setVariants(nextVars)
                            patchProduct({ variants: nextVars })
                          }}
                        >
                          {v.available ? 'Available' : 'Unavailable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'visibility' && (
        <div className="adm-page-stack">
          <div className="adm-two-col">
            <section className="adm-card">
              <h2>Catalog settings</h2>
              <div className="adm-toggle-list">
                <div className="adm-toggle-row">
                  <div>
                    <strong>Active in the catalog</strong>
                    <p>The listing appears in guest browsing, search and its category.</p>
                  </div>
                  <label className="adm-switch">
                    <input type="checkbox" checked={activeToggle} onChange={e => setActiveToggle(e.target.checked)} />
                    <span className="adm-switch-track" />
                  </label>
                </div>

                <div className="adm-toggle-row">
                  <div>
                    <strong>Available to order</strong>
                    <p>
                      {availableToggle
                        ? 'Customers can add cartons to their basket and reorder.'
                        : 'Customers see “Unavailable”. Adding or reordering this item is blocked.'}
                    </p>
                  </div>
                  <label className="adm-switch">
                    <input type="checkbox" checked={availableToggle} onChange={e => setAvailableToggle(e.target.checked)} />
                    <span className="adm-switch-track" />
                  </label>
                </div>
              </div>

              <div className="adm-form-footer" style={{ justifyContent: 'flex-start', gap: '12px' }}>
                <button type="button" className="adm-btn adm-btn-primary" onClick={saveVisibility}>
                  <Check size={15} /> Save availability
                </button>
                {hasVisibilityChange && <span className="adm-pill is-amber">Unsaved change</span>}
              </div>
            </section>

            <section className="adm-card">
              <h2>Storefront preview</h2>
              <div className="adm-store-preview-card">
                <img src={gallery[0]?.url || productImageSrc(product.photo)} alt={product.name} />
                <div>
                  <strong>{product.name}</strong>
                  <div className="adm-cell-muted">{product.contents}</div>
                  <div className="adm-preview-price" style={{ marginBlock: '6px' }}>{money(product.price)}</div>
                  <span className={'adm-pill ' + (!activeToggle ? 'is-grey' : availableToggle ? 'is-green' : 'is-red')}>
                    {!activeToggle ? 'Hidden in catalog' : availableToggle ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={!activeToggle || !availableToggle}
                className="adm-btn adm-btn-block adm-preview-cta"
              >
                {!activeToggle ? 'Hidden from storefront' : availableToggle ? 'Add to cart' : 'Unavailable to order'}
              </button>
            </section>
          </div>

          <section className="adm-card">
            <h2>What the customer sees</h2>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Catalog setting</th>
                    <th>Order setting</th>
                    <th>Guest browsing</th>
                    <th>Business checkout</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Active</td>
                    <td>Available</td>
                    <td>Listing and price visible</td>
                    <td>Sign-in required to place the order</td>
                  </tr>
                  <tr>
                    <td>Active</td>
                    <td>Unavailable</td>
                    <td>Listing and price visible</td>
                    <td>Add to cart and reorder blocked</td>
                  </tr>
                  <tr>
                    <td>Inactive</td>
                    <td>Either setting</td>
                    <td>Product hidden</td>
                    <td>Product cannot be ordered</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="adm-cell-muted" style={{ marginTop: '12px' }}>
              Customers see availability only. Exact stock quantities stay off the storefront.
            </p>
          </section>
        </div>
      )}
    </div>
  )
}

export function CategoriesPage() {
  const { state, update, announce } = useStore()
  const { allProducts, liveCategories } = useLiveCatalog()
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'cat-packaging': true,
    'cat-takeaway-boxes': true,
  })
  const [selectedId, setSelectedId] = useState('cat-burger-boxes')

  const selected = liveCategories.find(c => c.id === selectedId) ?? liveCategories[0]
  const [editName, setEditName] = useState(selected?.name ?? '')
  const [editParentId, setEditParentId] = useState<string>(selected?.parentId ?? '')
  const [editPosition, setEditPosition] = useState<number>(selected?.position ?? 1)

  function selectNode(node: AdminCategoryNode) {
    setSelectedId(node.id)
    setEditName(node.name)
    setEditParentId(node.parentId ?? '')
    setEditPosition(node.position)
  }

  function toggleExpand(id: string) {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const childrenOf = (parentId: string | null) =>
    liveCategories
      .filter(c => c.parentId === parentId)
      .sort((a, b) => a.position - b.position)

  const matchesSearch = (node: AdminCategoryNode): boolean => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    if (node.name.toLowerCase().includes(q)) return true
    return childrenOf(node.id).some(child => matchesSearch(child))
  }

  const parentCandidates = liveCategories.filter(c => c.id !== selected?.id)
  const siblingCount = Math.max(1, liveCategories.filter(c => (c.parentId ?? '') === editParentId).length)
  const assignedProduct = allProducts.find(
    p =>
      p.categoryPath.toLowerCase().includes(selected?.name.toLowerCase() ?? '') ||
      p.category.toLowerCase() === (selected?.storefrontCategory ?? selected?.name ?? '').toLowerCase(),
  )

  function saveCategoryChanges(e: FormEvent) {
    e.preventDefault()
    if (!selected || !editName.trim()) return
    const nextParent = editParentId ? liveCategories.find(c => c.id === editParentId) : undefined
    const nextCats = liveCategories.map(c =>
      c.id === selected.id
        ? {
            ...c,
            name: editName.trim(),
            parentId: editParentId || null,
            departmentId: nextParent?.departmentId ?? c.departmentId,
            position: editPosition,
          }
        : c,
    )
    update(prev => ({ ...prev, adminCategories: nextCats }))
    announce(`Updated category "${editName.trim()}".`)
  }

  function renderTree(parentId: string | null, depth = 0) {
    const nodes = childrenOf(parentId).filter(matchesSearch)
    return nodes.map(node => {
      const kids = childrenOf(node.id)
      const isExp = Boolean(expanded[node.id] || search.trim())
      const isSelected = selected?.id === node.id
      return (
        <div key={node.id} className="adm-tree-branch">
          <div
            className={'adm-tree-row' + (isSelected ? ' is-selected' : '')}
            style={{ paddingLeft: `${12 + depth * 22}px` }}
          >
            {kids.length > 0 ? (
              <button
                type="button"
                className="adm-tree-exp"
                aria-label={(isExp ? 'Collapse ' : 'Expand ') + node.name}
                onClick={() => toggleExpand(node.id)}
              >
                {isExp ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
            ) : (
              <span className="adm-tree-leaf-dash" aria-hidden="true">
                {depth > 0 ? '—' : ''}
              </span>
            )}
            <button type="button" className="adm-tree-label" onClick={() => selectNode(node)}>
              {node.name}
            </button>
          </div>
          {kids.length > 0 && isExp && <div>{renderTree(node.id, depth + 1)}</div>}
        </div>
      )
    })
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">CATALOG / CATEGORIES</div>
          <h1>Categories &amp; subcategories</h1>
          <p className="adm-page-sub">Organise packaging, foodservice and hygiene products in the storefront navigation.</p>
        </div>
        <Link to="/admin/categories/new" className="adm-btn adm-btn-primary">
          <Plus size={15} /> Add category
        </Link>
      </div>

      <div className="adm-two-col">
        <section className="adm-card">
          <h2>Category tree</h2>
          <div className="adm-input-icon" style={{ marginBottom: '14px' }}>
            <Search size={15} />
            <input
              type="search"
              placeholder="Find a category"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="adm-tree-box" role="tree" aria-label="Storefront category hierarchy">
            {renderTree(null)}
          </div>
        </section>

        <section className="adm-card">
          <h2>Edit subcategory</h2>
          {selected && (
            <form onSubmit={saveCategoryChanges} className="adm-page-stack">
              <div>
                <div className="adm-meta-label">SELECTED PATH</div>
                <div className="adm-cell-strong">{buildCategoryPath(selected, liveCategories)}</div>
              </div>

              <label className="adm-field">
                <span>Name</span>
                <input type="text" value={editName} onChange={e => setEditName(e.target.value)} required />
              </label>

              <label className="adm-field">
                <span>Parent category</span>
                <select value={editParentId} onChange={e => setEditParentId(e.target.value)}>
                  <option value="">Storefront root (department)</option>
                  {parentCandidates.map(c => (
                    <option key={c.id} value={c.id}>
                      {buildCategoryPath(c, liveCategories)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="adm-field">
                <span>Position among siblings</span>
                <select value={editPosition} onChange={e => setEditPosition(Number(e.target.value))}>
                  {Array.from({ length: Math.max(4, siblingCount + 1) }, (_, i) => i + 1).map(pos => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </label>

              {assignedProduct && (
                <div>
                  <div className="adm-meta-label">ASSIGNED PRODUCT</div>
                  <Link to={`/admin/products/${encodeURIComponent(assignedProduct.id)}`} className="adm-assigned-card">
                    <img src={productImageSrc(assignedProduct.photo)} alt={assignedProduct.name} width={38} height={38} />
                    <div>
                      <strong>{assignedProduct.name}</strong>
                      <div className="adm-cell-muted">
                        {assignedProduct.number} · {assignedProduct.contents}
                      </div>
                    </div>
                  </Link>
                </div>
              )}

              <div className="adm-form-footer">
                <Link to={`/admin/categories/new?parent=${encodeURIComponent(selected.id)}`} className="adm-btn adm-btn-outline">
                  + Add subcategory
                </Link>
                <button type="submit" className="adm-btn adm-btn-primary">
                  <Check size={15} /> Save changes
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}

export function CreateCategory() {
  const { state, update, announce } = useStore()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const liveCategories = getEffectiveCategories(state)

  const initialParent = searchParams.get('parent') ?? 'cat-takeaway-boxes'
  const [displayName, setDisplayName] = useState('Noodle boxes')
  const [parentId, setParentId] = useState(initialParent)
  const [position, setPosition] = useState(3)

  const parentNode = liveCategories.find(c => c.id === parentId)
  const parentChain = useMemo(() => {
    if (!parentNode) return []
    const chain: AdminCategoryNode[] = [parentNode]
    let cur = parentNode
    let guard = 0
    while (cur.parentId && guard < 10) {
      const up = liveCategories.find(c => c.id === cur.parentId)
      if (!up) break
      chain.unshift(up)
      cur = up
      guard++
    }
    return chain
  }, [parentNode, liveCategories])

  function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!displayName.trim()) return
    const deptId = parentNode?.departmentId ?? departments[0].id
    const newNode: AdminCategoryNode = {
      id: 'cat-' + randomId().slice(0, 6).toLowerCase(),
      name: displayName.trim(),
      departmentId: deptId,
      parentId: parentId || null,
      position,
      storefrontCategory: displayName.trim(),
    }
    update(prev => ({
      ...prev,
      adminCategories: [...liveCategories, newNode],
    }))
    announce(`Created category "${newNode.name}" in storefront navigation.`)
    navigate('/admin/categories')
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-breadcrumb">CATALOG / CATEGORIES</div>
          <h1>Create a category</h1>
          <p className="adm-page-sub">Choose a parent to create a subcategory, or choose Storefront root for a department.</p>
        </div>
        <Link to="/admin/categories" className="adm-btn adm-btn-outline">
          <ArrowLeft size={15} /> Category tree
        </Link>
      </div>

      <div className="adm-detail-grid">
        <form className="adm-card" onSubmit={handleCreate}>
          <h2>Category details</h2>

          <div className="adm-page-stack">
            <label className="adm-field">
              <span>Display name</span>
              <input type="text" value={displayName} onChange={e => setDisplayName(e.target.value)} required />
            </label>

            <label className="adm-field">
              <span>Parent category</span>
              <select value={parentId} onChange={e => setParentId(e.target.value)}>
                <option value="">Storefront root (department)</option>
                {liveCategories.map(c => (
                  <option key={c.id} value={c.id}>
                    {buildCategoryPath(c, liveCategories)}
                  </option>
                ))}
              </select>
            </label>

            <label className="adm-field" style={{ maxWidth: '240px' }}>
              <span>Position among siblings</span>
              <select value={position} onChange={e => setPosition(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6].map(n => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="adm-form-footer" style={{ marginTop: '24px' }}>
            <Link to="/admin/categories" className="adm-btn adm-btn-outline">
              Cancel
            </Link>
            <button type="submit" className="adm-btn adm-btn-primary">
              <Plus size={15} /> Create category
            </button>
          </div>
        </form>

        <aside className="adm-detail-side">
          <section className="adm-card">
            <div className="adm-card-head">
              <div>
                <h2>Storefront path</h2>
                <p>Preview of the new category in the customer menu.</p>
              </div>
            </div>

            <div className="adm-path-preview">
              <div className="adm-path-node">
                <span className="adm-path-ico"><LayoutGrid size={14} /></span>
                <span>All categories</span>
              </div>
              {parentChain.map((node, idx) => (
                <div className="adm-path-node" key={node.id} style={{ marginLeft: `${(idx + 1) * 20}px` }}>
                  <span className="adm-path-ico">
                    {idx === 0 ? <Package size={14} /> : <Layers size={14} />}
                  </span>
                  <span>{node.name}</span>
                </div>
              ))}
              <div className="adm-path-node is-new" style={{ marginLeft: `${(parentChain.length + 1) * 20}px` }}>
                <span className="adm-path-ico is-blue"><FolderTree size={14} /></span>
                <strong>{displayName.trim() || 'New category'}</strong>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div className="adm-info-bar">
        <Info size={16} />
        <div>
          <strong>Product assignment</strong>
          <p>After creating the category, staff can select it from a product’s category field.</p>
        </div>
      </div>
    </div>
  )
}
