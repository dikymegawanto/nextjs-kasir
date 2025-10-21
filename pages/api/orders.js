import prisma from '../../lib/prisma'

export default async function handler(req, res){
  if(req.method === 'POST'){
    const { items } = req.body
    if(!Array.isArray(items) || items.length===0) return res.status(400).json({ error: 'items required' })

    // Validate availability
    for(const it of items){
      const menu = await prisma.menu.findUnique({ where:{ id: it.menuId }, include:{ MenuIngredient:{ include:{ ingredient:true } } } })
      if(!menu) return res.status(400).json({ error: 'Menu not found' })
      for(const mi of menu.MenuIngredient){
        const need = mi.qty * (it.qty || 1)
        if(mi.ingredient.stock < need) return res.status(400).json({ error: `Bahan ${mi.ingredient.name} tidak cukup untuk menu ${menu.name}` })
      }
    }

    // Reduce stock and create order inside a transaction
    const tx = await prisma.$transaction(async (prismaTx) => {
      // reduce stocks
      for(const it of items){
        const menu = await prismaTx.menu.findUnique({ where:{ id: it.menuId }, include:{ MenuIngredient:{ include:{ ingredient:true } } } })
        for(const mi of menu.MenuIngredient){
          const need = mi.qty * (it.qty || 1)
          await prismaTx.ingredient.update({ where:{ id: mi.ingredientId }, data:{ stock: { decrement: need } } })
        }
      }

      // create order
      let total = 0
      const order = await prismaTx.order.create({ data:{ total: 0, paid: false } })
      for(const it of items){
        const menu = await prismaTx.menu.findUnique({ where:{ id: it.menuId } })
        const price = menu.price
        total += price * (it.qty || 1)
        await prismaTx.orderItem.create({ data:{ orderId: order.id, menuId: menu.id, qty: it.qty || 1, price } })
      }
      const updated = await prismaTx.order.update({ where:{ id: order.id }, data:{ total } })
      return updated
    })

    const full = await prisma.order.findUnique({ where:{ id: tx.id }, include:{ items:{ include:{ menu:true } } } })
    return res.json(full)
  }

  if(req.method === 'GET'){
    const orders = await prisma.order.findMany({ orderBy:{ createdAt:'desc' }, include:{ items:{ include:{ menu:true } } } })
    return res.json(orders)
  }

  res.status(405).end()
}
