import {useEffect,useRef,useState,type FormEvent,type ReactNode} from 'react'
import {Link,useLocation,useNavigate} from 'react-router-dom'
import {ArrowLeft,ArrowRight,ChevronDown,ChevronLeft,ChevronRight,CircleCheck,Heart,Search,ShoppingCart,UserRound,Menu,X,Package,Coffee,Utensils,CookingPot,Store,Minus,Plus,Check,Truck} from 'lucide-react'
import {departments,shopLink,ui,type Product} from './catalog'
import {cartLines,delivery,money,setQuantity,subtotal,type Line} from './model'
import {useStore} from './store'

export const departmentIcons={package:Package,cup:Coffee,food:Utensils,clean:CookingPot,shop:Store}
export function DepartmentIcon({name}:{name:string}) {
  const Icon=departmentIcons[name as keyof typeof departmentIcons]??Package
  return <Icon size={23} strokeWidth={1.65}/>
}
export function Wordmark(){return <Link aria-label="SUPER 8 PACK home" className="wordmark" to="/">SUPER <b>8</b> PACK</Link>}
export function Header() {
  const {state,openCart}=useStore()
  const location=useLocation()
  const navigate=useNavigate()
  const [search,setSearch]=useState('')
  const [desktop,setDesktop]=useState(()=>location.pathname==='/'?'takeaway':'')
  const [mobile,setMobile]=useState(false)
  const [sub,setSub]=useState('')
  const nav=useRef<HTMLElement>(null)
  const trigger=useRef<HTMLButtonElement|null>(null)
  const mobileTrigger=useRef<HTMLButtonElement>(null)
  const active=departments.find(item=>item.id===desktop)
  const section=departments.find(item=>item.id===sub)
  const count=cartLines(state.cart).reduce((sum,line)=>sum+line.quantity,0)
  useEffect(()=>{
    setDesktop(location.pathname==='/'?'takeaway':'');setMobile(false);setSub('')
    setSearch(new URLSearchParams(location.search).get('q')??'')
  },[location.key,location.pathname,location.search])
  useEffect(()=>{
    if(!desktop) return
    function outside(event:MouseEvent){if(!nav.current?.contains(event.target as Node)) setDesktop('')}
    function escape(event:KeyboardEvent){if(event.key==='Escape'){setDesktop('');trigger.current?.focus()}}
    document.addEventListener('click',outside)
    document.addEventListener('keydown',escape)
    return ()=>{document.removeEventListener('click',outside);document.removeEventListener('keydown',escape)}
  },[desktop])
  function closeMobile(){setMobile(false);setSub('');requestAnimationFrame(()=>mobileTrigger.current?.focus())}
  return <header className="header">
    <a className="skip" href="#main">Skip to content</a>
    <div className="wrap head-row">
      <Wordmark/>
      <form className="search" role="search" onSubmit={event=>{
        event.preventDefault()
        const query=search.trim()
        navigate(query?'/shop?'+new URLSearchParams({q:query}):'/shop')
      }}>
        <Search size={20}/><input aria-label={ui.search} placeholder={ui.search} value={search} onChange={event=>setSearch(event.target.value)}/>
        <button aria-label="Submit search" type="submit"><Search size={20}/></button>
      </form>
      <div className="head-links">
        <Link to="/account" aria-label={ui.account}><UserRound size={20}/><span>{ui.account}</span><ChevronDown className="account-chevron" size={16}/></Link>
        <button type="button" className="cart-trigger" onClick={()=>openCart()} aria-label={'Cart, '+count+' cartons'}><ShoppingCart size={20}/><span>{ui.cart}</span>{count>0&&<b>{count}</b>}</button>
      </div>
    </div>
    <nav className={location.pathname==='/'?"navigation home-navigation":"navigation"} ref={nav} aria-label="Departments">
      <div className="wrap nav-row">
        <button className="mobile-toggle" ref={mobileTrigger} aria-expanded={mobile} onClick={()=>setMobile(true)}><Menu size={19}/>{ui.categories}</button>
        {departments.map(dept=><button className="desktop-dept" aria-expanded={desktop===dept.id} key={dept.id} onClick={event=>{trigger.current=event.currentTarget;setDesktop(desktop===dept.id?'':dept.id)}}>{dept.name}<ChevronDown size={15}/></button>)}
      </div>
      {active&&<div className={'mega '+(active.id==='takeaway'?'mega-takeaway':'')}>
        <div className="mega-copy"><div className="mega-groups">
          {active.groups.map(([heading,...categories])=><div key={heading}><h3>{heading}</h3>{categories.map(category=><Link key={category} to={shopLink(active.id,category)}>{category}<ChevronRight size={20}/></Link>)}</div>)}
        </div><Link className="mega-all" to={shopLink(active.id)}>View all {active.name.toLowerCase()} <ArrowRight size={24}/></Link></div>
        {active.id==='takeaway'&&<img className="mega-photo" src="/products/takeaway-menu.webp" alt="" width="1200" height="800"/>}
      </div>}
    </nav>
    {mobile&&<Drawer title={section?.name??ui.categories} close={closeMobile} className="category-drawer">
      {section?<><button className="text-button" onClick={()=>setSub('')}><ArrowLeft size={16}/> Back to departments</button>
        {section.groups.map(([heading,...categories])=><div className="mobile-group" key={heading}><h3>{heading}</h3>{categories.map(category=><Link key={category} onClick={closeMobile} to={shopLink(section.id,category)}>{category}</Link>)}</div>)}
        <Link className="button primary" onClick={closeMobile} to={shopLink(section.id)}>View all {section.name.toLowerCase()}</Link>
      </>:departments.map(dept=><button className="department-row" key={dept.id} onClick={()=>setSub(dept.id)}><DepartmentIcon name={dept.icon}/>{dept.name}<ChevronRight size={16}/></button>)}
    </Drawer>}
  </header>
}
export function Drawer({title,close,children,className=''}:{title:string;close:()=>void;children:ReactNode;className?:string}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const dialog=ref.current!
    const previous=document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow='hidden'
    return ()=>{dialog.close();document.body.style.overflow=previous}
  },[])
  function dismiss(){ref.current?.close();close()}
  return <dialog ref={ref} className={'drawer '+className} aria-label={title} onCancel={event=>{event.preventDefault();dismiss()}} onClick={event=>{if(event.target===event.currentTarget)dismiss()}}>
    <div className="drawer-panel"><div className="drawer-heading"><h2>{title}</h2><button autoFocus className="icon-button" aria-label={'Close '+title.toLowerCase()} onClick={dismiss}><X size={22}/></button></div>{children}</div>
  </dialog>
}
export function Breadcrumbs({items}:{items:{title:string;to?:string}[]}) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">{ui.home}</Link>{items.map(({title,to},index)=><span key={index}><ChevronRight size={14}/>{to?<Link to={to}>{title}</Link>:<span aria-current="page">{title}</span>}</span>)}</nav>
}
export function ProductPhoto({item}:{item:Product}) {
  return <div className="product-photo"><img src={'/products/'+item.photo+'.webp'} alt={item.name} width="400" height="400" loading="lazy" /></div>
}
export function Favorite({item}:{item:Product}) {
  const {state,update}=useStore()
  const saved=state.favorites.includes(item.id)
  return <button className={'icon-button favorite '+(saved?'saved':'')} aria-label={(saved?'Remove from':'Add to')+' favorites: '+item.name} aria-pressed={saved} onClick={()=>update(previous=>({...previous,favorites:saved?previous.favorites.filter(id=>id!==item.id):[...previous.favorites,item.id]}))}><Heart size={19} fill={saved?'currentColor':'none'}/></button>
}
export function Price({cents,unit='carton'}:{cents:number;unit?:string}) {
  if(cents<=0) return <span className="price"><strong>On request</strong></span>
  return <span className="price"><strong>{money(cents)}</strong><small> net / {unit}</small></span>
}
export function Stock({available}:{available:boolean}) {
  return <span className={'stock '+(available?'in':'out')}>{available?<Check size={14}/>:null}{available?ui.available:ui.unavailable}</span>
}
export function AddButton({item,quantity=1,compact=false}:{item:Product;quantity?:number;compact?:boolean}) {
  const {update,openCart}=useStore()
  return <button className="button primary" disabled={!item.available||quantity<1} aria-label={item.available?'Add '+item.name+' to cart':item.name+' unavailable'} onClick={()=>{
    update(previous=>({...previous,cart:{...previous.cart,[item.id]:Math.min(9999,(previous.cart[item.id]??0)+quantity)}}))
    openCart(quantity)
  }}><ShoppingCart size={17}/>{item.available?(compact?'Add':ui.add):ui.unavailable}</button>
}
export function ProductCard({item}:{item:Product}) {
  const location=useLocation()
  return <article className="card">
    <Link className="card-photo" aria-label={'View '+item.name} to={'/product/'+item.slug} state={{listing:location.pathname+location.search}}><ProductPhoto item={item}/></Link>
    <Favorite item={item}/>
    <div className="card-body">
      <div className="card-meta"><span>{item.number}</span><Stock available={item.available}/></div>
      <Link className="product-name" to={'/product/'+item.slug} state={{listing:location.pathname+location.search}}>{item.name}</Link>
      <p>{item.contents}</p>
      <div className="card-buy"><Price cents={item.price} unit={item.unit}/><AddButton item={item} compact/></div>
    </div>
  </article>
}
export function Quantity({value,change,name}:{value:number;change:(quantity:number)=>void;name:string}) {
  const [draft,setDraft]=useState(String(value))
  useEffect(()=>setDraft(String(value)),[value])
  return <div className="quantity">
    <button aria-label={'Decrease cartons for '+name} disabled={value<=1} onClick={()=>change(value-1)}><Minus size={15}/></button>
    <input aria-label={'Cartons for '+name} type="number" inputMode="numeric" min="1" max="9999" step="1" value={draft}
      onChange={event=>{const entered=event.target.value;setDraft(entered);const next=Number(entered);if(Number.isSafeInteger(next)&&next>0&&next<=9999)change(next)}}
      onBlur={()=>setDraft(String(value))}/>
    <button aria-label={'Increase cartons for '+name} disabled={value>=9999} onClick={()=>change(value+1)}><Plus size={15}/></button>
  </div>
}
export function CartSummary({lines,children,threshold=true}:{lines:Line[];children?:ReactNode;threshold?:boolean}) {
  const total=subtotal(lines)
  const {remaining}=delivery(total)
  return <aside className="panel summary"><h2>Order summary</h2>
    <div className="summary-total"><strong>{ui.subtotal}</strong><strong>{money(total)}</strong></div>
    <p className="muted">Prices exclude VAT.</p>
    {threshold&&<div className="delivery-note"><Truck size={21}/><span>{remaining?money(remaining)+' more to reach the delivery minimum. Pickup is available.':'Delivery minimum reached. Select an eligible address in checkout for free delivery.'}</span></div>}
    {children}
  </aside>
}
function deliveryPeriodLabel(){
  const fmt=(days:number)=>{
    const d=new Date()
    d.setDate(d.getDate()+days)
    const dd=String(d.getDate()).padStart(2,'0')
    const mm=String(d.getMonth()+1).padStart(2,'0')
    const yy=String(d.getFullYear()).slice(-2)
    return `${dd}.${mm}.${yy}`
  }
  return `${fmt(1)} - ${fmt(3)}`
}

