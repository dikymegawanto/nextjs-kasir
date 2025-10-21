const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main(){
  // WARNING: This seed clears tables (safe for dev only)
  await prisma.orderItem.deleteMany().catch(()=>{})
  await prisma.order.deleteMany().catch(()=>{})
  await prisma.menuIngredient.deleteMany().catch(()=>{})
  await prisma.menu.deleteMany().catch(()=>{})
  await prisma.ingredient.deleteMany().catch(()=>{})

  const es = await prisma.ingredient.create({data:{name:'Es', stock:50}})
  const gula = await prisma.ingredient.create({data:{name:'Gula', stock:50}})
  const teh = await prisma.ingredient.create({data:{name:'Teh', stock:30}})
  const kopi = await prisma.ingredient.create({data:{name:'Kopi', stock:30}})

  const menu1 = await prisma.menu.create({data:{name:'Es Teh', price:5000}})
  const menu2 = await prisma.menu.create({data:{name:'Es Kopi', price:8000}})

  await prisma.menuIngredient.createMany({data:[
    {menuId:menu1.id, ingredientId:es.id, qty:1},
    {menuId:menu1.id, ingredientId:gula.id, qty:1},
    {menuId:menu1.id, ingredientId:teh.id, qty:1},

    {menuId:menu2.id, ingredientId:es.id, qty:1},
    {menuId:menu2.id, ingredientId:gula.id, qty:1},
    {menuId:menu2.id, ingredientId:kopi.id, qty:1}
  ]})

  console.log('Seed complete')
}

main()
  .catch(e => { console.error(e); process.exit(1)})
  .finally(async () => { await prisma.$disconnect() })
