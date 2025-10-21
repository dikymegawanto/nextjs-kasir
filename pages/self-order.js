import { useEffect, useState } from 'react'

export default function SelfOrder(){
  const [menus, setMenus] = useState([])
  const [cart, setCart] = useState([])
  const [message, setMessage] = useState('')

  useEffect(()=>{ fetchMenus() },[])
  async function fetchMenus(){
    const r = await fetch('/api/menus')
    const data = await r.json()
    setMenus(data)
  }

  function add(menu){
    if(!menu.available) return setMessage('Menu tidak tersedia')
    setCart(prev=>{
      const found = prev.find(p=>p.menuId===menu.id)
      if(found) return prev.map(p=> p.menuId===menu.id? {...p, qty:p.qty+1}:p)
      return [...prev, {menuId:menu.id, name:menu.name, qty:1, price:menu.price}]
    })
    setMessage('')
  }

  async function submitOrder(){
    if(cart.length===0) return setMessage('Pilih menu terlebih dahulu')
    const items = cart.map(c=>({menuId:c.menuId, qty:c.qty}))
    const res = await fetch('/api/orders', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({items})})
    if(!res.ok){ const e = await res.json(); setMessage(e.error||'Gagal membuat order'); return }
    const order = await res.json()
    setCart([])
    setMessage('Order berhasil dikirim, silakan menunggu kasir. ID order: '+order.id)
  }

  return (
    <div className="container">
      <h1>Self-Order (Customer)</h1>
      {message && <div style={{marginBottom:10}}>{message}</div>}
      <div style={{display:'flex', gap:20}}>
        <div style={{width:400}}>
          <h3>Menu</h3>
          {menus.map(m=> (
            <div key={m.id} style={{opacity: m.available?1:0.4, padding:'8px 0', borderBottom:'1px solid #eee'}}>
              <div><b>{m.name}</b> - Rp{m.price}</div>
              <div style={{fontSize:12}}>Bahan: {m.ingredients.map(i=> i.name).join(', ')}</div>
              <button onClick={()=>add(m)} disabled={!m.available} style={{marginTop:6}}>Pilih</button>
            </div>
          ))}
        </div>
        <div style={{flex:1}}>
          <h3>Keranjang</h3>
          {cart.length===0 && <div>Keranjang kosong</div>}
          {cart.map(c=> (
            <div key={c.menuId} style={{padding:8, borderBottom:'1px solid #ddd'}}>
              {c.name} x{c.qty}
            </div>
          ))}
          <div style={{marginTop:12}}>
            <button onClick={submitOrder} disabled={cart.length===0}>Kirim Order ke Kasir</button>
          </div>
        </div>
      </div>
      <div style={{marginTop:20}}><a href="/">Kembali ke POS</a></div>
    </div>
  )
}
