import { useEffect, useState } from 'react'

export default function POS(){
  const [menus, setMenus] = useState([])
  const [cart, setCart] = useState([])

  useEffect(()=>{ fetchMenus() },[])
  async function fetchMenus(){
    const r = await fetch('/api/menus')
    const data = await r.json()
    setMenus(data)
  }

  function addToCart(menu){
    if(!menu.available) return alert('Menu tidak tersedia')
    setCart(prev=>{
      const found = prev.find(p=>p.menuId===menu.id)
      if(found) return prev.map(p=> p.menuId===menu.id? {...p, qty:p.qty+1}:p)
      return [...prev, {menuId:menu.id, name:menu.name, qty:1, price:menu.price}]
    })
  }

  function removeItem(menuId){
    setCart(prev=> prev.filter(p=>p.menuId!==menuId))
  }

  async function checkout(){
    if(cart.length===0) return alert('Keranjang kosong')
    const items = cart.map(c=>({menuId:c.menuId, qty:c.qty}))
    const res = await fetch('/api/orders', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({items})})
    if(!res.ok){ const e = await res.json(); alert(e.error||'gagal') ; return }
    const order = await res.json()
    setCart([])
    // simple print
    const w = window.open('','_blank')
    w.document.write('<h1>Nota Belanja</h1>')
    w.document.write('<pre>'+JSON.stringify(order, null, 2)+'</pre>')
    w.print()
    w.close()
    fetchMenus()
  }

  return (
    <div className="container">
      <h1>POS Kasir</h1>
      <div style={{display:'flex', gap:20}}>
        <div style={{width:400}}>
          <h3>Menu</h3>
          {menus.map(m=> (
            <div key={m.id} style={{opacity: m.available?1:0.4, padding:'8px 0', borderBottom:'1px solid #eee'}}>
              <div><b>{m.name}</b> - Rp{m.price}</div>
              <div style={{fontSize:12}}>Bahan: {m.ingredients.map(i=> i.name).join(', ')}</div>
              <button onClick={()=>addToCart(m)} disabled={!m.available} style={{marginTop:6}}>Tambah</button>
            </div>
          ))}
        </div>
        <div style={{flex:1}}>
          <h3>Keranjang</h3>
          {cart.length===0 && <div>Keranjang kosong</div>}
          {cart.map(c=> (
            <div key={c.menuId} style={{padding:8, borderBottom:'1px solid #ddd'}}>
              {c.name} x{c.qty} <button onClick={()=>removeItem(c.menuId)} style={{marginLeft:8}}>Hapus</button>
            </div>
          ))}
          <div style={{marginTop:12}}>
            <button onClick={checkout} disabled={cart.length===0}>Checkout & Cetak</button>
          </div>
        </div>
      </div>
      <div style={{marginTop:20}}><a href="/self-order">Buka halaman Self-Order</a> | <a href="/admin" style={{marginLeft:8}}>Admin</a></div>
    </div>
  )
}
