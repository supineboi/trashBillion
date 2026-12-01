const express = require('express');
const router = express.Router()
const { loginPage, signupPage, signup, login, logout, orderPage, orderDetails, getProfile, getTrash } = require('../controllers/user');
const auth = require('../middleware/auth');

router.get('/login', loginPage)

router.get('/signup', signupPage)

router.post("/signup", signup)

router.post("/login", login)

router.use(auth)

router.post('/logout', logout)

router.get("/orders", orderPage )

router.get("/orders/:id", orderDetails )

router.get("/profile", getProfile )

router.get("/my-trash", getTrash )

module.exports = router;