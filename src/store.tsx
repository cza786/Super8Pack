import {createContext,useContext,useMemo,type ReactNode} from 'react'
import type {Product} from './catalog'
import {
  getEffectiveCategories,
  getEffectiveDeliveryRules,
  getEffectiveProducts,
  type LiveProduct,
} from './adminData'
import type {AdminCategoryNode,State} from './model'

type AddedPopup = { item: Product; quantity: number } | null
type Store = {
  state:State
  update:(change:(previous:State)=>State)=>void
  announce:(message:string)=>void
  cartOpen:boolean
  addedCount:number
  openCart:(added?:number)=>void
  closeCart:()=>void
  addedPopup:AddedPopup
  showAddedPopup:(item:Product, quantity?:number)=>void
  closeAddedPopup:()=>void
}
const Context=createContext<Store|null>(null)
export function StoreProvider({value,children}:{value:Store;children:ReactNode}) {
  return <Context.Provider value={value}>{children}</Context.Provider>
}
export function useStore(){return useContext(Context)!}

export function useLiveCatalog() {
  const {state} = useStore()
  const allProducts = useMemo<LiveProduct[]>(() => getEffectiveProducts(state, true), [state.productOverrides, state.customProducts])
  const liveProducts = useMemo<LiveProduct[]>(() => allProducts.filter(p => p.active !== false), [allProducts])
  const liveProductMap = useMemo(() => new Map<string, LiveProduct>(allProducts.map(p => [p.id, p])), [allProducts])
  const liveCategories = useMemo<AdminCategoryNode[]>(() => getEffectiveCategories(state), [state.adminCategories])
  const deliveryRules = useMemo(() => getEffectiveDeliveryRules(state), [state.deliveryRules])
  return {allProducts, liveProducts, liveProductMap, liveCategories, deliveryRules}
}
