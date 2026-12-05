const { User } = require('../models/sequelize');
const { formatDate, matchHash, makeHash, generateToken, hashToken } = require('../utils/helpers');
const { validateFields } = require('../utils/validators');
const sendMail = require('../config/mail');
const pug = require('pug');
const path = require('path');
const { Op } = require("sequelize");

const MAIL_USERNAME = process.env.MAIL_USERNAME;
const SERVER_URL = process.env.SERVER_URL;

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

    req.session.success = {
        loggedIn: 'Welcome You have successfully loggedIn'
    }
    req.session.isAuthenticated = true;
    req.session.user = user;
    return res.redirect('/')
}

exports.logout = (req, res) => {
    req.session.destroy();
    res.redirect('/auth/login');
}

exports.forgotPasswordPage = (req, res) => {
    return res.render('auth/forgot-password', {
        path: '/auth/forgot-password',
        errors: {},
        oldData: {}
    });
};

exports.forgotPassword = async (req, res) => {
    const { email } = req.body;

    const errors = validateFields({email});

    if(errors && Object.values(errors).length){
        return res.render('auth/forgot-password', {
            path: '/auth/forgot-password',
            errors,
            oldData: {email}
        })
    }

    const user = await User.findOne({ where: { email } });

    if(!user){
        return res.render('auth/forgot-password', {
            path: '/auth/forgot-password',
            errors: { email: 'User with this email not exist' },
            oldData: { email }
        });
    }
    const token = generateToken();
    const hashedToken = hashToken(token);

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires =
        new Date(Date.now() + 15 * 60 * 1000);

    await user.save();

    sendMail({
        from: MAIL_USERNAME,
        to: email,
        subject: 'Password Reset Request',
        html: `
            <p>You have requested a password reset.</p>
            <p>Please click the link below to reset your password:</p>
            <a href="${SERVER_URL}/auth/reset-password?token=${token}">Reset Password</a>
        `
    });

    return res.render('auth/login', {
        path: '/auth/login',
        errors: {},
        oldData: {},
        success: {
            forgot: 'Password reset link has been sent to your email. Please check your inbox.'
        }
    });
}

exports.resetPasswordPage = async (req, res) => {
    req.session.destroy();

    const {token} = req.query;

    if(!token){
        return res.redirect('/');
    }
    
    const hashedToken = hashToken(token);

    const user = await User.findOne({
        where: {
            resetPasswordToken: hashedToken,
            resetPasswordExpires: {
                [Op.gt]: new Date()
            }
        }
    });

    if(!user){
        return res.redirect('/');
    }

    res.render(`auth/reset-password`, {
        token,
        isAuthenticated: false
    });
}

exports.resetPassword = async (req, res) => {
    const {token} = req.query;
    const {password, confirmPassword} = req.body;

    const errrors = validateFields({password});

    if(errrors && Object.values(errrors).length) {
        return res.render('auth/reset-password', {
            token,
            errors: errrors
        });
    }

    if (password !== confirmPassword) {
        return res.render('auth/reset-password', {
            token,
            errors: { confirmPassword: 'Passwords do not match.' }
        });
    }
    const hashedPassword = await makeHash(password);
    const hashedToken = hashToken(token);

    const [updatedCount] = await User.update(
        {
            password: hashedPassword,
            resetPasswordToken: null,
            resetPasswordExpires: null
        },
        {
            where: {
                resetPasswordToken: hashedToken,
                resetPasswordExpires: {
                    [Op.gt]: new Date()
                }
            }
        }
    );

    if (updatedCount === 0) {
        return res.render('auth/reset-password', {
            token,
            errors: { password: 'Invalid or expired reset token.' }
        });
    }
    req.session.success = {
        reset: 'Password has been reset successfully. You can now log in with your new password.'
    };
    return res.redirect('/auth/login');
}