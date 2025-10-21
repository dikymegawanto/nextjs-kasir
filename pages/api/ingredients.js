import prisma from '../../lib/prisma'

export default async function handler(req, res){
  if(req.method === 'GET'){
    const ing = await prisma.ingredient.findMany({orderBy:{id:'asc'}})
    return res.json(ing)
  }

  if(req.method === 'POST'){
    // body: { name, stock }
    const { name, stock } = req.body
    if(!name) return res.status(400).json({ error: 'name required' })
    const created = await prisma.ingredient.create({ data: { name, stock: Number(stock)||0 } })
    return res.json(created)
  }

  res.status(405).end()
}
