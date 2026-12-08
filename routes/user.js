const express = require('express');
const router = express.Router()
const { orderPage, orderDetails, getProfile, getTrash, getInvoice, getPortfolio } = require('../controllers/user');
const auth = require('../middleware/auth');

router.use(auth)

router.get("/", getProfile )

router.get("/orders", orderPage )

router.get("/orders/:id", orderDetails )

router.get("/my-trash", getTrash )

router.get("/orders/:id/invoice", getInvoice)

router.get("/portfolio", getPortfolio)

module.exports = router;