export function ShoppingCartContent({addedCount=0,messages=[],onContinue,onNavigate}:{addedCount?:number;messages?:string[];onContinue:()=>void;onNavigate:()=>void}){
  const {state,update}=useStore()
  const navigate=useNavigate()
  const lines=cartLines(state.cart)
  const total=subtotal(lines)
  const {remaining}=delivery(total)
  const [shippingInfo,setShippingInfo]=useState(false)
  const [voucher,setVoucher]=useState('')
  const [voucherMsg,setVoucherMsg]=useState('')
  const voucherInput=useRef<HTMLInputElement>(null)
  const deliveryWindow=deliveryPeriodLabel()

  function submitVoucher(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(!voucher.trim()){setVoucherMsg('');voucherInput.current?.focus();return}
    setVoucherMsg('Voucher codes are not active in this demo storefront.')
  }

  return <div className="cart-sheet">
    <div className="cart-sheet-head">
      <h2>Shopping cart</h2>
      <span className="cart-positions">Position {lines.length}</span>
    </div>
    {addedCount>0&&<div className="cart-added-alert" role="status"><CircleCheck size={20}/><span>{addedCount} {addedCount===1?'product':'products'} added to the shopping cart.</span></div>}
    {messages.length>0&&<div className="notice" role="status">{messages.map(m=><p key={m}>{m}</p>)}</div>}
    {!lines.length?<div className="cart-empty">
      <p className="muted">Your shopping cart is empty.</p>
      <button type="button" className="button primary full" onClick={onContinue}>{ui.browse}</button>
    </div>:<>
      <div className="cart-items-stack">{lines.map(line=><article className="cart-item-card" key={line.id}>
        <div className="cart-item-top">
          <Link className="cart-thumb" to={'/product/'+line.slug} onClick={onNavigate}><ProductPhoto item={line}/></Link>
          <button type="button" className="cart-remove-btn" aria-label={'Remove '+line.name} onClick={()=>update(previous=>({...previous,cart:setQuantity(previous.cart,line.id,0)}))}><X size={20}/></button>
        </div>
        <Link className="cart-item-title" to={'/product/'+line.slug} onClick={onNavigate}>{line.name}</Link>
        <p className="cart-item-meta">Product No.: {line.number}</p>
        <p className="cart-item-meta">Delivery period: {deliveryWindow}</p>
        {!line.available&&<p className="error">Unavailable</p>}
        <div className="cart-item-number-row">
          <span>Number</span>
          <Quantity name={line.name} value={line.quantity} change={number=>update(previous=>({...previous,cart:setQuantity(previous.cart,line.id,number)}))}/>
        </div>
        <div className="cart-item-line-total">{money(line.price*line.quantity)}</div>
      </article>)}</div>
      <div className="cart-sheet-summary">
        <div className="cart-sum-row"><span>Subtotal</span><span>{money(total)}</span></div>
        <div className="cart-sum-row">
          <span>Shipping costs <button type="button" className="shipping-link" aria-expanded={shippingInfo} onClick={()=>setShippingInfo(v=>!v)}>(Standard)</button></span>
          <span>+ {money(0)}</span>
        </div>
        {shippingInfo&&<p className="shipping-detail">{remaining?`${money(remaining)} more for free delivery on eligible routes. Pickup is free at any order value.`:'Free standard delivery minimum reached for eligible addresses. Pickup is also free.'}</p>}
        <p className="cart-vat-note">Prices exclude VAT and shipping costs.</p>
        <form className="voucher-form" onSubmit={submitVoucher}>
          <label htmlFor="voucher-code-input">Voucher code</label>
          <div className="voucher-field">
            <input id="voucher-code-input" ref={voucherInput} type="text" placeholder="Enter voucher code..." value={voucher} onChange={e=>{setVoucher(e.target.value);if(voucherMsg)setVoucherMsg('')}}/>
            <button type="submit" aria-label="Apply voucher code"><Check size={19}/></button>
          </div>
          {voucherMsg&&<p className="voucher-msg">{voucherMsg}</p>}
        </form>
        <button type="button" className="checkout-cta" onClick={()=>{onNavigate();navigate('/checkout')}}>To the checkout</button>
      </div>
    </>}
  </div>
}

