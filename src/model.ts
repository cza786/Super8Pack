import {byId} from './catalog.ts'
export const DELIVERY_MINIMUM = 30000
// getRandomValues also works when reviewing the demo over local-network HTTP.
export function randomId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)),byte=>byte.toString(16).padStart(2,'0')).join('').toUpperCase()
}
export const money = (cents:number) => new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(cents/100)
export type Address = {
  id:string
  label:string
  street:string
  city:string
  postcode:string
  eligible:boolean
  firstName?:string
  lastName?:string
  company?:string
  address2?:string
  country?:string
  region?:string
  isDefault?:boolean
}
export type Company = {company:string; contact:string; phone:string; email:string; address:string}
export const companyFields: {key:keyof Company; label:string; type:string}[] = [
  {key:'company',label:'Company name',type:'text'}, {key:'contact',label:'Contact person',type:'text'},
  {key:'address',label:'Business address',type:'text'}, {key:'phone',label:'Phone',type:'tel'}, {key:'email',label:'Email',type:'email'}
]
export const demoCompany:Company = {company:'Example Bistro GmbH',contact:'Alex Muster',address:'Musterstraße 8, 10115 Berlin',phone:'+49 30 00000000',email:'orders@example.test'}
export const demoAddresses:Address[] = [
  {id:'demo-local',label:'Eligible demo address',street:'Musterstraße 8',city:'Berlin',postcode:'10115',eligible:true},
  {id:'demo-away',label:'Out-of-area demo address',street:'Beispielweg 12',city:'Hamburg',postcode:'20095',eligible:false}
]
export type Cart = Record<string,number>
export type Fulfillment = 'Pickup'|'Delivery'
export const payments = ['Invoice','Credit card','PayPal'] as const
export type Payment = typeof payments[number]
export type Line = {id:string; name:string; number:string; unit:string; contents:string; quantity:number; price:number}
export type Order = {id:string; date:string; lines:Line[]; fulfillment:Fulfillment; payment:Payment; address?:Address; status:number}
export type AffiliateInfo = {company:string; website:string; taxId:string; paymentMethod:'Cheque'|'PayPal'|'Bank Transfer'; payee:string}
export type State = {cart:Cart; favorites:string[]; company:Company|null; addresses:Address[]; orders:Order[]; newsletter?:boolean; accountPassword?:string; affiliate?:AffiliateInfo}
export function cartLines(cart:Cart) {
  return Object.entries(cart).flatMap(([id,quantity])=>{
    const item=byId.get(id)
    return item&&Number.isSafeInteger(quantity)&&quantity>0?[{...item,quantity}]:[]
  })
}
export const subtotal = (lines:Line[]) => lines.reduce((sum,line)=>sum+line.price*line.quantity,0)
export function delivery(total:number,address?:Address) {
  return {remaining:Math.max(0,DELIVERY_MINIMUM-total), eligible:total>=DELIVERY_MINIMUM&&address?.eligible===true}
}
export function setQuantity(cart:Cart,id:string,quantity:number) {
  const next={...cart}
  if(quantity===0) delete next[id]
  else if(Number.isSafeInteger(quantity)&&quantity>0) next[id]=Math.min(quantity,9999)
  return next
}
function historyLine(id:string,quantity:number,price:number):Line {
  const item=byId.get(id)!
  return {id,name:item.name,number:item.number,unit:item.unit,contents:item.contents,price,quantity}
}
export const history:Order[] = [
  {id:'DEMO-HISTORY-02',date:'2026-11-19T12:00:00Z',lines:[historyLine('001-hamburger-rice-box-small',4,1700),historyLine('043-salad-bowl-b3',2,3800),historyLine('001p-hamburger-box-paper-white',2,6900)],fulfillment:'Delivery',payment:'Invoice',address:demoAddresses[0],status:3},
  {id:'DEMO-HISTORY-01',date:'2026-11-12T12:00:00Z',lines:[historyLine('479ht-3-ply-napkin-ht-orange',1,4500),historyLine('001-hamburger-rice-box-small',2,1900)],fulfillment:'Pickup',payment:'Invoice',status:2}
]
export const emptyState:State = {cart:{},favorites:[],company:null,addresses:demoAddresses,orders:[],newsletter:false}
export function reorder(cart:Cart,order:Order) {
  const messages:string[]=[]
  let next=cart
  for(const line of order.lines) {
    const item=byId.get(line.id)
    if(!item?.available) {messages.push(line.name+' is unavailable and was skipped.');continue}
    if(item.price!==line.price) messages.push(item.name+' changed from '+money(line.price)+' to '+money(item.price)+' net per '+item.unit+'.')
    next=setQuantity(next,item.id,(next[item.id]??0)+line.quantity)
  }
  return {cart:next,messages}
}
const storageKey='super8-store-v1'
export function loadState():State {
  try {return {...emptyState,...JSON.parse(localStorage.getItem(storageKey)??'{}')}}
  catch {return emptyState}
}
export function saveState(state:State) {localStorage.setItem(storageKey,JSON.stringify(state))}
export function timeline(method:Fulfillment) {
  return method==='Pickup'?['Received','Processing','Ready for pickup']:['Received','Processing','Out for delivery','Delivered']
}
export const dateLabel=(date:string)=>new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short'}).format(new Date(date))
