import { useEffect, useState } from 'react'

export default function Admin(){
  const [ingredients, setIngredients] = useState([])
  const [menus, setMenus] = useState([])
  const [name, setName] = useState('')
  const [price, setPrice] = useState(0)
  const [selIngredients, setSelIngredients] = useState({})

  useEffect(()=>{ fetchAll() },[])
  async function fetchAll(){
    const r1 = await fetch('/api/ingredients')
    setIngredients(await r1.json())
    const r2 = await fetch('/api/menus')
    setMenus(await r2.json())
  }

  function toggleIng(id){
    setSelIngredients(prev=> ({...prev, [id]: prev[id]? undefined: 1}))
  }

  async function createMenu(){
    const ingredientsArr = Object.keys(selIngredients).map(k=> ({id: Number(k), qty: selIngredients[k]||1}))
    const res = await fetch('/api/menus', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({name, price: Number(price), ingredients: ingredientsArr})})
    if(!res.ok){ alert('gagal'); return }
    setName(''); setPrice(0); setSelIngredients({})
    fetchAll()
  }

  async function addIngredient(){
    const n = prompt('Nama bahan (contoh: Gula):')
    if(!n) return
    const stock = Number(prompt('Stock awal (angka):', '10')||10)
    await fetch('/api/ingredients', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({name:n, stock})})
    fetchAll()
  }

  return (
    <div className="container">
      <h1>Admin - CRUD Menu & Bahan</h1>
      <div style={{display:'flex', gap:20}}>
        <div style={{width:400}}>
          <h3>Bahan</h3>
          <button onClick={addIngredient}>Tambah Bahan</button>
          {ingredients.map(i=> <div key={i.id}>{i.name} - stok: {i.stock}</div>)}
        </div>
        <div style={{flex:1}}>
          <h3>Buat Menu</h3>
          <div>Nama: <input value={name} onChange={e=>setName(e.target.value)} /></div>
          <div>Harga: <input type="number" value={price} onChange={e=>setPrice(e.target.value)} /></div>
          <div>
            <h4>Pilih Bahan</h4>
            {ingredients.map(ing=> (
              <label key={ing.id} style={{display:'block'}}>
                <input type="checkbox" checked={!!selIngredients[ing.id]} onChange={()=>toggleIng(ing.id)} /> {ing.name} (stok: {ing.stock})
              </label>
            ))}
          </div>
          <button onClick={createMenu}>Simpan Menu</button>

          <h3 style={{marginTop:20}}>Daftar Menu</h3>
          {menus.map(m=> (
            <div key={m.id} style={{padding:8, borderBottom:'1px solid #ddd'}}>
              <b>{m.name}</b> - Rp{m.price} - Available: {m.available? 'Ya':'Tidak'}
              <div style={{fontSize:12}}>Bahan: {m.ingredients.map(i=> i.name).join(', ')}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{marginTop:20}}><a href="/">Kembali ke POS</a></div>
    </div>
  )
}