export function CartDrawer(){
  const {closeCart,addedCount}=useStore()
  const ref=useRef<HTMLDialogElement>(null)
  const location=useLocation()
  const firstOpen=useRef(true)
  useEffect(()=>{
    const dialog=ref.current!
    const previous=document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow='hidden'
    return ()=>{dialog.close();document.body.style.overflow=previous}
  },[])
  useEffect(()=>{
    if(firstOpen.current){firstOpen.current=false;return}
    closeCart()
  },[location.pathname])
  function dismiss(){ref.current?.close();closeCart()}
  return <dialog ref={ref} className="drawer cart-drawer" aria-label="Shopping cart" onCancel={event=>{event.preventDefault();dismiss()}} onClick={event=>{if(event.target===event.currentTarget)dismiss()}}>
    <div className="cart-drawer-shell">
      <button type="button" className="cart-continue-bar" onClick={dismiss}><ChevronLeft size={20}/> Continue shopping</button>
      <div className="cart-drawer-scroll">
        <ShoppingCartContent addedCount={addedCount} onContinue={dismiss} onNavigate={dismiss}/>
      </div>
    </div>
  </dialog>
}

export function Empty({title,body,children}:{title:string;body:string;children?:ReactNode}) {
  return <div className="empty"><span className="empty-icon"><Package/></span><h2>{title}</h2><p>{body}</p>{children}</div>
}
