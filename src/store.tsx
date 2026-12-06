import {createContext,useContext,type ReactNode} from 'react'
import type {Product} from './catalog'
import type {State} from './model'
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
