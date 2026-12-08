import {useEffect,useRef,useState,type FormEvent} from 'react'
import {Link,useLocation,useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {Check,ChevronDown,ChevronUp,CircleX,CreditCard,Eye,Lock,RefreshCw,Truck} from 'lucide-react'
import {ui} from './catalog'
import {createNotificationForOrder,getEffectiveCustomers,getEffectiveNotifications,getEffectiveOrders,isAddressInServiceArea} from './adminData'
import {Breadcrumbs,CartSummary,Empty} from './components'
import {cartLines,companyFields,dateLabel,delivery,demoCompany,history,loadState,money,payments,productImageSrc,randomId,reorder,saveState,setQuantity,subtotal,timeline,type Address,type AdminCustomer,type Company,type Fulfillment,type Order,type Payment} from './model'
import {useLiveCatalog,useStore} from './store'

export function CartPage(){
  const {state,update,announce}=useStore()
  const {liveProductMap,deliveryRules}=useLiveCatalog()
  const location=useLocation()
  const navigate=useNavigate()
  const messages=Array.isArray(location.state?.messages)?(location.state.messages as string[]):[]
  const lines=cartLines(state.cart,liveProductMap)
  const total=subtotal(lines)
  const totalCartons=lines.reduce((sum,line)=>sum+line.quantity,0)

  const [drafts,setDrafts]=useState<Record<string,string>>({})
  const [openPanel,setOpenPanel]=useState<'shipping'|'coupon'|''>('coupon')
  const [couponInput,setCouponInput]=useState('')
  const [appliedCoupon,setAppliedCoupon]=useState('')
  const [couponFeedback,setCouponFeedback]=useState('')
  const [selectedAddrId,setSelectedAddrId]=useState(()=>state.addresses.find(a=>a.eligible)?.id??state.addresses[0]?.id??'')

  useEffect(()=>{
    setDrafts(prev=>{
      const next:Record<string,string>={}
      for(const line of lines) next[line.id]=prev[line.id]??String(line.quantity)
      return next
    })
  },[state.cart])

  function commitQuantity(id:string,name:string,raw:string){
    const parsed=Number(raw)
    if(!Number.isFinite(parsed)||parsed<=0){
      update(previous=>({...previous,cart:setQuantity(previous.cart,id,0)}))
      announce(`Removed ${name} from cart.`)
      return
    }
    const clamped=Math.min(9999,Math.max(1,Math.round(parsed)))
    update(previous=>({...previous,cart:setQuantity(previous.cart,id,clamped)}))
    setDrafts(prev=>({...prev,[id]:String(clamped)}))
    announce(`Updated quantity for ${name} to ${clamped}.`)
  }

  function removeItem(id:string,name:string){
    update(previous=>({...previous,cart:setQuantity(previous.cart,id,0)}))
    announce(`Removed ${name} from cart.`)
  }

  function applyCoupon(event?:FormEvent){
    event?.preventDefault()
    const code=couponInput.trim().toUpperCase()
    if(!code){
      setCouponFeedback('Please enter a coupon code (e.g. SUPER8 or WELCOME10).')
      return
    }
    if(code==='SUPER8'||code==='WELCOME10'){
      setAppliedCoupon(code)
      setCouponFeedback(`Coupon "${code}" applied: 10% net discount.`)
    }else{
      setAppliedCoupon('')
      setCouponFeedback(`Coupon "${code}" is not valid. Demo codes: SUPER8 or WELCOME10.`)
    }
  }

  function removeCoupon(){
    setCouponInput('')
    setAppliedCoupon('')
    setCouponFeedback('Coupon removed.')
  }

  const discount=appliedCoupon?Math.round(total*0.1):0
  const netAfterDiscount=Math.max(0,total-discount)
  const estVat=Math.round(netAfterDiscount*0.19)
  const chosenAddress=state.addresses.find(a=>a.id===selectedAddrId)
  const deliveryStatus=delivery(netAfterDiscount,chosenAddress,deliveryRules.minimumCents)

  return <div className="wrap page cart-full-page">
    <Breadcrumbs items={[{title:'Shopping Cart'}]}/>
    <h1 className="cart-view-title">Shopping Cart ({totalCartons} {totalCartons===1?'carton':'cartons'})</h1>

    {messages.map((text,idx)=><p className="cart-notice-bar" key={idx}>{text}</p>)}

    {!lines.length?(
      <Empty title="Your shopping cart is empty" body="Browse our wholesale packaging catalog to add cartons to your cart.">
        <Link className="button primary" to="/shop">{ui.browse}</Link>
      </Empty>
    ):(
      <>
        <div className="cart-table-wrap">
          <table className="cart-table">
            <thead>
              <tr>
                <th className="col-img">IMAGE</th>
                <th className="col-prod">PRODUCT</th>
                <th className="col-qty">QUANTITY</th>
                <th className="col-unit">UNIT PRICE</th>
                <th className="col-tot">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {lines.map(line=>{
                const draft=drafts[line.id]??String(line.quantity)
                return <tr key={line.id}>
                  <td className="col-img" data-label="Image">
                    <Link className="cart-thumb-box" to={'/product/'+line.slug}>
                      <img src={productImageSrc(line.photo)} alt={line.name} width={64} height={64}/>
                    </Link>
                  </td>
                  <td className="col-prod" data-label="Product">
                    <Link className="cart-prod-title" to={'/product/'+line.slug}>{line.name}</Link>
                    <div className="cart-prod-sub">- Item: {line.number} · {line.contents}</div>
                    {!line.available&&<div className="error">Currently unavailable</div>}
                  </td>
                  <td className="col-qty" data-label="Quantity">
                    <form className="qty-action-group" onSubmit={e=>{e.preventDefault();commitQuantity(line.id,line.name,draft)}}>
                      <input
                        aria-label={'Quantity for '+line.name}
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max="9999"
                        value={draft}
                        onChange={e=>setDrafts(prev=>({...prev,[line.id]:e.target.value}))}
                        onBlur={()=>{if(draft!==String(line.quantity)&&draft!=='')commitQuantity(line.id,line.name,draft)}}
                      />
                      <button type="submit" className="qty-btn-update" aria-label={'Update quantity for '+line.name} title="Update"><RefreshCw size={15} strokeWidth={2.2}/></button>
                      <button type="button" className="qty-btn-remove" aria-label={'Remove '+line.name} title="Remove" onClick={()=>removeItem(line.id,line.name)}><CircleX size={16} strokeWidth={2.2}/></button>
                    </form>
                  </td>
                  <td className="col-unit" data-label="Unit Price">{line.price>0?money(line.price):'On request'}</td>
                  <td className="col-tot" data-label="Total">{line.price>0?money(line.price*line.quantity):'On request'}</td>
                </tr>
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} className="cart-sum-label">Sub-Total (Net)</td>
                <td className="cart-sum-val">{money(total)}</td>
              </tr>
              {discount>0&&<tr>
                <td colSpan={4} className="cart-sum-label">Coupon ({appliedCoupon} −10%)</td>
                <td className="cart-sum-val success">−{money(discount)}</td>
              </tr>}
              <tr>
                <td colSpan={4} className="cart-sum-label is-total">Total</td>
                <td className="cart-sum-val is-total">{money(netAfterDiscount)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <section className="cart-next-section" aria-labelledby="cart-next-heading">
          <h2 id="cart-next-heading">What would you like to do next?</h2>
          <p className="cart-next-sub">Choose if you have a discount code or would like to estimate your delivery cost.</p>

          <div className="cart-accordion">
            <div className="cart-acc-item">
              <button
                type="button"
                className={'cart-acc-trigger'+(openPanel==='shipping'?' is-open':'')}
                aria-expanded={openPanel==='shipping'}
                onClick={()=>setOpenPanel(p=>p==='shipping'?'':'shipping')}
              >
                <span>Estimate Shipping &amp; Taxes</span>
                {openPanel==='shipping'?<ChevronUp size={17}/>:<ChevronDown size={17}/>}
              </button>
              {openPanel==='shipping'&&<div className="cart-acc-body">
                <div className="cart-estimate-grid">
                  <label className="cart-est-field">
                    <span>Delivery destination</span>
                    <select value={selectedAddrId} onChange={e=>setSelectedAddrId(e.target.value)}>
                      <option value="">Store pickup (always free)</option>
                      {state.addresses.map(addr=><option key={addr.id} value={addr.id}>{addr.label} — {addr.postcode} {addr.city}</option>)}
                    </select>
                  </label>
                  <div className="cart-est-summary">
                    <p>{selectedAddrId?(deliveryStatus.eligible?'Eligible for free standard delivery on this route.':`${money(deliveryStatus.remaining)} more needed for free delivery (eligible routes from ${money(deliveryRules.minimumCents)} net). Pickup is always free.`):'Free pickup available at all order values.'}</p>
                    <p className="muted">Net total: <strong>{money(netAfterDiscount)}</strong> · Est. 19% VAT: <strong>{money(estVat)}</strong> · Est. Gross: <strong>{money(netAfterDiscount+estVat)}</strong></p>
                  </div>
                </div>
              </div>}
            </div>

            <div className="cart-acc-item">
              <button
                type="button"
                className={'cart-acc-trigger'+(openPanel==='coupon'?' is-open':'')}
                aria-expanded={openPanel==='coupon'}
                onClick={()=>setOpenPanel(p=>p==='coupon'?'':'coupon')}
              >
                <span>Use Coupon Code</span>
                {openPanel==='coupon'?<ChevronUp size={17}/>:<ChevronDown size={17}/>}
              </button>
              {openPanel==='coupon'&&<div className="cart-acc-body">
                <form className="cart-coupon-row" onSubmit={applyCoupon}>
                  <label htmlFor="cart-coupon-input" className="cart-coupon-label">Enter your coupon here</label>
                  <div className="cart-coupon-controls">
                    <input
                      id="cart-coupon-input"
                      type="text"
                      placeholder="Enter your coupon here"
                      value={couponInput}
                      onChange={e=>setCouponInput(e.target.value)}
                    />
                    <div className="cart-coupon-btns">
                      <button type="submit" className="coupon-btn-apply">APPLY COUPON</button>
                      <button type="button" className="coupon-btn-remove" onClick={removeCoupon}>REMOVE</button>
                    </div>
                  </div>
                </form>
                {couponFeedback&&<p className={'cart-coupon-msg'+(appliedCoupon?' success':' muted')}>{couponFeedback}</p>}
              </div>}
            </div>
          </div>

          <div className="cart-page-footer-btns">
            <Link className="button secondary" to="/shop">Continue Shopping</Link>
            <button type="button" className="added-cta-primary cart-checkout-btn" onClick={()=>navigate('/checkout')}>Checkout</button>
          </div>
        </section>
      </>
    )}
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
  const {state,update,announce}=useStore()
  const [query]=useSearchParams()
  const navigate=useNavigate()
  const destination=query.get('next')==='/checkout'?'/checkout':'/account'
  const knownCustomers=getEffectiveCustomers(state)
  function signIn(company:Company, customAddresses?:Address[]){
    update(previous=>{
      const existingCustomers=getEffectiveCustomers(previous)
      const already=existingCustomers.some(c=>c.company.toLowerCase()===company.company.toLowerCase()||c.email.toLowerCase()===company.email.toLowerCase())
      const nextCustomers:AdminCustomer[]=already?existingCustomers:[
        {
          id:'cust-'+randomId().slice(0,8).toLowerCase(),
          company:company.company,
          contact:company.contact,
          phone:company.phone,
          email:company.email,
          town:company.address.split(',').pop()?.trim().replace(/^\d+\s*/,'')||'Hanau',
          joined:new Date().toISOString(),
          newThisWeek:true,
          returning:false,
          billingAddress:{id:'addr-bill-'+randomId().slice(0,6),label:company.company,street:company.address,city:'Hanau',postcode:'63450',eligible:true,country:'Germany',useFor:'Billing' as const},
          deliveryAddress:{id:'addr-del-'+randomId().slice(0,6),label:company.company,street:company.address,city:'Hanau',postcode:'63450',eligible:true,country:'Germany',useFor:'Delivery' as const},
        },
        ...existingCustomers,
      ]
      return {
        ...previous,
        company,
        addresses:customAddresses??previous.addresses,
        adminCustomers:nextCustomers,
      }
    })
    announce('Signed in as '+company.company+'.')
    navigate(destination,{replace:true})
  }
  return <div className="wrap page"><Breadcrumbs items={[{title:'Business sign-in'}]}/><h1>Business sign-in</h1><div className="two-column sign-in">
    <section className="panel">
      <h2>Try a demo business account</h2>
      <p>Use the fictional Example Bistro GmbH account or switch into a registered wholesale customer synced with Staff Admin.</p>
      <div style={{display:'grid',gap:'10px',marginTop:'12px'}}>
        <button className="button primary" onClick={()=>signIn(demoCompany)}>Continue as Example Bistro GmbH</button>
        {knownCustomers.slice(0,3).map(cust=>(
          <button
            key={cust.id}
            type="button"
            className="button secondary"
            onClick={()=>signIn(
              {company:cust.company,contact:cust.contact,phone:cust.phone,email:cust.email,address:`${cust.deliveryAddress.street}, ${cust.deliveryAddress.postcode} ${cust.deliveryAddress.city}`},
              [cust.deliveryAddress, cust.billingAddress]
            )}
          >
            Sign in as {cust.company} ({cust.town})
          </button>
        ))}
      </div>
    </section>
    <section className="panel"><h2>Register a demo business</h2><p>Use fictional business details. The form starts with an example and syncs to Business customers in Admin.</p><CompanyForm initial={demoCompany} action="Create demo business account" onSave={company=>signIn(company)}/></section>
  </div></div>
}
const checkoutDraftKey='super8-checkout-v2'
type CheckoutDraft={
  accountMode:'register'|'guest'
  firstName:string
  lastName:string
  email:string
  company:string
  address1:string
  address2:string
  city:string
  postcode:string
  country:string
  region:string
  password:string
  newsletter:boolean
  agreeFaq:boolean
  method:Fulfillment|''
  addressId:string
  payment:Payment|''
  cardHolder:string
  cardNumber:string
  cardExpiry:string
  cardCvc:string
  comments:string
}
function defaultCheckoutDraft(company:Company|null,addresses:Address[]):CheckoutDraft{
  const names=(company?.contact??'').trim().split(/\s+/)
  const firstName=names[0]??''
  const lastName=names.slice(1).join(' ')
  const preferred=addresses.find(a=>a.eligible)??addresses[0]
  return {
    accountMode:company?'guest':'register',
    firstName,
    lastName,
    email:company?.email??'',
    company:company?.company??'',
    address1:preferred?.street??'',
    address2:'',
    city:preferred?.city??'',
    postcode:preferred?.postcode??'',
    country:'Germany',
    region:'',
    password:'',
    newsletter:false,
    agreeFaq:true,
    method:'',
    addressId:preferred?.id??'',
    payment:'',
    cardHolder:company?.contact??'',
    cardNumber:'',
    cardExpiry:'',
    cardCvc:'',
    comments:'',
  }
}
function loadCheckoutDraft(company:Company|null,addresses:Address[]):CheckoutDraft {
  const defaults=defaultCheckoutDraft(company,addresses)
  try {return {...defaults,...JSON.parse(sessionStorage.getItem(checkoutDraftKey)??'{}')}}
  catch {return defaults}
}
function formatCardNumber(raw:string){
  return raw.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim()
}
function formatExpiry(raw:string){
  const digits=raw.replace(/\D/g,'').slice(0,4)
  return digits.length>2?`${digits.slice(0,2)}/${digits.slice(2)}`:digits
}
export function Checkout(){
  const {state,update,announce}=useStore()
  const {liveProductMap,deliveryRules}=useLiveCatalog()
  const navigate=useNavigate()
  const [draft,setDraft]=useState<CheckoutDraft>(()=>loadCheckoutDraft(state.company,state.addresses))
  const [showShippingPicker,setShowShippingPicker]=useState(false)
  const [showPaymentPicker,setShowPaymentPicker]=useState(false)
  const [detailsConfirmed,setDetailsConfirmed]=useState(false)
  const [error,setError]=useState('')
  const submitted=useRef(false)

  useEffect(()=>{
    try {sessionStorage.setItem(checkoutDraftKey,JSON.stringify(draft))} catch { /* Optional browser storage */ }
  },[draft])

  const patch=<K extends keyof CheckoutDraft>(key:K,val:CheckoutDraft[K])=>{
    setDraft(prev=>({...prev,[key]:val}))
    if(error) setError('')
  }

  const lines=cartLines(state.cart,liveProductMap)
  const total=subtotal(lines)
  const matchedSavedAddress=state.addresses.find(entry=>entry.id===draft.addressId)
  const effectiveAddress:Address|undefined=matchedSavedAddress??(
    draft.address1.trim()&&draft.city.trim()
      ? {id:'checkout-custom',label:draft.company.trim()||`${draft.firstName} ${draft.lastName}`.trim()||'Delivery address',street:draft.address1.trim(),city:draft.city.trim(),postcode:draft.postcode.trim(),eligible:total>=deliveryRules.minimumCents&&isAddressInServiceArea(draft.postcode,draft.city)}
      : undefined
  )
  const eligibility=delivery(total,effectiveAddress,deliveryRules.minimumCents)

  if(!lines.length)return <div className="wrap page"><Empty title="Your cart is empty" body="Add products before returning to checkout."><Link className="button primary" to="/shop">{ui.browse}</Link></Empty></div>

  function validatePersonalAndAddress(){
    if(!draft.firstName.trim()) return 'Please enter your First Name.'
    if(!draft.lastName.trim()) return 'Please enter your Last Name.'
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) return 'Please enter a valid E-Mail address.'
    if(draft.method!=='Pickup'){
      if(!draft.address1.trim()) return 'Please enter Address 1 for shipping.'
      if(!draft.city.trim()) return 'Please enter your City.'
      if(!draft.postcode.trim()) return 'Please enter your Post Code.'
    }
    if(draft.accountMode==='register'&&!state.company&&draft.password.trim().length<4){
      return 'Please enter a password (at least 4 characters) to register an account, or switch to Guest Checkout.'
    }
    if(!draft.agreeFaq) return 'Please confirm that you have read and agree to the FAQ.'
    return ''
  }

  function handleContinueDetails(){
    const msg=validatePersonalAndAddress()
    if(msg){setError(msg);setDetailsConfirmed(false);return}
    setDetailsConfirmed(true)
    setError('')
    announce('Personal and shipping details ready. Choose shipping & payment methods to confirm.')
    if(!draft.method) setShowShippingPicker(true)
    else if(!draft.payment) setShowPaymentPicker(true)
  }

  function fillDemoAccount(){
    update(previous=>({...previous,company:demoCompany}))
    const addr=state.addresses[0]
    setDraft(prev=>({
      ...prev,
      accountMode:'guest',
      firstName:'Alex',
      lastName:'Muster',
      email:demoCompany.email,
      company:demoCompany.company,
      address1:addr?.street??'Musterstraße 8',
      city:addr?.city??'Berlin',
      postcode:addr?.postcode??'10115',
      country:'Germany',
      region:'Berlin',
      addressId:addr?.id??'',
      cardHolder:'Alex Muster',
    }))
    setError('')
    announce('Filled demo business details.')
  }

  function placeOrder(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(submitted.current)return
    const detailsErr=validatePersonalAndAddress()
    if(detailsErr){setError(detailsErr);return}
    if(!draft.method){setError('Please choose a shipping method.');setShowShippingPicker(true);return}
    if(!draft.payment){setError('Please choose a payment method.');setShowPaymentPicker(true);return}
    if(draft.payment==='Credit card'){
      const digits=draft.cardNumber.replace(/\D/g,'')
      if(!draft.cardHolder.trim()||digits.length<12||draft.cardExpiry.trim().length<4||draft.cardCvc.trim().length<3){
        setError('Please complete your card details in the Payment Card section.')
        setShowPaymentPicker(true)
        return
      }
    }
    if(draft.method==='Delivery'&&total<deliveryRules.minimumCents){
      setError(`Free standard delivery starts at ${money(deliveryRules.minimumCents)} net (${money(eligibility.remaining)} more needed). Please choose Store Pickup or add more items.`)
      setShowShippingPicker(true)
      return
    }
    const current=loadState()
    const review=cartLines(current.cart,liveProductMap)
    if(!review.length||review.some(line=>!line.available)){
      setError('Checkout details changed. Review your cart and item availability.')
      return
    }
    if(JSON.stringify(current.cart)!==JSON.stringify(state.cart)){
      setError('Your cart changed in another tab. Review the updated cart before submitting.')
      return
    }

    submitted.current=true
    const createdCompany:Company|null=current.company??(
      draft.accountMode==='register'
        ? {
            company:draft.company.trim()||`${draft.firstName.trim()} ${draft.lastName.trim()}`,
            contact:`${draft.firstName.trim()} ${draft.lastName.trim()}`.trim(),
            phone:'+49 30 00000000',
            email:draft.email.trim(),
            address:`${draft.address1.trim()}, ${draft.postcode.trim()} ${draft.city.trim()}`.trim(),
          }
        : null
    )
    const orderAddress:Address|undefined=draft.method==='Delivery'
      ? {
          id:matchedSavedAddress?.id??'checkout-addr',
          label:draft.company.trim()||`${draft.firstName.trim()} ${draft.lastName.trim()}`,
          street:[draft.address1.trim(),draft.address2.trim()].filter(Boolean).join(', '),
          city:draft.city.trim(),
          postcode:draft.postcode.trim(),
          eligible:true,
        }
      : undefined

    const existingAdminOrders=getEffectiveOrders(current)
    const maxNum=existingAdminOrders.reduce((max,o)=>{
      const m=/^S8-(\d+)$/.exec(o.id)
      return m?Math.max(max,Number(m[1])):max
    },1048)
    const nextOrderId='S8-'+(maxNum+1)
    const orderCompanyName=createdCompany?.company??(draft.company.trim()||`${draft.firstName.trim()} ${draft.lastName.trim()}`.trim()||'Guest business')
    const orderContactName=createdCompany?.contact??`${draft.firstName.trim()} ${draft.lastName.trim()}`.trim()
    const orderEmail=createdCompany?.email??draft.email.trim()

    const existingCustomers=getEffectiveCustomers(current)
    let matchedCustomer=existingCustomers.find(c=>c.company.toLowerCase()===orderCompanyName.toLowerCase()||c.email.toLowerCase()===orderEmail.toLowerCase())
    let nextCustomers=existingCustomers
    if(!matchedCustomer){
      const cityVal=draft.city.trim()||'Hanau'
      const pcVal=draft.postcode.trim()||'63450'
      const streetVal=[draft.address1.trim(),draft.address2.trim()].filter(Boolean).join(', ')||'Warehouse Lane 1'
      const newCust:AdminCustomer={
        id:'cust-'+randomId().slice(0,8).toLowerCase(),
        company:orderCompanyName,
        contact:orderContactName||orderCompanyName,
        phone:createdCompany?.phone??'+49 000 000 0000',
        email:orderEmail||'orders@example.test',
        town:cityVal,
        joined:new Date().toISOString(),
        newThisWeek:true,
        returning:false,
        billingAddress:{id:'addr-b-'+randomId().slice(0,6),label:orderCompanyName,company:orderCompanyName,street:streetVal,city:cityVal,postcode:pcVal,country:draft.country,region:draft.region,eligible:isAddressInServiceArea(pcVal,cityVal),useFor:'Billing'},
        deliveryAddress:orderAddress??{id:'addr-d-'+randomId().slice(0,6),label:orderCompanyName,company:orderCompanyName,street:streetVal,city:cityVal,postcode:pcVal,country:draft.country,region:draft.region,eligible:isAddressInServiceArea(pcVal,cityVal),useFor:'Delivery'},
      }
      matchedCustomer=newCust
      nextCustomers=[newCust,...existingCustomers]
    }

    const order:Order={
      id:nextOrderId,
      date:new Date().toISOString(),
      lines:review.map(({id,name,number,unit,contents,quantity,price,packSize,photo})=>({id,name,number,unit,contents,quantity,price,packSize,photo})),
      fulfillment:draft.method,
      payment:draft.payment,
      address:orderAddress,
      status:0,
      customerId:matchedCustomer.id,
      companyName:orderCompanyName,
      contactName:orderContactName,
      customerEmail:orderEmail,
    }
    const orderNotif=createNotificationForOrder(order,'Order confirmed')
    const next:typeof current={
      ...current,
      company:createdCompany,
      orders:[order,...current.orders],
      adminOrders:[order,...existingAdminOrders],
      adminCustomers:nextCustomers,
      adminNotifications:[orderNotif,...getEffectiveNotifications(current)],
      cart:{},
    }
    try{saveState(next)}catch{submitted.current=false;setError('The order could not be saved in this browser. Try again with browser storage enabled.');return}
    update(()=>next)
    try {sessionStorage.removeItem(checkoutDraftKey)} catch { /* Optional browser storage */ }
    navigate('/order/'+order.id,{replace:true,state:{placed:true}})
  }

  return <div className="wrap page checkout-page">
    <Breadcrumbs items={[{title:'Shopping Cart',to:'/cart'},{title:'Checkout'}]}/>
    <h1 className="checkout-heading">Checkout</h1>
    <div className="checkout-login-note">
      {state.company ? (
        <span>Signed in as <strong>{state.company.company}</strong> ({state.company.email}).</span>
      ) : (
        <span>
          If you already have an account with us, please login at the <Link to="/sign-in?next=%2Fcheckout">login page</Link>.{' '}
          <button type="button" className="checkout-demo-fill" onClick={fillDemoAccount}>Use demo business</button>
        </span>
      )}
    </div>

    <form className="checkout-grid" noValidate onSubmit={placeOrder}>
      <div className="checkout-left">
        <section className="checkout-section">
          <h2 className="checkout-sec-title">YOUR PERSONAL DETAILS</h2>
          {!state.company&&(
            <div className="checkout-mode-radios" role="radiogroup" aria-label="Account option">
              <label className="checkout-radio">
                <input type="radio" name="accountMode" checked={draft.accountMode==='register'} onChange={()=>patch('accountMode','register')}/>
                <span>Register Account</span>
              </label>
              <label className="checkout-radio">
                <input type="radio" name="accountMode" checked={draft.accountMode==='guest'} onChange={()=>patch('accountMode','guest')}/>
                <span>Guest Checkout</span>
              </label>
            </div>
          )}
          <div className="checkout-fields-2col">
            <label className="checkout-field">
              <span>First Name</span>
              <input type="text" placeholder="First Name" value={draft.firstName} onChange={e=>patch('firstName',e.target.value)} required/>
            </label>
            <label className="checkout-field">
              <span>Last Name</span>
              <input type="text" placeholder="Last Name" value={draft.lastName} onChange={e=>patch('lastName',e.target.value)} required/>
            </label>
            <label className="checkout-field">
              <span>E-Mail</span>
              <input type="email" placeholder="E-Mail" value={draft.email} onChange={e=>patch('email',e.target.value)} required/>
            </label>
          </div>
        </section>

        <section className="checkout-section">
          <div className="checkout-sec-head">
            <h2 className="checkout-sec-title">SHIPPING ADDRESS</h2>
            {state.addresses.length>0&&(
              <select
                aria-label="Fill from saved addresses"
                className="checkout-saved-addr"
                value={draft.addressId}
                onChange={e=>{
                  const id=e.target.value
                  const found=state.addresses.find(a=>a.id===id)
                  setDraft(prev=>({
                    ...prev,
                    addressId:id,
                    ...(found?{address1:found.street,city:found.city,postcode:found.postcode,company:state.company?.company??prev.company}:{})
                  }))
                }}
              >
                <option value="">Custom address</option>
                {state.addresses.map(a=><option key={a.id} value={a.id}>{a.label} — {a.city}</option>)}
              </select>
            )}
          </div>
          <div className="checkout-fields-2col">
            <label className="checkout-field">
              <span>Company</span>
              <input type="text" placeholder="Company" value={draft.company} onChange={e=>patch('company',e.target.value)}/>
            </label>
            <label className="checkout-field">
              <span>Address 1</span>
              <input type="text" placeholder="Address 1" value={draft.address1} onChange={e=>{patch('addressId','');patch('address1',e.target.value)}}/>
            </label>
            <label className="checkout-field">
              <span>Address 2</span>
              <input type="text" placeholder="Address 2" value={draft.address2} onChange={e=>patch('address2',e.target.value)}/>
            </label>
            <label className="checkout-field">
              <span>City</span>
              <input type="text" placeholder="City" value={draft.city} onChange={e=>{patch('addressId','');patch('city',e.target.value)}}/>
            </label>
            <label className="checkout-field">
              <span>Post Code</span>
              <input type="text" placeholder="Post Code" value={draft.postcode} onChange={e=>{patch('addressId','');patch('postcode',e.target.value)}}/>
            </label>
            <label className="checkout-field">
              <span>Country</span>
              <select value={draft.country} onChange={e=>patch('country',e.target.value)}>
                <option value="Germany">Germany</option>
                <option value="Austria">Austria</option>
                <option value="Switzerland">Switzerland</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Netherlands">Netherlands</option>
                <option value="France">France</option>
              </select>
            </label>
            <label className="checkout-field">
              <span>Region / State</span>
              <select value={draft.region} onChange={e=>patch('region',e.target.value)}>
                <option value="">--- Please Select ---</option>
                <option value="Berlin">Berlin</option>
                <option value="Bavaria">Bavaria</option>
                <option value="Hamburg">Hamburg</option>
                <option value="North Rhine-Westphalia">North Rhine-Westphalia</option>
                <option value="Hesse">Hesse</option>
                <option value="Baden-Württemberg">Baden-Württemberg</option>
                <option value="Other">Other</option>
              </select>
            </label>
          </div>
        </section>

        {!state.company&&draft.accountMode==='register'&&(
          <section className="checkout-section">
            <h2 className="checkout-sec-title">YOUR PASSWORD</h2>
            <div className="checkout-fields-2col">
              <label className="checkout-field">
                <span>Password</span>
                <input type="password" placeholder="Password" value={draft.password} onChange={e=>patch('password',e.target.value)}/>
              </label>
            </div>
          </section>
        )}

        <div className="checkout-toggles">
          <label className="checkout-switch-row">
            <input type="checkbox" className="checkout-switch" checked={draft.newsletter} onChange={e=>patch('newsletter',e.target.checked)}/>
            <span>I wish to subscribe to the SUPER 8 PACK newsletter.</span>
          </label>
          <label className="checkout-switch-row">
            <input type="checkbox" className="checkout-switch" checked={draft.agreeFaq} onChange={e=>patch('agreeFaq',e.target.checked)}/>
            <span>I have read and agree to the <Link to="/shop" className="checkout-faq-link">FAQ</Link></span>
          </label>
        </div>

        <div className="checkout-continue-row">
          <button type="button" className="checkout-continue-btn" onClick={handleContinueDetails}>CONTINUE</button>
          {detailsConfirmed&&<span className="checkout-confirmed-note"><Check size={16}/> Details verified</span>}
        </div>
      </div>

      <div className="checkout-right">
        <div className="checkout-method-block">
          <span className="checkout-sec-title">SHIPPING METHOD</span>
          <div className="checkout-choose-bar">
            <span className="checkout-choose-icon"><Truck size={17}/></span>
            <span className={'checkout-choose-label'+(draft.method?' is-selected':'')}>
              {draft.method==='Pickup'?'Store Pickup — Free (Always available)':draft.method==='Delivery'?`Standard Delivery — ${total>=30000?'Free':'Requires €300 net min'}`:'Choose shipping method...'}
            </span>
            <button type="button" className="checkout-choose-btn" onClick={()=>setShowShippingPicker(v=>!v)}>
              {showShippingPicker?'DONE':'CHOOSE'}
            </button>
          </div>
          {showShippingPicker&&(
            <div className="checkout-picker-panel">
              <label className={'checkout-picker-opt'+(draft.method==='Pickup'?' is-active':'')}>
                <input type="radio" name="shippingMethod" checked={draft.method==='Pickup'} onChange={()=>{patch('method','Pickup');setShowShippingPicker(false)}}/>
                <div>
                  <strong>Store Pickup</strong>
                  <small>Collect at Berlin warehouse · Free at any order value</small>
                </div>
                <span className="picker-price">Free</span>
              </label>
              <label className={'checkout-picker-opt'+(draft.method==='Delivery'?' is-active':'')}>
                <input type="radio" name="shippingMethod" checked={draft.method==='Delivery'} onChange={()=>{patch('method','Delivery');setShowShippingPicker(false)}}/>
                <div>
                  <strong>Standard Delivery</strong>
                  <small>{total>=deliveryRules.minimumCents?'Minimum order reached — Free B2B route delivery':`${money(eligibility.remaining)} more needed for ${money(deliveryRules.minimumCents)} net delivery minimum`}</small>
                </div>
                <span className="picker-price">{total>=deliveryRules.minimumCents?'Free':'€300 min'}</span>
              </label>
            </div>
          )}
        </div>

        <div className="checkout-method-block">
          <span className="checkout-sec-title">PAYMENT METHOD</span>
          <div className="checkout-choose-bar">
            <span className="checkout-choose-icon"><CreditCard size={17}/></span>
            <span className={'checkout-choose-label'+(draft.payment?' is-selected':'')}>
              {draft.payment==='Credit card'?'Credit / Debit Card':draft.payment?draft.payment:'Choose payment method...'}
            </span>
            <button type="button" className="checkout-choose-btn" onClick={()=>setShowPaymentPicker(v=>!v)}>
              {showPaymentPicker?'DONE':'CHOOSE'}
            </button>
          </div>

          {(showPaymentPicker||draft.payment==='Credit card')&&(
            <div className="checkout-picker-panel">
              {payments.map(option=>(
                <label key={option} className={'checkout-picker-opt'+(draft.payment===option?' is-active':'')}>
                  <input type="radio" name="paymentMethod" checked={draft.payment===option} onChange={()=>{patch('payment',option);if(option!=='Credit card') setShowPaymentPicker(false)}}/>
                  <div>
                    <strong>{option==='Credit card'?'Credit / Debit Card':option}</strong>
                    <small>{option==='Credit card'?'Visa, Mastercard, Maestro':option==='Invoice'?'B2B Net 14 days invoice':option==='Giro'?'SEPA / Giro bank transfer':'Express PayPal demo checkout'}</small>
                  </div>
                </label>
              ))}

              {draft.payment==='Credit card'&&(
                <div className="checkout-card-section" aria-label="Payment card details">
                  <div className="card-section-head">
                    <span className="card-section-title"><Lock size={14}/> Card Details</span>
                    <div className="card-section-badges">
                      <span className="pay-badge is-visa">VISA</span>
                      <span className="pay-badge is-mc"><i className="mc-r"/><i className="mc-y"/>MC</span>
                      <span className="pay-badge is-maestro"><i className="mc-b"/><i className="mc-r"/>Maestro</span>
                    </div>
                  </div>
                  <div className="card-section-grid">
                    <label className="checkout-field card-span-2">
                      <span>Cardholder Name</span>
                      <input type="text" placeholder="Name on card" value={draft.cardHolder} onChange={e=>patch('cardHolder',e.target.value)}/>
                    </label>
                    <label className="checkout-field card-span-2">
                      <span>Card Number</span>
                      <input type="text" inputMode="numeric" placeholder="4242 4242 4242 4242" value={draft.cardNumber} onChange={e=>patch('cardNumber',formatCardNumber(e.target.value))}/>
                    </label>
                    <label className="checkout-field">
                      <span>Expiry (MM/YY)</span>
                      <input type="text" inputMode="numeric" placeholder="12/28" value={draft.cardExpiry} onChange={e=>patch('cardExpiry',formatExpiry(e.target.value))}/>
                    </label>
                    <label className="checkout-field">
                      <span>CVC</span>
                      <input type="text" inputMode="numeric" maxLength={4} placeholder="123" value={draft.cardCvc} onChange={e=>patch('cardCvc',e.target.value.replace(/\D/g,'').slice(0,4))}/>
                    </label>
                  </div>
                  <p className="card-section-note">Demo payment card section — no real charge is made.</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="checkout-comments-block">
          <label htmlFor="checkout-comments">Add Comments About Your Order</label>
          <textarea
            id="checkout-comments"
            rows={4}
            placeholder="Delivery notes, unloading instructions, or PO reference..."
            value={draft.comments}
            onChange={e=>patch('comments',e.target.value)}
          />
        </div>

        <div className="checkout-summary-box">
          <table className="checkout-summary-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {lines.map(line=>(
                <tr key={line.id}>
                  <td>
                    <div className="chk-prod-name">{line.quantity}× {line.name}</div>
                    <div className="chk-prod-meta">- Model: {line.number}</div>
                    <div className="chk-prod-meta">- Pack: {line.contents}</div>
                  </td>
                  <td className="chk-prod-total">{line.price>0?money(line.price*line.quantity):'On request'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="chk-sum-label">Sub-Total</td>
                <td className="chk-sum-val">{money(total)}</td>
              </tr>
              <tr>
                <td className="chk-sum-label is-final">Total</td>
                <td className="chk-sum-val is-final">{money(total)}</td>
              </tr>
            </tfoot>
          </table>

          {lines.some(line=>!line.available)&&<p className="error chk-error">Remove unavailable items in <Link to="/cart" className="inline-link">your cart</Link> before confirming.</p>}
          {error&&<p className="error chk-error" role="alert">{error}</p>}

          <div className="checkout-confirm-row">
            <button type="submit" className="checkout-confirm-btn" disabled={lines.some(line=>!line.available)}>CONFIRM ORDER</button>
          </div>
        </div>
      </div>
    </form>
  </div>
}
function OrderLines({order}:{order:Order}){
  return <div className="order-review">{order.lines.map(line=><div key={line.id}><span>{line.quantity} × {line.name}<small>{line.number} · {money(line.price)} net / {line.unit}</small></span><strong>{money(line.quantity*line.price)}</strong></div>)}</div>
}
function ReorderButton({order}:{order:Order}){
  const {update}=useStore()
  const {liveProductMap}=useLiveCatalog()
  const navigate=useNavigate()
  return <button className="button secondary" onClick={()=>{
    const result=reorder(loadState().cart,order,liveProductMap)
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
  const allOrders=[...state.orders,...getEffectiveOrders(state),...(state.company?history:[])]
  const order=allOrders.find(entry=>entry.id===id)
  if(!order)return <div className="wrap page"><Empty title="Order not found" body="Open My account to see the demo orders available in this browser."><Link className="button primary" to="/account">My account</Link></Empty></div>
  const orderNotifs=getEffectiveNotifications(state).filter(n=>n.orderId===order.id)
  return <div className="wrap page"><Breadcrumbs items={[{title:'My account',to:'/account'},{title:'Order details'}]}/><h1>{location.state?.placed?'Order received':'Order details'}</h1>
    <p className="order-reference">{order.id} · {dateLabel(order.date)}</p>
    <div className="two-column"><section className="panel"><h2>{order.fulfillment} status</h2><StatusTimeline order={order}/>
      {orderNotifs.length>0&&<div className="notice" style={{marginBlock:'14px'}} role="status"><strong>Latest customer notice:</strong> {orderNotifs[0].title} — {orderNotifs[0].body}</div>}
      <p>Payment method: {order.payment}</p>{order.address&&<p>{order.address.label} · {order.address.street}, {order.address.postcode} {order.address.city}</p>}<ReorderButton order={order}/></section>
      <CartSummary lines={order.lines} threshold={false}><OrderLines order={order}/><Link to="/account?tab=Orders" className="inline-link">View my orders</Link></CartSummary></div>
  </div>
}
const countryRegions:Record<string,string[]>={
  Germany:['Baden-Württemberg','Bavaria','Berlin','Brandenburg','Bremen','Hamburg','Hesse','Lower Saxony','Mecklenburg-Vorpommern','North Rhine-Westphalia','Rhineland-Palatinate','Saarland','Saxony','Saxony-Anhalt','Schleswig-Holstein','Thuringia'],
  Austria:['Burgenland','Carinthia','Lower Austria','Salzburg','Styria','Tyrol','Upper Austria','Vienna','Vorarlberg'],
  Switzerland:['Aargau','Basel-Stadt','Bern','Geneva','Lucerne','St. Gallen','Ticino','Vaud','Zurich'],
  'United Kingdom':['England','Northern Ireland','Scotland','Wales'],
  France:['Auvergne-Rhône-Alpes','Grand Est','Hauts-de-France','Île-de-France','Nouvelle-Aquitaine','Occitanie','Provence-Alpes-Côte d\'Azur'],
  Netherlands:['Drenthe','Flevoland','Friesland','Gelderland','Groningen','Limburg','North Brabant','North Holland','Overijssel','South Holland','Utrecht','Zeeland'],
}

type AddressFormDraft={
  id:string
  firstName:string
  lastName:string
  company:string
  address1:string
  address2:string
  city:string
  postcode:string
  country:string
  region:string
  isDefault:boolean
  eligible:boolean
}

function addressToForm(address?:Address,company?:Company|null):AddressFormDraft{
  const contactParts=(company?.contact??'').trim().split(/\s+/)
  const fallbackFirst=contactParts[0]??''
  const fallbackLast=contactParts.slice(1).join(' ')
  if(!address){
    return {
      id:'',
      firstName:fallbackFirst,
      lastName:fallbackLast,
      company:company?.company??'',
      address1:'',
      address2:'',
      city:'',
      postcode:'',
      country:'Germany',
      region:'',
      isDefault:false,
      eligible:true,
    }
  }
  const [part1,...rest]=address.street.split(',').map(part=>part.trim())
  return {
    id:address.id,
    firstName:address.firstName??fallbackFirst,
    lastName:address.lastName??fallbackLast,
    company:address.company??address.label,
    address1:part1??address.street,
    address2:address.address2??rest.join(', '),
    city:address.city,
    postcode:address.postcode,
    country:address.country??'Germany',
    region:address.region??'',
    isDefault:Boolean(address.isDefault),
    eligible:address.eligible,
  }
}

function AddressBook({onBack,editing,setEditing}:{onBack:()=>void;editing:AddressFormDraft|null;setEditing:(next:AddressFormDraft|null)=>void}){
  const {state,update,announce}=useStore()
  const [formError,setFormError]=useState('')
  const [feedback,setFeedback]=useState('')

  function openNew(){
    setFeedback('')
    setFormError('')
    setEditing(addressToForm(undefined,state.company))
  }

  function openEdit(address:Address){
    setFeedback('')
    setFormError('')
    setEditing(addressToForm(address,state.company))
  }

  function removeAddress(address:Address){
    update(previous=>({...previous,addresses:previous.addresses.filter(entry=>entry.id!==address.id)}))
    if(editing?.id===address.id) setEditing(null)
    setFeedback('Your address has been successfully deleted.')
    announce('Address removed.')
  }

  function saveAddress(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(!editing) return
    const firstName=editing.firstName.trim()
    const lastName=editing.lastName.trim()
    const companyName=editing.company.trim()
    const address1=editing.address1.trim()
    const address2=editing.address2.trim()
    const city=editing.city.trim()
    const postcode=editing.postcode.trim()
    if(!firstName){setFormError('First Name must be provided.');return}
    if(!lastName){setFormError('Last Name must be provided.');return}
    if(!address1){setFormError('Address 1 must be provided.');return}
    if(!city){setFormError('City must be provided.');return}
    if(!postcode){setFormError('Post Code must be provided.');return}

    const fullName=[firstName,lastName].filter(Boolean).join(' ')
    const next:Address={
      id:editing.id||randomId(),
      label:companyName||fullName||address1,
      street:[address1,address2].filter(Boolean).join(', '),
      city,
      postcode,
      eligible:editing.eligible,
      firstName,
      lastName,
      company:companyName,
      address2,
      country:editing.country,
      region:editing.region,
      isDefault:editing.isDefault,
    }
    update(previous=>{
      const base=previous.addresses.map(entry=>next.isDefault?{...entry,isDefault:false}:entry)
      const replaced=editing.id?base.map(entry=>entry.id===next.id?next:entry):[...base,next]
      if(next.isDefault){
        return {...previous,addresses:[next,...replaced.filter(entry=>entry.id!==next.id)]}
      }
      return {...previous,addresses:replaced}
    })
    setEditing(null)
    setFormError('')
    setFeedback(editing.id?'Your address has been successfully updated.':'Your address has been successfully added.')
    announce('Address saved.')
  }

  if(editing){
    const regions=countryRegions[editing.country]??[]
    return <section className="account-screen">
      <h1>{editing.id?'Edit Address':'Add Address'}</h1>
      {formError&&<div className="account-alert is-error" role="alert">{formError}</div>}
      <form className="account-form" noValidate onSubmit={saveAddress}>
        <div className="account-form-row">
          <label htmlFor="addr-first">First Name</label>
          <input id="addr-first" type="text" placeholder="First Name" value={editing.firstName} onChange={e=>{setEditing({...editing,firstName:e.target.value});setFormError('')}} required/>
        </div>
        <div className="account-form-row">
          <label htmlFor="addr-last">Last Name</label>
          <input id="addr-last" type="text" placeholder="Last Name" value={editing.lastName} onChange={e=>{setEditing({...editing,lastName:e.target.value});setFormError('')}} required/>
        </div>
        <div className="account-form-row">
          <label htmlFor="addr-company">Company</label>
          <input id="addr-company" type="text" placeholder="Company" value={editing.company} onChange={e=>setEditing({...editing,company:e.target.value})}/>
        </div>
        <div className="account-form-row">
          <label htmlFor="addr-1">Address 1</label>
          <input id="addr-1" type="text" placeholder="Address 1" value={editing.address1} onChange={e=>{setEditing({...editing,address1:e.target.value});setFormError('')}} required/>
        </div>
        <div className="account-form-row">
          <label htmlFor="addr-2">Address 2</label>
          <input id="addr-2" type="text" placeholder="Address 2" value={editing.address2} onChange={e=>setEditing({...editing,address2:e.target.value})}/>
        </div>
        <div className="account-form-row">
          <label htmlFor="addr-city">City</label>
          <input id="addr-city" type="text" placeholder="City" value={editing.city} onChange={e=>{setEditing({...editing,city:e.target.value});setFormError('')}} required/>
        </div>
        <div className="account-form-row">
          <label htmlFor="addr-postcode">Post Code</label>
          <input id="addr-postcode" type="text" placeholder="Post Code" value={editing.postcode} onChange={e=>{setEditing({...editing,postcode:e.target.value});setFormError('')}} required/>
        </div>
        <div className="account-form-row">
          <label htmlFor="addr-country">Country</label>
          <select id="addr-country" value={editing.country} onChange={e=>setEditing({...editing,country:e.target.value,region:''})}>
            {Object.keys(countryRegions).map(country=><option key={country} value={country}>{country}</option>)}
          </select>
        </div>
        <div className="account-form-row">
          <label htmlFor="addr-region">Region / State</label>
          <select id="addr-region" value={editing.region} onChange={e=>setEditing({...editing,region:e.target.value})}>
            <option value="">--- Please Select ---</option>
            {regions.map(region=><option key={region} value={region}>{region}</option>)}
          </select>
        </div>
        <div className="account-form-row">
          <span className="account-row-label">Default Address</span>
          <div className="account-radio-group" role="radiogroup" aria-label="Default Address">
            <label className="account-radio">
              <input type="radio" name="defaultAddress" checked={editing.isDefault} onChange={()=>setEditing({...editing,isDefault:true})}/>
              <span>Yes</span>
            </label>
            <label className="account-radio">
              <input type="radio" name="defaultAddress" checked={!editing.isDefault} onChange={()=>setEditing({...editing,isDefault:false})}/>
              <span>No</span>
            </label>
          </div>
        </div>
        <div className="account-form-row">
          <span className="account-row-label">Delivery Route</span>
          <label className="account-check-inline">
            <input type="checkbox" checked={editing.eligible} onChange={e=>setEditing({...editing,eligible:e.target.checked})}/>
            <span>Eligible for free B2B route delivery (from {money(30000)} net)</span>
          </label>
        </div>
        <div className="account-actions-bar">
          <button type="button" className="account-btn-back" onClick={()=>{setEditing(null);setFormError('')}}>Back</button>
          <button type="submit" className="account-btn-continue">CONTINUE</button>
        </div>
      </form>
    </section>
  }

  return <section className="account-screen">
    <h1>Address Book Entries</h1>
    {feedback&&<div className="account-alert is-success" role="status">{feedback}</div>}
    {state.addresses.length===0 ? (
      <p className="account-empty-msg">You have no addresses in your account.</p>
    ) : (
      <div className="account-address-table">
        {state.addresses.map(address=>(
          <article className="account-address-row" key={address.id}>
            <div className="account-address-details">
              <div className="account-address-title">
                <strong>{[address.firstName,address.lastName].filter(Boolean).join(' ')||address.label}</strong>
                {address.isDefault&&<span className="account-default-badge">Default</span>}
              </div>
              {address.company&&<div>{address.company}</div>}
              <div>{address.street}</div>
              <div>{address.postcode} {address.city}{address.region?`, ${address.region}`:''}{address.country?`, ${address.country}`:''}</div>
              <div className={address.eligible?'account-route-ok':'account-route-muted'}>
                {address.eligible?'Eligible for demo delivery':'Outside demo delivery area'}
              </div>
            </div>
            <div className="account-address-actions">
              <button type="button" className="account-btn-edit" onClick={()=>openEdit(address)}>Edit</button>
              <button type="button" className="account-btn-delete" onClick={()=>removeAddress(address)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    )}
    <div className="account-actions-bar">
      <button type="button" className="account-btn-back" onClick={onBack}>Back</button>
      <button type="button" className="account-btn-continue" onClick={openNew}>NEW ADDRESS</button>
    </div>
  </section>
}

type AccountSection='Overview'|'Edit'|'Password'|'PaymentMethods'|'Addresses'|'Favorites'|'Orders'|'Downloads'|'Subscriptions'|'RewardPoints'|'Returns'|'Transactions'|'Affiliate'|'Newsletter'
const accountTabAlias:Record<string,AccountSection>={
  Overview:'Overview',
  Edit:'Edit',
  'Company details':'Edit',
  Password:'Password',
  PaymentMethods:'PaymentMethods',
  Addresses:'Addresses',
  Favorites:'Favorites',
  Orders:'Orders',
  Downloads:'Downloads',
  Subscriptions:'Subscriptions',
  RewardPoints:'RewardPoints',
  Returns:'Returns',
  Transactions:'Transactions',
  Affiliate:'Affiliate',
  Newsletter:'Newsletter',
}

function splitContactName(contact?:string){
  const parts=(contact??'').trim().split(/\s+/).filter(Boolean)
  return {firstName:parts[0]??'',lastName:parts.slice(1).join(' ')}
}

export function Account(){
  const {state,update,announce,showAddedPopup}=useStore()
  const {liveProductMap}=useLiveCatalog()
  const [query,setQuery]=useSearchParams()
  const requested=query.get('tab')??'Overview'
  const section:AccountSection=accountTabAlias[requested]??'Overview'

  const [editingAddress,setEditingAddress]=useState<AddressFormDraft|null>(null)

  const initialNames=splitContactName(state.company?.contact)
  const [firstName,setFirstName]=useState(initialNames.firstName)
  const [lastName,setLastName]=useState(initialNames.lastName)
  const [email,setEmail]=useState(state.company?.email??'')
  const [companyName,setCompanyName]=useState(state.company?.company??'')
  const [phone,setPhone]=useState(state.company?.phone??'')
  const [editFeedback,setEditFeedback]=useState('')
  const [editError,setEditError]=useState('')

  const [password,setPassword]=useState('')
  const [passwordConfirm,setPasswordConfirm]=useState('')
  const [pwFeedback,setPwFeedback]=useState('')
  const [pwError,setPwError]=useState('')

  const [newsletterChoice,setNewsletterChoice]=useState(Boolean(state.newsletter))
  const [newsletterFeedback,setNewsletterFeedback]=useState('')

  const [affCompany,setAffCompany]=useState(state.affiliate?.company??state.company?.company??'')
  const [affWebsite,setAffWebsite]=useState(state.affiliate?.website??'')
  const [affTaxId,setAffTaxId]=useState(state.affiliate?.taxId??'')
  const [affMethod,setAffMethod]=useState<'Cheque'|'PayPal'|'Bank Transfer'>(state.affiliate?.paymentMethod??'Cheque')
  const [affPayee,setAffPayee]=useState(state.affiliate?.payee??state.company?.contact??'')
  const [affAgree,setAffAgree]=useState(Boolean(state.affiliate))
  const [affFeedback,setAffFeedback]=useState('')
  const [affError,setAffError]=useState('')

  useEffect(()=>{
    const names=splitContactName(state.company?.contact)
    setFirstName(names.firstName)
    setLastName(names.lastName)
    setEmail(state.company?.email??'')
    setCompanyName(state.company?.company??'')
    setPhone(state.company?.phone??'')
  },[state.company])

  useEffect(()=>{
    setNewsletterChoice(Boolean(state.newsletter))
  },[state.newsletter])

  function goToSection(next:AccountSection){
    setEditingAddress(null)
    setEditFeedback('')
    setEditError('')
    setPwFeedback('')
    setPwError('')
    setNewsletterFeedback('')
    setAffFeedback('')
    setAffError('')
    if(next==='Overview') setQuery({},{preventScrollReset:true})
    else setQuery({tab:next},{preventScrollReset:true})
  }

  function signInDemo(){
    update(previous=>({...previous,company:demoCompany}))
    announce('Signed in as '+demoCompany.company+'.')
  }

  function handleLogout(){
    update(previous=>({...previous,company:null}))
    setEditingAddress(null)
    setQuery({},{preventScrollReset:true})
    announce('Signed out of demo business account.')
  }

  function saveEditAccount(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    const f=firstName.trim()
    const l=lastName.trim()
    const em=email.trim()
    if(!f){setEditError('First Name must not be empty.');setEditFeedback('');return}
    if(!l){setEditError('Last Name must not be empty.');setEditFeedback('');return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){setEditError('Please enter a valid E-Mail address.');setEditFeedback('');return}
    const nextCompany:Company={
      company:companyName.trim()||`${f} ${l}`.trim(),
      contact:`${f} ${l}`.trim(),
      phone:phone.trim()||(state.company?.phone??demoCompany.phone),
      email:em,
      address:state.company?.address??demoCompany.address,
    }
    update(previous=>{
      const existingCustomers=getEffectiveCustomers(previous)
      const prevEmail=(previous.company?.email??'').toLowerCase()
      const prevComp=(previous.company?.company??'').toLowerCase()
      const updatedCustomers=existingCustomers.map(c=>
        (c.email.toLowerCase()===prevEmail||c.company.toLowerCase()===prevComp)
          ? {...c,company:nextCompany.company,contact:nextCompany.contact,phone:nextCompany.phone,email:nextCompany.email}
          : c
      )
      return {...previous,company:nextCompany,adminCustomers:updatedCustomers}
    })
    setEditError('')
    setEditFeedback('Success: Your account has been successfully updated.')
    announce('Account information updated.')
  }

  function savePassword(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(password.trim().length<4){setPwError('Password must be at least 4 characters long.');setPwFeedback('');return}
    if(password!==passwordConfirm){setPwError('Password confirmation does not match password!');setPwFeedback('');return}
    update(previous=>({...previous,accountPassword:password}))
    setPassword('')
    setPasswordConfirm('')
    setPwError('')
    setPwFeedback('Success: Your password has been successfully updated.')
    announce('Password updated.')
  }

  function saveNewsletter(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    update(previous=>({...previous,newsletter:newsletterChoice}))
    setNewsletterFeedback('Success: Your newsletter subscription has been successfully updated!')
    announce('Newsletter preference updated.')
  }

  function saveAffiliate(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(!affPayee.trim()){setAffError('Please enter a Payee / Account details value.');setAffFeedback('');return}
    if(!affAgree){setAffError('You must agree to the Affiliate Terms to continue.');setAffFeedback('');return}
    update(previous=>({
      ...previous,
      affiliate:{
        company:affCompany.trim(),
        website:affWebsite.trim(),
        taxId:affTaxId.trim(),
        paymentMethod:affMethod,
        payee:affPayee.trim(),
      },
    }))
    setAffError('')
    setAffFeedback('Success: Your affiliate account details have been updated.')
    announce('Affiliate account details saved.')
  }

  const favorites=state.favorites.flatMap(id=>{
    const item=liveProductMap.get(id)
    return item&&item.active!==false?[item]:[]
  })
  const adminMatchedOrders=state.company
    ? getEffectiveOrders(state).filter(o=>
        (o.companyName&&o.companyName.toLowerCase()===state.company!.company.toLowerCase())||
        (o.customerEmail&&o.customerEmail.toLowerCase()===state.company!.email.toLowerCase())
      )
    : []
  const orderMap=new Map<string,Order>()
  for(const o of [...state.orders,...adminMatchedOrders,...(state.company?.company===demoCompany.company?history:[])]){
    if(!orderMap.has(o.id)) orderMap.set(o.id,o)
  }
  const visibleOrders=Array.from(orderMap.values())

  const breadcrumbItems:{title:string;to?:string}[]=
    section==='Overview' ? [{title:'Account'}] :
    section==='Edit' ? [{title:'Account',to:'/account'},{title:'Edit Information'}] :
    section==='Password' ? [{title:'Account',to:'/account'},{title:'Change Password'}] :
    section==='PaymentMethods' ? [{title:'Account',to:'/account'},{title:'Payment Methods'}] :
    section==='Addresses'&&editingAddress ? [{title:'Account',to:'/account'},{title:'Address Book',to:'/account?tab=Addresses'},{title:editingAddress.id?'Edit Address':'Add Address'}] :
    section==='Addresses' ? [{title:'Account',to:'/account'},{title:'Address Book'}] :
    section==='Favorites' ? [{title:'Account',to:'/account'},{title:'My Wishlist'}] :
    section==='Orders' ? [{title:'Account',to:'/account'},{title:'Orders'}] :
    section==='Downloads' ? [{title:'Account',to:'/account'},{title:'Downloads'}] :
    section==='Subscriptions' ? [{title:'Account',to:'/account'},{title:'Subscriptions'}] :
    section==='RewardPoints' ? [{title:'Account',to:'/account'},{title:'Reward Points'}] :
    section==='Returns' ? [{title:'Account',to:'/account'},{title:'Returns'}] :
    section==='Transactions' ? [{title:'Account',to:'/account'},{title:'Your Transactions'}] :
    section==='Affiliate' ? [{title:'Account',to:'/account'},{title:'Affiliate'}] :
    [{title:'Account',to:'/account'},{title:'Newsletter'}]

  const sidebarItems:{key:AccountSection;label:string}[]=[
    {key:'Overview',label:'My Account'},
    {key:'Edit',label:'Edit Account'},
    {key:'Password',label:'Password'},
    {key:'Addresses',label:'Address Book'},
    {key:'Favorites',label:'Wish List'},
    {key:'Orders',label:'Order History'},
    {key:'Downloads',label:'Downloads'},
    {key:'Subscriptions',label:'Subscriptions'},
    {key:'RewardPoints',label:'Reward Points'},
    {key:'Returns',label:'Returns'},
    {key:'Transactions',label:'Transactions'},
    {key:'Newsletter',label:'Newsletter'},
  ]

  return <div className="wrap page account-page">
    <Breadcrumbs items={breadcrumbItems}/>

    <div className="account-layout">
      <div className="account-main">
        {!state.company ? (
          <div className="account-guest-bar">
            <span>Browse your account sections below, or sign in with the sample business to explore demo orders and company defaults.</span>
            <div className="account-guest-actions">
              <button type="button" className="checkout-demo-fill" onClick={signInDemo}>Use demo business</button>
              <Link className="account-signin-link" to="/sign-in">Business sign-in</Link>
            </div>
          </div>
        ) : (
          <div className="account-signed-bar">
            Signed in as <strong>{state.company.company}</strong> ({state.company.email})
          </div>
        )}

        {section==='Overview'&&(
          <section className="account-overview">
            <h1>My Account</h1>

            <div className="account-link-group">
              <h2>My Account</h2>
              <ul>
                <li><button type="button" onClick={()=>goToSection('Edit')}>Edit your account information</button></li>
                <li><button type="button" onClick={()=>goToSection('Password')}>Change your password</button></li>
                <li><button type="button" onClick={()=>goToSection('PaymentMethods')}>Stored payment methods</button></li>
                <li><button type="button" onClick={()=>goToSection('Addresses')}>Modify your address book entries</button></li>
                <li><button type="button" onClick={()=>goToSection('Favorites')}>Modify your wish list</button></li>
              </ul>
            </div>

            <div className="account-link-group">
              <h2>My Orders</h2>
              <ul>
                <li><button type="button" onClick={()=>goToSection('Orders')}>View your order history</button></li>
                <li><button type="button" onClick={()=>goToSection('Subscriptions')}>Subscriptions</button></li>
                <li><button type="button" onClick={()=>goToSection('Downloads')}>Downloads</button></li>
                <li><button type="button" onClick={()=>goToSection('RewardPoints')}>Your Reward Points</button></li>
                <li><button type="button" onClick={()=>goToSection('Returns')}>View your return requests</button></li>
                <li><button type="button" onClick={()=>goToSection('Transactions')}>Your Transactions</button></li>
              </ul>
            </div>

            <div className="account-link-group">
              <h2>My Affiliate Account</h2>
              <ul>
                <li><button type="button" onClick={()=>goToSection('Affiliate')}>Register for an affiliate account</button></li>
              </ul>
            </div>

            <div className="account-link-group">
              <h2>Newsletter</h2>
              <ul>
                <li><button type="button" onClick={()=>goToSection('Newsletter')}>Subscribe / unsubscribe to newsletter</button></li>
              </ul>
            </div>
          </section>
        )}

        {section==='Edit'&&(
          <section className="account-screen">
            <h1>My Account Information</h1>
            <h2 className="account-subhead">Your Personal Details</h2>
            {editError&&<div className="account-alert is-error" role="alert">{editError}</div>}
            {editFeedback&&<div className="account-alert is-success" role="status">{editFeedback}</div>}
            <form className="account-form" noValidate onSubmit={saveEditAccount}>
              <div className="account-form-row">
                <label htmlFor="edit-first">First Name</label>
                <input id="edit-first" type="text" placeholder="First Name" value={firstName} onChange={e=>{setFirstName(e.target.value);setEditError('')}} required/>
              </div>
              <div className="account-form-row">
                <label htmlFor="edit-last">Last Name</label>
                <input id="edit-last" type="text" placeholder="Last Name" value={lastName} onChange={e=>{setLastName(e.target.value);setEditError('')}} required/>
              </div>
              <div className="account-form-row">
                <label htmlFor="edit-email">E-Mail</label>
                <input id="edit-email" type="email" placeholder="E-Mail" value={email} onChange={e=>{setEmail(e.target.value);setEditError('')}} required/>
              </div>
              <div className="account-form-row">
                <label htmlFor="edit-company">Company</label>
                <input id="edit-company" type="text" placeholder="Company (optional)" value={companyName} onChange={e=>setCompanyName(e.target.value)}/>
              </div>
              <div className="account-form-row">
                <label htmlFor="edit-phone">Telephone</label>
                <input id="edit-phone" type="tel" placeholder="Telephone" value={phone} onChange={e=>setPhone(e.target.value)}/>
              </div>
              <div className="account-actions-bar">
                <button type="button" className="account-btn-back" onClick={()=>goToSection('Overview')}>Back</button>
                <button type="submit" className="account-btn-continue">CONTINUE</button>
              </div>
            </form>
          </section>
        )}

        {section==='Password'&&(
          <section className="account-screen">
            <h1>Change Password</h1>
            <h2 className="account-subhead">Your Password</h2>
            {pwError&&<div className="account-alert is-error" role="alert">{pwError}</div>}
            {pwFeedback&&<div className="account-alert is-success" role="status">{pwFeedback}</div>}
            <form className="account-form" noValidate onSubmit={savePassword}>
              <div className="account-form-row">
                <label htmlFor="pw-new">Password</label>
                <input id="pw-new" type="password" placeholder="Password" value={password} onChange={e=>{setPassword(e.target.value);setPwError('')}} required/>
              </div>
              <div className="account-form-row">
                <label htmlFor="pw-confirm">Password Confirm</label>
                <input id="pw-confirm" type="password" placeholder="Password Confirm" value={passwordConfirm} onChange={e=>{setPasswordConfirm(e.target.value);setPwError('')}} required/>
              </div>
              <div className="account-actions-bar">
                <button type="button" className="account-btn-back" onClick={()=>goToSection('Overview')}>Back</button>
                <button type="submit" className="account-btn-continue">CONTINUE</button>
              </div>
            </form>
          </section>
        )}

        {section==='Addresses'&&(
          <AddressBook
            onBack={()=>goToSection('Overview')}
            editing={editingAddress}
            setEditing={setEditingAddress}
          />
        )}

        {section==='Favorites'&&(
          <section className="account-screen">
            <h1>My Wishlist</h1>
            {favorites.length ? (
              <div className="account-table-wrap">
                <table className="account-data-table wishlist-table">
                  <thead>
                    <tr>
                      <th>IMAGE</th>
                      <th>PRODUCT NAME</th>
                      <th>MODEL</th>
                      <th>STOCK</th>
                      <th>UNIT PRICE</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {favorites.map(item=>(
                      <tr key={item.id}>
                        <td data-label="IMAGE" className="wishlist-img-cell">
                          <Link className="wishlist-thumb" to={'/product/'+item.slug}>
                            <img src={productImageSrc(item.photo)} alt={item.name} width={52} height={52}/>
                          </Link>
                        </td>
                        <td data-label="PRODUCT NAME" className="wishlist-name-cell">
                          <Link className="wishlist-name" to={'/product/'+item.slug}>{item.name}</Link>
                        </td>
                        <td data-label="MODEL">{item.number}</td>
                        <td data-label="STOCK">{item.available?'In Stock':'On Request'}</td>
                        <td data-label="UNIT PRICE" className="wishlist-price-cell">
                          <span className="wishlist-price">{item.price>0?money(item.price):'On req.'}</span>
                        </td>
                        <td data-label="ACTION" className="wishlist-action-cell">
                          <div className="wishlist-action-stack">
                            <button
                              type="button"
                              className="wishlist-add-btn"
                              disabled={!item.available}
                              onClick={()=>{
                                update(previous=>({...previous,cart:setQuantity(previous.cart,item.id,(previous.cart[item.id]??0)+1)}))
                                showAddedPopup(item,1)
                                announce('Added '+item.name+' to cart.')
                              }}
                            >
                              ADD TO CART
                            </button>
                            <button
                              type="button"
                              className="wishlist-remove-btn"
                              onClick={()=>{
                                update(previous=>({...previous,favorites:previous.favorites.filter(id=>id!==item.id)}))
                                announce('Removed '+item.name+' from wish list.')
                              }}
                            >
                              REMOVE
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="account-empty-msg">Your wish list is empty. Save products from the <Link className="account-signin-link" to="/shop">catalog</Link> using the heart button.</p>
            )}
            <div className="account-actions-bar is-end">
              <button type="button" className="account-btn-continue" onClick={()=>goToSection('Overview')}>CONTINUE</button>
            </div>
          </section>
        )}

        {section==='Orders'&&(
          <section className="account-screen">
            <h1>Orders</h1>
            {visibleOrders.length ? (
              <>
                <div className="account-table-wrap">
                  <table className="account-data-table orders-table">
                    <thead>
                      <tr>
                        <th className="is-right">ORDER ID</th>
                        <th className="is-right">NO. OF PRODUCTS</th>
                        <th>STATUS</th>
                        <th className="is-right">TOTAL</th>
                        <th>DATE ADDED</th>
                        <th aria-label="Order details"/>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleOrders.map(order=>{
                        const productCount=order.lines.reduce((sum,line)=>sum+line.quantity,0)
                        const addedDate=new Intl.DateTimeFormat('en-GB').format(new Date(order.date))
                        return (
                          <tr key={order.id}>
                            <td data-label="ORDER ID" className="is-right">
                              <Link className="orders-id-link" to={'/order/'+order.id}>#{order.id}</Link>
                            </td>
                            <td data-label="NO. OF PRODUCTS" className="is-right">{productCount}</td>
                            <td data-label="STATUS">{timeline(order.fulfillment)[order.status]}</td>
                            <td data-label="TOTAL" className="is-right">{money(subtotal(order.lines))}</td>
                            <td data-label="DATE ADDED">{addedDate}</td>
                            <td data-label="VIEW" className="orders-view-cell">
                              <Link className="orders-view-btn" to={'/order/'+order.id} aria-label={'View order '+order.id} title="View order">
                                <Eye size={16} strokeWidth={1.9}/>
                              </Link>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="orders-showing">Showing 1 to {visibleOrders.length} of {visibleOrders.length} (1 Pages)</p>
              </>
            ) : (
              <div className="account-orders-empty">
                <p className="account-empty-msg">You have not made any previous orders yet.</p>
                <button type="button" className="checkout-demo-fill" onClick={signInDemo}>Use demo business</button>
              </div>
            )}
            <div className="account-actions-bar is-end">
              <button type="button" className="account-btn-continue" onClick={()=>goToSection('Overview')}>CONTINUE</button>
            </div>
          </section>
        )}

        {section==='PaymentMethods'&&(
          <section className="account-screen">
            <h1>Stored Payment Methods</h1>
            <p className="account-empty-msg">You have no stored payment methods in your account.</p>
            <div className="account-actions-bar is-end">
              <button type="button" className="account-btn-continue" onClick={()=>goToSection('Overview')}>CONTINUE</button>
            </div>
          </section>
        )}

        {section==='Downloads'&&(
          <section className="account-screen">
            <h1>Account Downloads</h1>
            <p className="account-empty-msg">You have not made any previous downloadable orders!</p>
            <div className="account-actions-bar is-end">
              <button type="button" className="account-btn-continue" onClick={()=>goToSection('Overview')}>CONTINUE</button>
            </div>
          </section>
        )}

        {section==='Subscriptions'&&(
          <section className="account-screen">
            <h1>Subscriptions</h1>
            <p className="account-empty-msg">No recurring subscriptions found!</p>
            <div className="account-actions-bar is-end">
              <button type="button" className="account-btn-continue" onClick={()=>goToSection('Overview')}>CONTINUE</button>
            </div>
          </section>
        )}

        {section==='RewardPoints'&&(
          <section className="account-screen">
            <h1>Your Reward Points</h1>
            <p className="account-lead-line">Your total number of reward points is: <strong>0</strong>.</p>
            <div className="account-table-wrap">
              <table className="account-data-table account-ledger-table">
                <thead>
                  <tr>
                    <th>DATE ADDED</th>
                    <th>DESCRIPTION</th>
                    <th className="is-right">POINTS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={3} className="account-table-empty">You do not have any reward points!</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="orders-showing">Showing 0 to 0 of 0 (0 Pages)</p>
            <div className="account-actions-bar is-end">
              <button type="button" className="account-btn-continue" onClick={()=>goToSection('Overview')}>CONTINUE</button>
            </div>
          </section>
        )}

        {section==='Returns'&&(
          <section className="account-screen">
            <h1>Returns</h1>
            <p className="account-empty-msg">You have not made any previous returns!</p>
            <div className="account-actions-bar is-end">
              <button type="button" className="account-btn-continue" onClick={()=>goToSection('Overview')}>CONTINUE</button>
            </div>
          </section>
        )}

        {section==='Transactions'&&(
          <section className="account-screen">
            <h1>Your Transactions</h1>
            <p className="account-lead-line">Your current balance is: <strong>{money(0)}</strong>.</p>
            <div className="account-table-wrap">
              <table className="account-data-table account-ledger-table">
                <thead>
                  <tr>
                    <th>DATE ADDED</th>
                    <th>DESCRIPTION</th>
                    <th className="is-right">AMOUNT (EUR)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={3} className="account-table-empty">You do not have any transactions!</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="orders-showing">Showing 0 to 0 of 0 (0 Pages)</p>
            <div className="account-actions-bar is-end">
              <button type="button" className="account-btn-continue" onClick={()=>goToSection('Overview')}>CONTINUE</button>
            </div>
          </section>
        )}

        {section==='Affiliate'&&(
          <section className="account-screen">
            <h1>Your Affiliate Account</h1>
            <h2 className="account-subhead">My Affiliate Account</h2>
            {affError&&<div className="account-alert is-error" role="alert">{affError}</div>}
            {affFeedback&&<div className="account-alert is-success" role="status">{affFeedback}</div>}
            <form className="account-form" noValidate onSubmit={saveAffiliate}>
              <div className="account-form-row">
                <label htmlFor="aff-company">Company</label>
                <input id="aff-company" type="text" placeholder="Company" value={affCompany} onChange={e=>setAffCompany(e.target.value)}/>
              </div>
              <div className="account-form-row">
                <label htmlFor="aff-site">Web Site</label>
                <input id="aff-site" type="text" placeholder="Web Site" value={affWebsite} onChange={e=>setAffWebsite(e.target.value)}/>
              </div>
              <div className="account-form-row">
                <label htmlFor="aff-tax">Tax ID</label>
                <input id="aff-tax" type="text" placeholder="Tax ID" value={affTaxId} onChange={e=>setAffTaxId(e.target.value)}/>
              </div>
              <div className="account-form-row">
                <span className="account-row-label">Payment Method</span>
                <div className="account-radio-group" role="radiogroup" aria-label="Payment Method">
                  {(['Cheque','PayPal','Bank Transfer'] as const).map(method=>(
                    <label className="account-radio" key={method}>
                      <input type="radio" name="affPaymentMethod" checked={affMethod===method} onChange={()=>setAffMethod(method)}/>
                      <span>{method}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="account-form-row">
                <label htmlFor="aff-payee">{affMethod==='PayPal'?'PayPal Email Account':affMethod==='Bank Transfer'?'Bank / IBAN Details':'Cheque Payee Name'}</label>
                <input id="aff-payee" type="text" placeholder={affMethod==='PayPal'?'PayPal Email Account':affMethod==='Bank Transfer'?'Bank / IBAN Details':'Cheque Payee Name'} value={affPayee} onChange={e=>{setAffPayee(e.target.value);setAffError('')}} required/>
              </div>
              <div className="account-form-row">
                <span className="account-row-label"/>
                <label className="account-check-inline">
                  <input type="checkbox" checked={affAgree} onChange={e=>{setAffAgree(e.target.checked);setAffError('')}}/>
                  <span>I have read and agree to the <strong>Affiliate Terms</strong></span>
                </label>
              </div>
              <div className="account-actions-bar">
                <button type="button" className="account-btn-back" onClick={()=>goToSection('Overview')}>Back</button>
                <button type="submit" className="account-btn-continue">CONTINUE</button>
              </div>
            </form>
          </section>
        )}

        {section==='Newsletter'&&(
          <section className="account-screen">
            <h1>Newsletter Subscription</h1>
            {newsletterFeedback&&<div className="account-alert is-success" role="status">{newsletterFeedback}</div>}
            <form className="account-form" onSubmit={saveNewsletter}>
              <div className="account-form-row">
                <span className="account-row-label">Subscribe</span>
                <div className="account-radio-group" role="radiogroup" aria-label="Subscribe to newsletter">
                  <label className="account-radio">
                    <input type="radio" name="newsletter" checked={newsletterChoice} onChange={()=>setNewsletterChoice(true)}/>
                    <span>Yes</span>
                  </label>
                  <label className="account-radio">
                    <input type="radio" name="newsletter" checked={!newsletterChoice} onChange={()=>setNewsletterChoice(false)}/>
                    <span>No</span>
                  </label>
                </div>
              </div>
              <div className="account-actions-bar">
                <button type="button" className="account-btn-back" onClick={()=>goToSection('Overview')}>Back</button>
                <button type="submit" className="account-btn-continue">CONTINUE</button>
              </div>
            </form>
          </section>
        )}
      </div>

      <aside className="account-sidebar" aria-label="Account sections">
        <nav className="account-sidebar-card">
          {sidebarItems.map(item=>(
            <button
              key={item.key}
              type="button"
              className={'account-sidebar-item'+(section===item.key?' is-active':'')}
              aria-current={section===item.key?'page':undefined}
              onClick={()=>goToSection(item.key)}
            >
              {item.label}
            </button>
          ))}
          {state.company ? (
            <button type="button" className="account-sidebar-item" onClick={handleLogout}>Logout</button>
          ) : (
            <Link className="account-sidebar-item" to="/sign-in">Business Sign-In</Link>
          )}
        </nav>
      </aside>
    </div>
  </div>
}
