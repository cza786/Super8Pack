import {useEffect,useRef,useState} from 'react'
import {Link,useLocation,useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {ArrowLeft,ArrowRight,ChevronDown,SlidersHorizontal,X,Zap} from 'lucide-react'
import {catalogScope,departments,facetKeys,filterValue,labels,results,shopLink,ui,withoutFilters,type Product} from './catalog'
import {AddButton,BrandsAndCategoriesSection,Breadcrumbs,Drawer,Empty,Favorite,FeaturedCategories,HeroSection,HotDealsSection,Price,ProductCard,ProductListRow,ProductPhoto,ProductTable,Quantity,RelatedInfoSection,Stock} from './components'
import {history} from './model'
import {useLiveCatalog,useStore} from './store'

export function Home({categoriesOpen}:{categoriesOpen:boolean}){
  const {state}=useStore()
  const {liveProducts}=useLiveCatalog()
  const [activeDept,setActiveDept]=useState('')
  const shelfRef=useRef<HTMLDivElement>(null)
  const counts=new Map<string,number>()
  for(const order of [...state.orders,...history]) for(const line of order.lines) counts.set(line.id,(counts.get(line.id)??0)+line.quantity)
  const frequent=liveProducts.filter(item=>counts.has(item.id)).sort((a,b)=>counts.get(b.id)!-counts.get(a.id)!).slice(0,10)
  const featuredSkus=['BX-150','BW-750','CP-300','BG-250','001PB','196040','043','390H','647','100IP']
  const defaultPopular=featuredSkus.map(num=>liveProducts.find(item=>item.number===num)).filter((item):item is typeof liveProducts[number]=>Boolean(item))
  const showcaseItems=activeDept
    ? liveProducts.filter(item=>item.department===activeDept&&item.available).slice(0,10)
    : (state.company&&frequent.length>=5?frequent:defaultPopular)

  function scrollShelf(dir:'left'|'right'){
    const el=shelfRef.current
    if(!el) return
    const step=Math.max(240,el.clientWidth*0.75)
    if(dir==='right'){
      const atEnd=el.scrollLeft+el.clientWidth>=el.scrollWidth-12
      el.scrollTo({left:atEnd?0:el.scrollLeft+step,behavior:'smooth'})
    }else{
      const atStart=el.scrollLeft<=12
      el.scrollTo({left:atStart?el.scrollWidth:Math.max(0,el.scrollLeft-step),behavior:'smooth'})
    }
    requestAnimationFrame(()=>window.lazySizes?.loader?.checkElems?.())
    setTimeout(()=>window.lazySizes?.loader?.checkElems?.(),260)
  }

  return <>
    <HeroSection categoriesOpen={categoriesOpen}/>
    <div className="wrap home-content"><h1 className="sr-only">SUPER 8 PACK wholesale storefront</h1>
      <FeaturedCategories/>
      <section className="home-products home-showcase" aria-labelledby="home-showcase-heading">
        <div className="home-showcase-head">
          <h2 id="home-showcase-heading">{state.company?'Frequently ordered':'Popular packaging'}</h2>
          <div className="home-showcase-tabs" role="tablist" aria-label="Filter showcased products by department">
            <button type="button" role="tab" aria-selected={activeDept===''} className={activeDept===''?'active':''} onClick={()=>{setActiveDept('');shelfRef.current?.scrollTo({left:0})}}>All</button>
            {departments.map(dept=>(
              <button key={dept.id} type="button" role="tab" aria-selected={activeDept===dept.id} className={activeDept===dept.id?'active':''} onClick={()=>{setActiveDept(dept.id);shelfRef.current?.scrollTo({left:0})}}>{dept.name}</button>
            ))}
          </div>
        </div>
        <div className="home-showcase-carousel">
          <button type="button" className="shelf-arrow prev" aria-label="Previous products" onClick={()=>scrollShelf('left')}><ArrowLeft size={18}/></button>
          <div ref={shelfRef} className="home-grid" onScroll={()=>window.lazySizes?.loader?.checkElems?.()}>
            {showcaseItems.map(item=><ProductCard key={item.id} item={item}/>)}
          </div>
          <button type="button" className="shelf-arrow next" aria-label="Next products" onClick={()=>scrollShelf('right')}><ArrowRight size={18}/></button>
        </div>
      </section>
      <HotDealsSection/>
      <BrandsAndCategoriesSection/>
      <RelatedInfoSection/>
    </div>
  </>
}
function Filters({scope,query,change}:{scope:Product[];query:URLSearchParams;change:(query:URLSearchParams)=>void}) {
  const [collapsed,setCollapsed]=useState<Record<string,boolean>>({})
  const priced=scope.filter(item=>item.price>0)
  const boundsMin=priced.length?Math.floor(Math.min(...priced.map(item=>item.price))/100):0
  const boundsMax=priced.length?Math.max(boundsMin+1,Math.ceil(Math.max(...priced.map(item=>item.price))/100)):500
  const rawMin=query.get('min')
  const rawMax=query.get('max')
  const parsedMin=rawMin!==null&&Number.isFinite(Number(rawMin))?Math.max(boundsMin,Math.min(boundsMax,Number(rawMin))):boundsMin
  const parsedMax=rawMax!==null&&Number.isFinite(Number(rawMax))?Math.max(boundsMin,Math.min(boundsMax,Number(rawMax))):boundsMax
  const sliderMin=Math.min(parsedMin,parsedMax)
  const sliderMax=Math.max(parsedMin,parsedMax)
  const span=Math.max(1,boundsMax-boundsMin)
  const leftPct=((sliderMin-boundsMin)/span)*100
  const rightPct=((sliderMax-boundsMin)/span)*100
  const hasActiveFilters=[...query.keys()].some(key=>key in labels)

  function toggleSection(key:string){
    setCollapsed(prev=>({...prev,[key]:!prev[key]}))
  }
  function updateMin(val:number){
    const next=new URLSearchParams(query)
    const clamped=Math.max(boundsMin,Math.min(sliderMax,val))
    if(clamped<=boundsMin) next.delete('min')
    else next.set('min',String(clamped))
    change(next)
  }
  function updateMax(val:number){
    const next=new URLSearchParams(query)
    const clamped=Math.min(boundsMax,Math.max(sliderMin,val))
    if(clamped>=boundsMax) next.delete('max')
    else next.set('max',String(clamped))
    change(next)
  }

  return <div className="filter-fields">{facetKeys.map(key=>{
    const label=labels[key]
    const options=[...new Set([...scope.map(item=>filterValue(item,key)).filter(Boolean),...query.getAll(key)])].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))
    if(!options.length) return null
    const isClosed=Boolean(collapsed[key])
    return <fieldset key={key} className={'filter-group'+(isClosed?' is-collapsed':'')}>
      <button type="button" className="filter-group-toggle" aria-expanded={!isClosed} onClick={()=>toggleSection(key)}>
        <span>{label}</span>
        <ChevronDown size={16} aria-hidden="true"/>
      </button>
      {!isClosed&&<div className="filter-options">{options.map(option=><label className="check" key={option}><input type="checkbox" checked={query.getAll(key).includes(option)} onChange={event=>{
        const next=new URLSearchParams(query)
        if(event.target.checked)next.append(key,option)
        else next.delete(key,option)
        change(next)
      }}/>{option}</label>)}</div>}
    </fieldset>
  })}
  {!!scope.length&&<fieldset className={'filter-group filter-price-group'+(collapsed.price?' is-collapsed':'')}>
    <button type="button" className="filter-group-toggle" aria-expanded={!collapsed.price} onClick={()=>toggleSection('price')}>
      <span>Price</span>
      <ChevronDown size={16} aria-hidden="true"/>
    </button>
    {!collapsed.price&&<div className="price-filter-body">
      <div className="price-inputs-row">
        <label className="price-input-box">
          <span className="price-currency" aria-hidden="true">€</span>
          <input
            aria-label="Minimum net price in EUR"
            type="number"
            step="1"
            min={boundsMin}
            max={sliderMax}
            value={rawMin!==null?rawMin:sliderMin.toFixed(2)}
            onChange={event=>{
              const v=event.target.value
              const next=new URLSearchParams(query)
              if(v==='') next.delete('min')
              else {
                const n=Number(v)
                if(Number.isFinite(n)) next.set('min',String(Math.max(0,n)))
              }
              change(next)
            }}
          />
        </label>
        <span className="price-to-sep">to</span>
        <label className="price-input-box">
          <span className="price-currency" aria-hidden="true">€</span>
          <input
            aria-label="Maximum net price in EUR"
            type="number"
            step="1"
            min={sliderMin}
            max={boundsMax}
            value={rawMax!==null?rawMax:sliderMax.toFixed(2)}
            onChange={event=>{
              const v=event.target.value
              const next=new URLSearchParams(query)
              if(v==='') next.delete('max')
              else {
                const n=Number(v)
                if(Number.isFinite(n)) next.set('max',String(Math.max(0,n)))
              }
              change(next)
            }}
          />
        </label>
      </div>
      <div className="price-slider-wrap">
        <div className="price-slider-track"/>
        <div className="price-slider-fill" style={{left:`${leftPct}%`,width:`${Math.max(0,rightPct-leftPct)}%`}}/>
        <input
          type="range"
          className="price-range-input"
          aria-label="Minimum price slider"
          min={boundsMin}
          max={boundsMax}
          step="1"
          value={sliderMin}
          style={{zIndex:sliderMin>boundsMax-(boundsMax-boundsMin)*0.1?5:3}}
          onChange={event=>updateMin(Number(event.target.value))}
        />
        <input
          type="range"
          className="price-range-input"
          aria-label="Maximum price slider"
          min={boundsMin}
          max={boundsMax}
          step="1"
          value={sliderMax}
          style={{zIndex:4}}
          onChange={event=>updateMax(Number(event.target.value))}
        />
      </div>
      <div className="filter-reset-row">
        <button
          type="button"
          className="filter-reset-btn"
          onClick={()=>{if(hasActiveFilters) change(withoutFilters(query))}}
        >
          RESET ALL
        </button>
      </div>
    </div>}
  </fieldset>}</div>
}
type ViewMode='grid-2'|'grid-3'|'grid-4'|'list'|'table'
function ViewIcon({mode}:{mode:ViewMode}){
  if(mode==='grid-2') return <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="2.6"/><circle cx="13" cy="5" r="2.6"/><circle cx="5" cy="13" r="2.6"/><circle cx="13" cy="13" r="2.6"/></svg>
  if(mode==='grid-3') return <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><circle cx="3.5" cy="3.5" r="1.8"/><circle cx="9" cy="3.5" r="1.8"/><circle cx="14.5" cy="3.5" r="1.8"/><circle cx="3.5" cy="9" r="1.8"/><circle cx="9" cy="9" r="1.8"/><circle cx="14.5" cy="9" r="1.8"/><circle cx="3.5" cy="14.5" r="1.8"/><circle cx="9" cy="14.5" r="1.8"/><circle cx="14.5" cy="14.5" r="1.8"/></svg>
  if(mode==='grid-4') return <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">{[2.6,6.9,11.1,15.4].flatMap(y=>[2.6,6.9,11.1,15.4].map(x=><circle key={`${x}-${y}`} cx={x} cy={y} r="1.25"/>))}</svg>
  if(mode==='list') return <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><circle cx="2.5" cy="4" r="1.4"/><rect x="6" y="3.1" width="10.5" height="1.8" rx=".9"/><circle cx="2.5" cy="9" r="1.4"/><rect x="6" y="8.1" width="10.5" height="1.8" rx=".9"/><circle cx="2.5" cy="14" r="1.4"/><rect x="6" y="13.1" width="10.5" height="1.8" rx=".9"/></svg>
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="2" y="2.5" width="14" height="13" rx="1.8"/><line x1="2" y1="7" x2="16" y2="7"/><line x1="2" y1="11.2" x2="16" y2="11.2"/><line x1="6.8" y1="2.5" x2="6.8" y2="15.5"/><line x1="11.4" y1="2.5" x2="11.4" y2="15.5"/></svg>
}
const viewOptions:{mode:ViewMode;label:string}[]=[
  {mode:'grid-2',label:'2-column grid view'},
  {mode:'grid-3',label:'3-column grid view'},
  {mode:'grid-4',label:'4-column grid view'},
  {mode:'list',label:'List view'},
  {mode:'table',label:'Table view'},
]
const PAGE_SIZE=48
export function Shop() {
  const {liveProducts,liveCategories}=useLiveCatalog()
  const [query,setQuery]=useSearchParams()
  const [pending,setPending]=useState<URLSearchParams|null>(null)
  const [shown,setShown]=useState(PAGE_SIZE)
  const [viewMode,setViewMode]=useState<ViewMode>(()=>window.matchMedia('(max-width:720px)').matches?'grid-2':'table')
  const filterTrigger=useRef<HTMLButtonElement>(null)
  const searchKey=query.toString()
  useEffect(()=>{setShown(PAGE_SIZE)},[searchKey])
  useEffect(()=>{requestAnimationFrame(()=>window.lazySizes?.loader?.checkElems?.())},[viewMode,shown])
  const scope=catalogScope(query,liveProducts)
  const listing=results(scope,query)
  const visible=listing.slice(0,shown)
  const dept=departments.find(item=>item.id===query.get('department'))
  const category=query.get('category')
  const search=query.get('q')
  const title=search?'Search results for “'+search+'”':category??dept?.name??'All products'
  const chips=[...query.entries()].filter(([key])=>key in labels)
  const clear=()=>setQuery(withoutFilters(query),{replace:true,preventScrollReset:true})
  const apply=(next:URLSearchParams)=>setQuery(next,{replace:true,preventScrollReset:true})
  const pendingCount=pending?results(scope,pending).length:0
  const deptCategoryChips=dept?Array.from(new Set([
    ...dept.groups.flatMap(([, ...categories])=>categories),
    ...liveCategories.filter(c=>c.departmentId===dept.id&&c.parentId!==null).map(c=>c.storefrontCategory||c.name),
  ])):[]
  function closeFilters(){setPending(null);requestAnimationFrame(()=>filterTrigger.current?.focus())}
  return <div className="wrap page">
    <Breadcrumbs items={[{title:ui.shop,to:dept||category||search?'/shop':undefined},...(dept?[{title:dept.name,to:category?shopLink(dept.id):undefined}]:[]),...(category?[{title:category}]:[])]}/>
    <h1>{title}</h1>
    {dept&&<div className="category-chips">{deptCategoryChips.map(name=><Link key={name} to={shopLink(dept.id,name)} aria-current={name===category?'page':undefined}>{name}</Link>)}</div>}
    <div className="catalog-layout">
      <aside className="filters"><div className="filter-title"><h2>Filters</h2>{!!chips.length&&<button className="text-button" onClick={clear}>{ui.clear}</button>}</div><Filters scope={scope} query={query} change={apply}/></aside>
      <section className="listing" aria-label="Products">
        <div className="results-bar">
          <div className="results-bar-left">
            <div className="view-switcher" role="group" aria-label="Product layout view">
              {viewOptions.map(({mode,label})=>(
                <button
                  key={mode}
                  type="button"
                  className={'view-btn'+(viewMode===mode?' is-active':'')}
                  aria-label={label}
                  aria-pressed={viewMode===mode}
                  title={label}
                  onClick={()=>setViewMode(mode)}
                >
                  <ViewIcon mode={mode}/>
                </button>
              ))}
            </div>
            <span className="results-count" aria-live="polite">{listing.length} {listing.length===1?'product':'products'}</span>
          </div>
          <div className="results-bar-right">
            <button ref={filterTrigger} className="button secondary mobile-filter" onClick={()=>setPending(new URLSearchParams(query))}><SlidersHorizontal size={17}/>{ui.filter}{chips.length?' ('+chips.length+')':''}</button>
            <label className="sort"><span className="sr-only">{ui.sort}</span><select aria-label="Sort products" value={query.get('sort')??''} onChange={event=>{
              const next=new URLSearchParams(query);if(event.target.value)next.set('sort',event.target.value);else next.delete('sort');apply(next)
            }}>
              <option value="">Default</option>
              <option value="name">Name (A - Z)</option>
              <option value="name-desc">Name (Z - A)</option>
              <option value="low">Price (Low &gt; High)</option>
              <option value="high">Price (High &gt; Low)</option>
              <option value="model-asc">Model (A - Z)</option>
              <option value="model-desc">Model (Z - A)</option>
            </select></label>
          </div>
        </div>
        {!!chips.length&&<div className="chips">{chips.map(([key,value])=><button key={key+value} onClick={()=>{const next=new URLSearchParams(query);next.delete(key,value);apply(next)}} aria-label={'Remove '+labels[key]+' '+value}>{labels[key]}: {key==='min'||key==='max'?'€'+value:value}<X size={14}/></button>)}</div>}
        {listing.length?<>
          {viewMode==='table'&&<ProductTable items={visible}/>}
          {viewMode==='list'&&<div className="product-list-view">{visible.map(item=><ProductListRow key={item.id} item={item}/>)}</div>}
          {(viewMode==='grid-2'||viewMode==='grid-3'||viewMode==='grid-4')&&<div className={'product-grid view-'+viewMode}>{visible.map(item=><ProductCard key={item.id} item={item}/>)}</div>}
          {listing.length>visible.length&&<div className="load-more"><span className="muted">Showing {visible.length} of {listing.length} products</span><div><button className="button secondary" onClick={()=>setShown(current=>current+PAGE_SIZE)}>Show {Math.min(PAGE_SIZE,listing.length-visible.length)} more</button><button className="button secondary" onClick={()=>setShown(listing.length)}>Show all</button></div></div>}
        </>:<Empty title="No products found" body="Try a different search or clear your selected filters.">{chips.length?<button className="button primary" onClick={clear}>Clear filters</button>:<Link className="button primary" to="/shop">{ui.browse}</Link>}</Empty>}
      </section>
    </div>
    {pending&&<Drawer title="Filter products" close={closeFilters}><div className="drawer-content"><button className="text-button" onClick={()=>setPending(withoutFilters(pending))}>{ui.clear}</button><Filters scope={scope} query={pending} change={setPending}/></div><div className="drawer-actions"><button className="button primary" onClick={()=>{apply(pending);closeFilters()}}>Show {pendingCount} {pendingCount===1?'product':'products'}</button></div></Drawer>}
  </div>
}
export function ProductPage(){
  const {slug}=useParams()
  const location=useLocation()
  const navigate=useNavigate()
  const {update,closeAddedPopup}=useStore()
  const {liveProducts}=useLiveCatalog()
  const item=liveProducts.find(entry=>entry.slug===slug)
  const [quantity,setQuantity]=useState(1)
  if(!item)return <div className="wrap page"><Empty title="Product not found" body="Browse the catalog to find available products."><Link to="/shop" className="button primary">{ui.browse}</Link></Empty></div>
  const dept=departments.find(entry=>entry.id===item.department)??departments[0]
  const from=location.state?.listing as string|undefined
  function buyNow(){
    if(!item||!item.available||quantity<1) return
    update(previous=>({...previous,cart:{...previous.cart,[item.id]:Math.min(9999,(previous.cart[item.id]??0)+quantity)}}))
    closeAddedPopup()
    navigate('/checkout')
  }
  return <div className="wrap page"><Breadcrumbs items={[{title:ui.shop,to:from?.startsWith('/shop')?from:'/shop'},{title:dept.name,to:shopLink(dept.id)},{title:item.category,to:shopLink(dept.id,item.category)},{title:item.name}]}/>
    <div className="product-detail"><div className="detail-photo"><ProductPhoto item={item}/><Favorite item={item}/></div>
      <section className="detail-info"><span className="muted">Item {item.number}</span><h1>{item.name}</h1><p>{item.contents}</p>{item.description&&<p>{item.description}</p>}<Stock available={item.available}/><div className="detail-price"><Price cents={item.price} unit={item.unit}/></div>
      <div className="detail-buy"><div><span className="field-caption">Cartons</span><Quantity name={item.name} value={quantity} change={setQuantity}/></div><AddButton item={item} quantity={quantity}/><button type="button" className="button buy-now-btn" disabled={!item.available||quantity<1} onClick={buyNow}><Zap size={17}/>Buy Now</button></div>
      <h2>Product details</h2><dl className="specs">{Object.entries(item.attributes).map(([key,value])=><div key={key}><dt>{labels[key]??key}</dt><dd>{value}</dd></div>)}</dl></section></div>
  </div>
}
