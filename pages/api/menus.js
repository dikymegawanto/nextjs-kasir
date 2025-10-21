import prisma from '../../lib/prisma'

export default async function handler(req, res){
  if(req.method === 'GET'){
    const menus = await prisma.menu.findMany({ include:{ MenuIngredient:{ include:{ingredient:true}} } })
    const transformed = menus.map(m=>{
      const available = m.MenuIngredient.every(mi=> mi.ingredient.stock >= mi.qty )
      return {
        id:m.id, name:m.name, price:m.price, available, ingredients: m.MenuIngredient.map(i=>({name:i.ingredient.name, qty:i.qty, id:i.ingredient.id}))
      }
    })
    return res.json(transformed)
  }

  if(req.method === 'POST'){
    const { name, price, ingredients } = req.body
    if(!name) return res.status(400).json({ error: 'name required' })
    const menu = await prisma.menu.create({ data: { name, price: Number(price)||0 } })
    if(Array.isArray(ingredients)){
      for(const ing of ingredients){
        await prisma.menuIngredient.create({ data:{ menuId: menu.id, ingredientId: Number(ing.id), qty: Number(ing.qty)||1 } })
      }
    }
    const m = await prisma.menu.findUnique({ where:{ id: menu.id }, include:{ MenuIngredient:{ include:{ ingredient:true } } } })
    return res.json(m)
  }

  res.status(405).end()
}
