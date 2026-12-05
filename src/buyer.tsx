import {useEffect,useRef,useState,type FormEvent} from 'react'
import {Link,Navigate,useLocation,useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {Check,ChevronLeft} from 'lucide-react'
import {byId,ui} from './catalog'
import {Breadcrumbs,CartSummary,Empty,ProductCard,ShoppingCartContent} from './components'
import {cartLines,companyFields,dateLabel,delivery,demoCompany,history,loadState,money,payments,randomId,reorder,saveState,setQuantity,subtotal,timeline,type Address,type Company,type Fulfillment,type Order,type Payment} from './model'
import {useStore} from './store'

export function CartPage(){
  const location=useLocation()
  const navigate=useNavigate()
  const messages=Array.isArray(location.state?.messages)?(location.state.messages as string[]):[]
  return <div className="wrap page cart-page-wrap">
    <div className="cart-page-card">
      <Link className="cart-continue-bar" to="/shop"><ChevronLeft size={20}/> Continue shopping</Link>
      <div className="cart-page-inner">
        <ShoppingCartContent messages={messages} onContinue={()=>navigate('/shop')} onNavigate={()=>{}}/>
      </div>
    </div>
  </div>
}
function CompanyForm({initial,action,onSave}:{initial:Company;action:string;onSave:(value:Company)=>void}){
  const [value,setValue]=useState(initial)
  const [errors,setErrors]=useState<Partial<Record<keyof Company,string>>>({})
  function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    const next:Partial<Record<keyof Company,string>>={}
    const cleaned={...value}
    for(const {key,label} of companyFields){
      cleaned[key]=value[key].trim()
      if(!cleaned[key]) next[key]='Enter '+label.toLowerCase()+'.'
      else if(key==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned[key])) next[key]='Enter an email in the format name@example.test.'
    }
    setErrors(next)
    const first=Object.keys(next)[0]
    if(first){event.currentTarget.querySelector<HTMLInputElement>('[name="'+first+'"]')?.focus();return}
    onSave(cleaned)
  }
  return <form className="form-stack" noValidate onSubmit={submit}>{companyFields.map(({key,label,type})=><label key={key}>{label}<input name={key} type={type} required value={value[key]} aria-invalid={!!errors[key]} aria-describedby={errors[key]?'error-'+key:undefined} onChange={event=>setValue({...value,[key]:event.target.value})}/>{errors[key]&&<span className="error" id={'error-'+key}>{errors[key]}</span>}</label>)}<button className="button primary">{action}</button></form>
}
export function SignIn(){
  const {update}=useStore()
  const [query]=useSearchParams()
  const navigate=useNavigate()
  const destination=query.get('next')==='/checkout'?'/checkout':'/account'
  function signIn(company:Company){update(previous=>({...previous,company}));navigate(destination,{replace:true})}
  return <div className="wrap page"><Breadcrumbs items={[{title:'Business sign-in'}]}/><h1>Business sign-in</h1><div className="two-column sign-in">
    <section className="panel"><h2>Try a demo business account</h2><p>Use the fictional Example Bistro GmbH account to try checkout and explore sample orders.</p><button className="button primary" onClick={()=>signIn(demoCompany)}>Continue as demo business</button></section>
    <section className="panel"><h2>Register a demo business</h2><p>Use fictional business details. The form starts with an example.</p><CompanyForm initial={demoCompany} action="Create demo business account" onSave={signIn}/></section>
  </div></div>
}
const checkoutDraftKey='super8-checkout-v1'
function loadCheckoutDraft():{method:Fulfillment;addressId:string;payment:Payment} {
  const defaults={method:'Pickup' as const,addressId:'',payment:'Invoice' as const}
  try {return {...defaults,...JSON.parse(sessionStorage.getItem(checkoutDraftKey)??'{}')}}
  catch {return defaults}
}
export function Checkout(){
  const {state,update}=useStore()
  const navigate=useNavigate()
  const [draft,setDraft]=useState(loadCheckoutDraft)
  const {method,addressId,payment}=draft
  const setMethod=(method:Fulfillment)=>setDraft(previous=>({...previous,method}))
  const setAddressId=(addressId:string)=>setDraft(previous=>({...previous,addressId}))
  const setPayment=(payment:Payment)=>setDraft(previous=>({...previous,payment}))
  useEffect(()=>{
    try {sessionStorage.setItem(checkoutDraftKey,JSON.stringify(draft))} catch { /* Optional browser storage */ }
  },[draft])
  const [error,setError]=useState('')
  const submitted=useRef(false)
  const lines=cartLines(state.cart)
  const total=subtotal(lines)
  const address=state.addresses.find(entry=>entry.id===addressId)
  const eligibility=delivery(total,address)
  const valid=lines.length>0&&lines.every(line=>line.available)&&(method==='Pickup'||eligibility.eligible)
  if(!state.company)return <Navigate to="/sign-in?next=%2Fcheckout" replace/>
  if(!lines.length)return <div className="wrap page"><Empty title="Your cart is empty" body="Add products before returning to checkout."><Link className="button primary" to="/shop">{ui.browse}</Link></Empty></div>
  function placeOrder(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(submitted.current)return
    const current=loadState()
    const review=cartLines(current.cart)
    const latestAddress=current.addresses.find(entry=>entry.id===addressId)
    if(!current.company||!review.length||review.some(line=>!line.available)||(method==='Delivery'&&!delivery(subtotal(review),latestAddress).eligible)){
      setError('Checkout details changed. Review your cart and fulfillment options.');return
    }
    if(JSON.stringify(current.cart)!==JSON.stringify(state.cart)){
      setError('Your cart changed in another tab. Review the updated cart before submitting.');return
    }
    submitted.current=true
    const order:Order={id:'DEMO-'+randomId(),date:new Date().toISOString(),
      lines:review.map(({id,name,number,unit,contents,quantity,price})=>({id,name,number,unit,contents,quantity,price})),
      fulfillment:method,payment,address:method==='Delivery'?latestAddress:undefined,status:0}
    const next={...current,orders:[order,...current.orders],cart:{}}
    try{saveState(next)}catch{submitted.current=false;setError('The order could not be saved in this browser. Try again with browser storage enabled.');return}
    update(()=>next)
    try {sessionStorage.removeItem(checkoutDraftKey)} catch { /* Optional browser storage */ }
    navigate('/order/'+order.id,{replace:true,state:{placed:true}})
  }
  return <div className="wrap page"><Breadcrumbs items={[{title:ui.cart,to:'/cart'},{title:ui.checkout}]}/><h1>{ui.checkout}</h1>
    <form className="two-column" onSubmit={placeOrder}>
      <div className="checkout-fields">
        <fieldset className="panel"><legend>Fulfillment</legend>
        {(['Pickup','Delivery'] as const).map(option=><label className="choice" key={option}><input type="radio" name="method" checked={method===option} onChange={()=>{setMethod(option);setError('')}}/>{option}</label>)}
        {method==='Delivery'&&<div className="form-stack address-select"><label>Delivery address<select value={addressId} onChange={event=>{setAddressId(event.target.value);setError('')}}><option value="">Select an address</option>{state.addresses.map(entry=><option key={entry.id} value={entry.id}>{entry.label} · {entry.city}</option>)}</select></label>
          <Link className="inline-link" to="/account?tab=Addresses">Manage addresses</Link>
          <p aria-live="polite" className={eligibility.eligible?'success':'error'}>{eligibility.remaining?money(eligibility.remaining)+' more is required for delivery. Pickup is available.':eligibility.eligible?'Free delivery confirmed for this demo address.':address?'This address is outside the demo delivery area. Pickup is available.':'Select an eligible demo address to confirm free delivery.'}</p>
        </div>}</fieldset>
        <fieldset className="panel"><legend>Demo payment</legend>
          {payments.map(option=><label className="choice" key={option}><input type="radio" name="payment" checked={payment===option} onChange={()=>setPayment(option)}/>{option}</label>)}
        </fieldset>
      </div>
      <CartSummary lines={lines} threshold={false}><div className="order-review">{lines.map(line=><div key={line.id}><span>{line.quantity} × {line.name}</span><strong>{money(line.quantity*line.price)}</strong></div>)}</div>
        <Link className="inline-link" to="/cart">Edit cart</Link>
        <p className="muted">Demo checkout — no payment will be taken</p>
        {lines.some(line=>!line.available)&&<p className="error">Remove unavailable items before submitting.</p>}
        {error&&<p className="error" role="alert">{error}</p>}
        <button className="button primary full" disabled={!valid}>Place demo order</button>
      </CartSummary>
    </form>
  </div>
}
function OrderLines({order}:{order:Order}){
  return <div className="order-review">{order.lines.map(line=><div key={line.id}><span>{line.quantity} × {line.name}<small>{line.number} · {money(line.price)} net / {line.unit}</small></span><strong>{money(line.quantity*line.price)}</strong></div>)}</div>
}
function ReorderButton({order}:{order:Order}){
  const {update}=useStore()
  const navigate=useNavigate()
  return <button className="button secondary" onClick={()=>{
    const result=reorder(loadState().cart,order)
    update(previous=>({...previous,cart:result.cart}))
    navigate('/cart',{state:{messages:result.messages}})
  }}>Reorder</button>
}
function StatusTimeline({order}:{order:Order}){
  return <ol className="timeline">{timeline(order.fulfillment).map((stage,i)=><li key={stage} className={i<=order.status?'done':''} aria-current={i===order.status?'step':undefined}><span>{i<=order.status?<Check size={15}/>:null}</span>{stage}</li>)}</ol>
}
export function OrderPage(){
  const {state}=useStore()
  const {id}=useParams()
  const location=useLocation()
  const order=[...state.orders,...(state.company?history:[])].find(entry=>entry.id===id)
  if(!order)return <div className="wrap page"><Empty title="Order not found" body="Open My account to see the demo orders available in this browser."><Link className="button primary" to="/account">My account</Link></Empty></div>
  return <div className="wrap page"><Breadcrumbs items={[{title:'My account',to:'/account'},{title:'Order details'}]}/><h1>{location.state?.placed?'Demo order received':'Order details'}</h1>
    <p className="order-reference">{order.id} · {dateLabel(order.date)}</p>
    <div className="two-column"><section className="panel"><h2>{order.fulfillment} status</h2><StatusTimeline order={order}/><p>Demo payment: {order.payment}</p>{order.address&&<p>{order.address.label} · {order.address.street}, {order.address.postcode} {order.address.city}</p>}<ReorderButton order={order}/></section>
      <CartSummary lines={order.lines} threshold={false}><OrderLines order={order}/><Link to="/account?tab=Orders" className="inline-link">View my orders</Link></CartSummary></div>
  </div>
}
const blankAddress:Address={id:'',label:'',street:'',city:'',postcode:'',eligible:false}
function AddressBook(){
  const {state,update,announce}=useStore()
  const [editing,setEditing]=useState<Address|null>(null)
  const fields=[['label','Address label'],['street','Street and number'],['city','City'],['postcode','Postcode']] as const
  return <section><div className="section-heading"><h2>Addresses</h2><button className="button secondary" onClick={()=>setEditing(blankAddress)}>Add address</button></div>
    <div className="address-grid">{state.addresses.map(address=><article className="panel" key={address.id}><h3>{address.label}</h3><p>{address.street}<br/>{address.postcode} {address.city}</p><p className={address.eligible?'success':'muted'}>{address.eligible?'Eligible for demo delivery':'Outside demo delivery area'}</p><div className="actions">
      <button className="text-button" onClick={()=>setEditing(address)}>Edit</button><button className="text-button" onClick={()=>{update(previous=>({...previous,addresses:previous.addresses.filter(entry=>entry.id!==address.id)}));if(editing?.id===address.id)setEditing(null);announce('Address removed.')}}>Remove</button></div></article>)}</div>
    {editing&&<form className="panel form-stack address-editor" onSubmit={event=>{
      event.preventDefault()
      const next={...editing,id:editing.id||randomId()}
      for(const [key] of fields) next[key]=next[key].trim()
      update(previous=>({...previous,addresses:editing.id?previous.addresses.map(entry=>entry.id===next.id?next:entry):[...previous.addresses,next]}))
      setEditing(null);announce('Address saved.')
    }}><h3>{editing.id?'Edit address':'New demo address'}</h3>{fields.map(([key,label])=><label key={key}>{label}<input required pattern=".*\S.*" title="Enter a non-blank value" value={editing[key]} onChange={event=>setEditing({...editing,[key]:event.target.value})}/></label>)}
      <label className="check"><input type="checkbox" checked={editing.eligible} onChange={event=>setEditing({...editing,eligible:event.target.checked})}/>Eligible for demo delivery</label>
      <div className="actions"><button className="button primary">Save address</button><button type="button" className="button secondary" onClick={()=>setEditing(null)}>Cancel</button></div>
    </form>}
  </section>
}
const tabs=['Orders','Favorites','Addresses','Company details']
export function Account(){
  const {state,update,announce}=useStore()
  const [query,setQuery]=useSearchParams()
  const requested=query.get('tab')??'Orders'
  const tab=tabs.includes(requested)?requested:'Orders'
  const favorites=state.favorites.flatMap(id=>byId.get(id)??[])
  return <div className="wrap page"><Breadcrumbs items={[{title:'My account'}]}/><h1>My account</h1>
    {state.company?<p className="muted">{state.company.company} · Demo business</p>:<div className="notice guest"><span>Sign in with a demo business to view orders and company details.</span><Link className="button primary" to="/sign-in">Business sign-in</Link></div>}
    <nav className="account-tabs" aria-label="Account sections">{tabs.map(name=><button key={name} aria-current={tab===name?'page':undefined} onClick={()=>setQuery({tab:name},{preventScrollReset:true})}>{name}</button>)}</nav>
    {tab==='Favorites'?<section><h2>Favorites</h2>{favorites.length?<div className="product-grid">{favorites.map(item=><ProductCard item={item} key={item.id}/>)}</div>:<Empty title="No favorites yet" body="Save products using the heart button."><Link className="button primary" to="/shop">{ui.browse}</Link></Empty>}</section>:
      !state.company?<Empty title="Business sign-in required" body="Continue with the sample business account to explore this section."><Link className="button primary" to="/sign-in">Business sign-in</Link></Empty>:
      tab==='Addresses'?<AddressBook/>:tab==='Company details'?<section className="panel company-editor"><h2>Company details</h2><CompanyForm initial={state.company} action="Save company details" onSave={company=>{update(previous=>({...previous,company}));announce('Company details saved.')}}/></section>:
      <section><h2>Orders</h2><div className="order-list">{[...state.orders,...history].map(order=><article key={order.id} className="panel past-order"><div><Link className="product-name" to={'/order/'+order.id}>{order.id}</Link><p>{dateLabel(order.date)} · {order.fulfillment} · {timeline(order.fulfillment)[order.status]}</p></div><strong>{money(subtotal(order.lines))} net</strong><ReorderButton order={order}/></article>)}</div></section>}
  </div>
}
