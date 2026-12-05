import {createContext,useContext,type ReactNode} from 'react'
import type {State} from './model'
type Store = {
  state:State
  update:(change:(previous:State)=>State)=>void
  announce:(message:string)=>void
  cartOpen:boolean
  addedCount:number
  openCart:(added?:number)=>void
  closeCart:()=>void
}
const Context=createContext<Store|null>(null)
export function StoreProvider({value,children}:{value:Store;children:ReactNode}) {
  return <Context.Provider value={value}>{children}</Context.Provider>
}
export function useStore(){return useContext(Context)!}
