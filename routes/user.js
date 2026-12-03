const express = require('express');
const router = express.Router()
const { orderPage, orderDetails, getProfile, getTrash } = require('../controllers/user');
const auth = require('../middleware/auth');

router.use(auth)

router.get("/orders", orderPage )

router.get("/orders/:id", orderDetails )

router.get("/profile", getProfile )

router.get("/my-trash", getTrash )

module.exports = router;