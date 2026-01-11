const express = require('express')
const fs = require('fs')

const router = express.Router()
const PRODUCTS_FILE = './data/products.json'

router.get('/', (req, res) => {
  try{
    const products = JSON.parse(fs.readFileSync(PRODUCTS_FILE))
     const { category, search } = req.query;
    let filteredProducts = [...products];

    if (category && category !== 'all') {
      filteredProducts = filteredProducts.filter(p => 
        p.category.toLowerCase() === category.toLowerCase()
      );
    }
    if (search) {
      filteredProducts = filteredProducts.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase())
      );
    }
   res.json({ products: filteredProducts, total: filteredProducts.length });
}
catch (error) {
  console.error(error)
  res.status(500).json({ message: 'Internal server error' })
}
})

router.get('/:id', (req, res) => {
  try{
  const products = JSON.parse(fs.readFileSync(PRODUCTS_FILE))
  const numberParam=parseInt(req.params.id)
  const product = products.find(p => p.id === numberParam)
  if (!product) return res.status(404).json({ message: 'Not found' })
  res.json(product)
  }
  catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

module.exports = router
