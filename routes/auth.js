const router = require('express').Router();
const { loginPage, signupPage, signup, login, logout, forgotPasswordPage, forgotPassword, resetPasswordPage, resetPassword } = require('../controllers/auth');
const auth = require('../middleware/auth');

router.get('/login', loginPage)

router.get('/signup', signupPage)

router.post("/signup", signup)

router.post("/login", login)

router.get('/forgot-password', forgotPasswordPage)

router.post('/forgot-password', forgotPassword)

router.get('/reset-password', resetPasswordPage)

router.post('/reset-password', resetPassword)

router.use(auth)

router.post('/logout', logout)


module.exports = router;