import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Link,Route,Routes,useLocation,useNavigationType} from 'react-router-dom'
import {AddedToCartModal,CartDrawer,Footer,Header,Empty} from './components'
import type {Product} from './catalog'
import {Home,ProductPage,Shop} from './storefront'
import {Account,CartPage,Checkout,OrderPage,SignIn} from './buyer'
import {ContactPage} from './contact'
import {AdminPortal} from './admin/AdminPortal'
import {loadState,saveState,type State} from './model'
import {StoreProvider} from './store'
import './styles.css'

function RestoreScroll(){
  const location=useLocation()
  const navigation=useNavigationType()
  const positions=useRef(new Map<string,number>())
  const path=useRef('')
  useLayoutEffect(()=>{
    const saved=positions.current.get(location.key)
    if(navigation==='POP'&&saved!==undefined)window.scrollTo(0,saved)
    else if(path.current!==location.pathname||navigation==='PUSH')window.scrollTo(0,0)
    path.current=location.pathname
    let y=window.scrollY
    const remember=()=>{y=window.scrollY}
    window.addEventListener('scroll',remember,{passive:true})
    return ()=>{positions.current.set(location.key,y);window.removeEventListener('scroll',remember)}
  },[location.key,location.pathname,navigation])
  useEffect(()=>{
    history.scrollRestoration='manual'
    return ()=>{history.scrollRestoration='auto'}
  },[])
  return null
}
function App(){
  const [state,setState]=useState(loadState)
  const [message,setMessage]=useState('')
  const [cartOpen,setCartOpen]=useState(false)
  const [addedCount,setAddedCount]=useState(0)
  const [addedPopup,setAddedPopup]=useState<{item:Product;quantity:number}|null>(null)
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined)
  const latest=useRef(state)
  function announce(text:string){
    setMessage(text)
    clearTimeout(timer.current)
    timer.current=setTimeout(()=>setMessage(''),3200)
  }
  function openCart(added=0){
    setAddedPopup(null)
    setAddedCount(added)
    setCartOpen(true)
  }
  function closeCart(){
    setCartOpen(false)
    setAddedCount(0)
  }
  function showAddedPopup(item:Product,quantity=1){
    setCartOpen(false)
    setAddedPopup({item,quantity})
  }
  function closeAddedPopup(){
    setAddedPopup(null)
  }
  function update(change:(previous:State)=>State){
    const next=change(latest.current)
    latest.current=next
    try{saveState(next)}catch{announce('Changes are available for this session. Browser storage is unavailable.')}
    setState(next)
  }
  useEffect(()=>{
    const sync=()=>{latest.current=loadState();setState(latest.current)}
    window.addEventListener('storage',sync)
    return ()=>{window.removeEventListener('storage',sync);clearTimeout(timer.current)}
  },[])
  const location=useLocation()
  const isAdmin=location.pathname.startsWith('/admin')
  const [heroCategoriesOpen,setHeroCategoriesOpen]=useState(true)
  return <StoreProvider value={{state,update,announce,cartOpen,addedCount,openCart,closeCart,addedPopup,showAddedPopup,closeAddedPopup}}>
    <RestoreScroll/>
    {isAdmin ? (
      <Routes>
        <Route path="/admin/*" element={<AdminPortal/>}/>
      </Routes>
    ) : (
      <>
        <Header heroCategoriesOpen={heroCategoriesOpen} toggleHeroCategories={()=>setHeroCategoriesOpen(open=>!open)}/>
        {cartOpen&&<CartDrawer/>}
        {addedPopup&&<AddedToCartModal/>}
        <main id="main" tabIndex={-1}><Routes>
          <Route path="/" element={<Home categoriesOpen={heroCategoriesOpen}/>}/><Route path="/shop" element={<Shop/>}/>
          <Route path="/product/:slug" element={<ResetProduct><ProductPage/></ResetProduct>}/>
          <Route path="/cart" element={<CartPage/>}/><Route path="/sign-in" element={<SignIn/>}/>
          <Route path="/checkout" element={<Checkout/>}/><Route path="/order/:id" element={<OrderPage/>}/><Route path="/account" element={<Account/>}/><Route path="/contact" element={<ContactPage/>}/>
          <Route path="*" element={<div className="wrap page"><Empty title="Page not found" body="Return to the catalog to continue shopping."><Link className="button primary" to="/shop">Browse products</Link></Empty></div>}/>
        </Routes></main>
        <Footer/>
      </>
    )}
    <div aria-live="polite" role="status" className={message?'toast':'sr-only'}>{message}</div>
  </StoreProvider>
}
function ResetProduct({children}:{children:ReactNode}){
  const location=useLocation()
  return <div key={location.pathname}>{children}</div>
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><App/></BrowserRouter>)
