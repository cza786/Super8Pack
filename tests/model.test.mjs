import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cartLines,delivery,demoAddresses,history,reorder,subtotal} from '../src/model.ts'
import {catalogScope,featuredCategories,results} from '../src/catalog.ts'

test('cart demo and exact delivery boundary',()=>{
  const cart={'001pb-brown-hamburger-box-paper-w':4,'043-salad-bowl-b3':2}
  const total=subtotal(cartLines(cart))
  assert.equal(total,28400)
  assert.deepEqual(delivery(total,demoAddresses[0]),{remaining:1600,eligible:false})
  cart['043-salad-bowl-b3']=3
  const larger=subtotal(cartLines(cart))
  assert.equal(larger,32200)
  assert.equal(delivery(larger,demoAddresses[0]).eligible,true)
  assert.equal(delivery(larger,demoAddresses[1]).eligible,false)
  assert.equal(delivery(larger).eligible,false)
  assert.equal(delivery(29999,demoAddresses[0]).eligible,false)
  assert.equal(delivery(30000,demoAddresses[0]).eligible,true)
})
test('reorder uses current data and preserves historical prices',()=>{
  assert.match(reorder({},history[0]).messages[0],/changed/)
  assert.equal(history[0].lines[0].price,1700)
  const order=reorder({},history[1])
  assert.match(order.messages[0],/unavailable/)
  assert.deepEqual(order.cart,{'001-hamburger-rice-box-small':2})
})
test('filters select OR within an attribute and AND across attributes',()=>{
  const query=new URLSearchParams('department=takeaway&material=Bagasse&colour=Brown&stock=In+stock')
  const matched=results(catalogScope(query),query).map(item=>item.number)
  assert.equal(matched.includes('196040'),true)
  assert.equal(catalogScope(new URLSearchParams('q=196040')).length,1)
  assert.equal(catalogScope(new URLSearchParams('q=Pflaumenwein')).length>=5,true)
  assert.equal(catalogScope(new URLSearchParams('q=definitely-missing')).length,0)
})
test('featured categories map to valid non-empty catalog sections',()=>{
  assert.equal(featuredCategories.length,18)
  for(const item of featuredCategories){
    const matched=catalogScope(new URLSearchParams({department:item.department,category:item.category}))
    assert.equal(matched.length>0,true,`Expected products for ${item.category}`)
  }
})
