const router = require('express').Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// GET ALL PRODUCTS
router.get('/', async (req, res) => {
    try {
        const products = await Product.findAll();
        res.send(products);
    } catch (err) {
        res.status(400).send(err);
    }
});

// GET PRODUCT DETAILS
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) return res.status(404).send('Product not found');
        res.send(product);
    } catch (err) {
        res.status(400).send(err);
    }
});

// CREATE PRODUCT (Protected)
router.post('/', auth, async (req, res) => {
    try {
        const product = await Product.create({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            imageUrl: req.body.imageUrl,
            userId: req.user.id
        });
        res.send(product);
    } catch (err) {
        res.status(400).send(err);
    }
});

// UPDATE PRODUCT (Protected)
router.put('/:id', auth, async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) return res.status(404).send('Product not found');

        // Optional: Check if user owns the product
        if (product.userId !== req.user.id) return res.status(403).send('Access denied');

        await product.update(req.body);
        res.send(product);
    } catch (err) {
        res.status(400).send(err);
    }
});

// DELETE PRODUCT (Protected)
router.delete('/:id', auth, async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) return res.status(404).send('Product not found');

        // Optional: Check if user owns the product
        if (product.userId !== req.user.id) return res.status(403).send('Access denied');

        await product.destroy();
        res.send('Product deleted');
    } catch (err) {
        res.status(400).send(err);
    }
});

module.exports = router;
