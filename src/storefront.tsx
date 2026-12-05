import {useEffect,useRef,useState} from 'react'
import {Link,useLocation,useParams,useSearchParams} from 'react-router-dom'
import {ChevronRight,SlidersHorizontal,Truck,X} from 'lucide-react'
import {catalogScope,departments,facetKeys,filterValue,labels,products,results,shopLink,ui,withoutFilters,type Product} from './catalog'
import {AddButton,Breadcrumbs,DepartmentIcon,Drawer,Empty,Favorite,Price,ProductCard,ProductPhoto,Quantity,Stock} from './components'
import {DELIVERY_MINIMUM,history,money} from './model'
import {useStore} from './store'

export function Home(){
  const {state}=useStore()
  const counts=new Map<string,number>()
  for(const order of [...state.orders,...history]) for(const line of order.lines) counts.set(line.id,(counts.get(line.id)??0)+line.quantity)
  const frequent=products.filter(item=>counts.has(item.id)).sort((a,b)=>counts.get(b.id)!-counts.get(a.id)!).slice(0,3)
  const popular=[
    products.find(item=>item.number==='001PB')??products[0],
    products.find(item=>item.number==='196040')??products[1],
    products.find(item=>item.number==='043')??products[2]
  ]
  return <>
    <div className="wrap home-content"><h1 className="sr-only">SUPER 8 PACK wholesale storefront</h1>

      <section className="home-products"><div className="section-heading"><h2>{state.company?'Frequently ordered':'Popular packaging'}</h2><Link className="inline-link" to={state.company?'/account?tab=Orders':'/shop'}>{state.company?'View orders':'Shop all products'} <ChevronRight size={16}/></Link></div>
      <div className="product-grid home-grid">{(state.company?frequent:popular).map(item=><ProductCard key={item.id} item={item}/>)}</div></section>
      <section><div className="section-heading"><h2>Shop by department</h2></div>
      <div className="departments">{departments.map(dept=><Link to={shopLink(dept.id)} key={dept.id}><span className="dept-icon"><DepartmentIcon name={dept.icon}/></span><span>{dept.name}</span><ChevronRight className="dept-arrow" size={16}/></Link>)}</div></section>
      <div className="home-delivery"><Truck size={21}/><span>Pickup available. Free delivery to eligible addresses on orders from {money(DELIVERY_MINIMUM)} net.</span></div>
    </div>
  </>
}
function Filters({scope,query,change}:{scope:Product[];query:URLSearchParams;change:(query:URLSearchParams)=>void}) {
  return <div className="filter-fields">{facetKeys.map(key=>{
    const label=labels[key]
    const options=[...new Set([...scope.map(item=>filterValue(item,key)).filter(Boolean),...query.getAll(key)])].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))
    if(!options.length) return null
    return <fieldset key={key}><legend>{label}</legend><div className="filter-options">{options.map(option=><label className="check" key={option}><input type="checkbox" checked={query.getAll(key).includes(option)} onChange={event=>{
      const next=new URLSearchParams(query)
      if(event.target.checked)next.append(key,option)
      else next.delete(key,option)
      change(next)
    }}/>{option}</label>)}</div></fieldset>
  })}
  {!!scope.length&&<fieldset><legend>Net price range</legend><div className="range">{['min','max'].map(key=><label key={key}>{key==='min'?'Min €':'Max €'}<input aria-label={labels[key]} type="number" step="0.01" min="0" value={query.get(key)??''} onChange={event=>{
    const next=new URLSearchParams(query);const value=event.target.value
    if(value) next.set(key,value);else next.delete(key)
    change(next)
  }}/></label>)}</div></fieldset>}</div>
}
const PAGE_SIZE=48
export function Shop() {
  const [query,setQuery]=useSearchParams()
  const [pending,setPending]=useState<URLSearchParams|null>(null)
  const [shown,setShown]=useState(PAGE_SIZE)
  const filterTrigger=useRef<HTMLButtonElement>(null)
  const searchKey=query.toString()
  useEffect(()=>{setShown(PAGE_SIZE)},[searchKey])
  const scope=catalogScope(query)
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
  function closeFilters(){setPending(null);requestAnimationFrame(()=>filterTrigger.current?.focus())}
  return <div className="wrap page">
    <Breadcrumbs items={[{title:ui.shop,to:dept||category||search?'/shop':undefined},...(dept?[{title:dept.name,to:category?shopLink(dept.id):undefined}]:[]),...(category?[{title:category}]:[])]}/>
    <h1>{title}</h1>
    {dept&&!category&&<div className="category-chips">{dept.groups.flatMap(([, ...categories])=>categories).map(name=><Link key={name} to={shopLink(dept.id,name)}>{name}</Link>)}</div>}
    <div className="catalog-layout">
      <aside className="filters"><div className="filter-title"><h2>Filters</h2>{!!chips.length&&<button className="text-button" onClick={clear}>{ui.clear}</button>}</div><Filters scope={scope} query={query} change={apply}/></aside>
      <section className="listing" aria-label="Products">
        <div className="results-bar"><span aria-live="polite">{listing.length} {listing.length===1?'product':'products'}</span><div>
          <button ref={filterTrigger} className="button secondary mobile-filter" onClick={()=>setPending(new URLSearchParams(query))}><SlidersHorizontal size={17}/>{ui.filter}{chips.length?' ('+chips.length+')':''}</button>
          <label className="sort"><span>{ui.sort}</span><select aria-label="Sort products" value={query.get('sort')??''} onChange={event=>{
            const next=new URLSearchParams(query);if(event.target.value)next.set('sort',event.target.value);else next.delete('sort');apply(next)
          }}><option value="">Featured</option><option value="name">Name A–Z</option><option value="low">Net price low–high</option><option value="high">Net price high–low</option></select></label>
        </div></div>
        {!!chips.length&&<div className="chips">{chips.map(([key,value])=><button key={key+value} onClick={()=>{const next=new URLSearchParams(query);next.delete(key,value);apply(next)}} aria-label={'Remove '+labels[key]+' '+value}>{labels[key]}: {key==='min'||key==='max'?'€'+value:value}<X size={14}/></button>)}</div>}
        {listing.length?<><div className="product-grid">{visible.map(item=><ProductCard key={item.id} item={item}/>)}</div>{listing.length>visible.length&&<div className="load-more"><span className="muted">Showing {visible.length} of {listing.length} products</span><div><button className="button secondary" onClick={()=>setShown(current=>current+PAGE_SIZE)}>Show {Math.min(PAGE_SIZE,listing.length-visible.length)} more</button><button className="button secondary" onClick={()=>setShown(listing.length)}>Show all</button></div></div>}</>:<Empty title="No products found" body="Try a different search or clear your selected filters.">{chips.length?<button className="button primary" onClick={clear}>Clear filters</button>:<Link className="button primary" to="/shop">{ui.browse}</Link>}</Empty>}
      </section>
    </div>
    {pending&&<Drawer title="Filter products" close={closeFilters}><div className="drawer-content"><button className="text-button" onClick={()=>setPending(withoutFilters(pending))}>{ui.clear}</button><Filters scope={scope} query={pending} change={setPending}/></div><div className="drawer-actions"><button className="button primary" onClick={()=>{apply(pending);closeFilters()}}>Show {pendingCount} {pendingCount===1?'product':'products'}</button></div></Drawer>}
  </div>
}
export function ProductPage(){
  const {slug}=useParams()
  const location=useLocation()
  const item=products.find(entry=>entry.slug===slug)
  const [quantity,setQuantity]=useState(1)
  if(!item)return <div className="wrap page"><Empty title="Product not found" body="Browse the catalog to find available products."><Link to="/shop" className="button primary">{ui.browse}</Link></Empty></div>
  const dept=departments.find(entry=>entry.id===item.department)!
  const from=location.state?.listing as string|undefined
  return <div className="wrap page"><Breadcrumbs items={[{title:ui.shop,to:from?.startsWith('/shop')?from:'/shop'},{title:dept.name,to:shopLink(dept.id)},{title:item.category,to:shopLink(dept.id,item.category)},{title:item.name}]}/>
    <div className="product-detail"><div className="detail-photo"><ProductPhoto item={item}/><Favorite item={item}/></div>
      <section className="detail-info"><span className="muted">Item {item.number}</span><h1>{item.name}</h1><p>{item.contents}</p><Stock available={item.available}/><div className="detail-price"><Price cents={item.price} unit={item.unit}/></div>
      <div className="detail-buy"><div><span className="field-caption">Cartons</span><Quantity name={item.name} value={quantity} change={setQuantity}/></div><AddButton item={item} quantity={quantity}/></div>
      <h2>Product details</h2><dl className="specs">{Object.entries(item.attributes).map(([key,value])=><div key={key}><dt>{labels[key]}</dt><dd>{value}</dd></div>)}</dl></section></div>
  </div>
}
