require("dotenv").config();
const { User } = require('../models/sequelize');
const { formatDate, matchHash, makeHash } = require('../utils/helpers');
const { validateFields } = require('../utils/validators');
const sendMail = require('../config/mail');
const pug = require('pug');
const path = require('path');

exports.loginPage = (req,res) => {
    const {success} = req.session;
    delete req.session.success;

    res.render('auth/login', {
        path: "/auth/login",
        success,
        errors: {},
        oldData: {}
    })
}

exports.signupPage = (req,res) => {
    res.render('auth/signup', {
        path: "/auth/signup",
        oldData: {},
        errors: {}
    })
}

exports.signup = async (req,res) => {
    const {
        firstName,
        lastName,
        email,
        password,
        confirmPassword
    } = req.body;

    const errors = validateFields({
        firstName,
        lastName,
        email,
        password
    })

    if(password !== confirmPassword){
        errors.confirmPassword = 'Password not match';
    }

    if(Object.values(errors).length){
        return res.render('auth/signup', {
            path: "/auth/signup",
            errors,
            oldData: {
                firstName,
                lastName,
                email
            }
        })
    }
    const hashedPassword = await makeHash(password);
    
    const [_, created] = await User.findOrCreate({
        where: {
            email: email
        },
        defaults: {
            firstName,
            lastName,
            email,
            password: hashedPassword
        }
    })

    if(!created){
        return res.render('auth/signup', {
            path: "/auth/signup",
            errors: {email: 'User with this email already exists'},
            oldData: {
                firstName,
                lastName,
                email
            }
        });
    }
    req.session.success = {created: 'Congratulaions You Joined the Empire Officially'}
    res.redirect("/auth/login");
}

exports.login =  async (req, res) => {
    const {email, password} = req.body;

    const errors = validateFields({
        email,
        password
    })

    console.log("Into login post page ::", errors)
    if(errors && Object.values(errors).length){
        return res.render('auth/login', {
            path: "/auth/login",
            errors,
            oldData: {
                email
            }
        })
    }

    const user = await User.findOne({
        where: {email}
    });

    if(!user){
        return res.render('auth/login', {
            path: "/auth/login",
            errors: {
                email: 'User with this email not exist'
            },
            oldData: {email}
        })
    }

    const isPassMatch =  await matchHash(password, user.password);

    if(!isPassMatch){
        return res.render('auth/login', {
            path: "/auth/login",
            errors: {password: 'Wrong Password'},
            oldData: {email, password}
        });
    }
    const html = pug.renderFile(
        path.join(__dirname, '..', 'views', 'emails', 'login.pug'), 
        {
            firstName: user.firstName,
            email: user.email,
            loginTime: formatDate(new Date())
        }
    )

    sendMail({
        from: process.env.MAIL_USERNAME,
        to: "khanmohdrahil44@gmail.com",
        subject: 'Login Notification',
        html
    })

    req.session.success = {
        loggedIn: 'Welcome You have successfully loggedIn'
    }
    req.session.isAuthenticated = true;
    return res.redirect('/')
}

exports.logout = (req, res) => {
    req.session.destroy();
    res.redirect('/auth/login');
}

exports.forgotPassword = (req, res) => {
    console.log("Into forgot password page")
    return res.render('auth/forgot-password', {
        path: '/auth/forgot-password',
        errors: {},
        oldData: {}
    });
};