const { 
    getCart, 
    addToCart, 
    removeFromCart, 
    getCheckout, 
    successPage,
    createOrder
} = require('../controllers/cart');
const auth = require('../middleware/auth');

const router = require('express').Router();

router.use(auth)
router.get('/', getCart)
router.post('/add', addToCart)
router.post('/remove', removeFromCart)
router.get('/checkout', getCheckout)
router.post('/checkout', createOrder)
router.get('/success', successPage)

module.exports = router;