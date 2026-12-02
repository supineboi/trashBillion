require("dotenv").config();
const {User, Order, OrderItem, Trash, Category} = require("../models/sequelize")
const { formatDate, matchHash, makeHash, formatNumber } = require("../utils/helpers")
const { validateFields } = require("../utils/validators")
const sendMail = require("../config/mail");
const pug = require("pug");
const path = require("path");

exports.loginPage = (req,res) => {
    console.log("Page Login serving :: ", req.session)
    const {success} = req.session;
    delete req.session.success;

    res.render('user/login', {
        path: "user/login",
        success,
        errors: {},
        oldData: {}
    })
}

exports.signupPage = (req,res) => {
    res.render('user/signup', {
        path: "user/signup",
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
        return res.render('user/signup', {
            path: "user/signup",
            errors,
            oldData: {
                firstName,
                lastName,
                email,
                password,
                confirmPassword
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
        return res.render('user/signup', {
            path: "user/signup",
            errors: {email: 'User with this email already exists'},
            oldData: {
                firstName,
                lastName,
                email,
                password,
                confirmPassword
            }
        });
    }
    req.session.success = {created: 'Congratulaions You Joined the Empire Officially'}
    res.redirect("/user/login");
}

exports.login =  async (req, res) => {
    const {email, password} = req.body;

    const errors = validateFields({
        email,
        password
    })

    console.log("Into login post page ::")
    if(errors && Object.values(errors).length){
        return res.render('user/login', {
            path: "user/login",
            errors,
            oldData: {
                email,
                password
            }
        })
    }

    const user = await User.findOne({
        where: {
            email
        }
    });

    if(!user){
        return res.render('user/login', {
            path: "user/login",
            errors: {
                email: 'User with this email not exist'
            },
            oldData: {
                email,
                password
            }
        })
    }

    const isPassMatch =  matchHash(password, user.password);

    if(!isPassMatch){
        return res.render('user/login', {
            path: "user/login",
            errors: {
                passNotMatch: 'Wrong Password'
            }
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
    res.redirect('/user/login');
}

exports.orderPage = async (req,res) => {
    const {id} = req.user;
    const userOrders = await Order.findAll({
        where: {userId: id},
        include: {
            model: OrderItem,
            as: 'items'
        }
    });

    if(!userOrders || !userOrders instanceof Order){
        console.log("Order with this Id is not found");
    }

    const orders = userOrders.map( order => ({
        ...order.toJSON(),
        itemCount: order.items?.length
    }))
    res.render('user/orders', {orders});
}

exports.orderDetails = async (req, res) => {
    const {id} = req.params;
    const userOrder = await Order.findOne({
        where: {id},
        include: {
            model: OrderItem,
            as: 'items'
        }
    });

    if(!userOrder || !userOrder instanceof Order){
        console.log("Order with this Id is not found");
    }

    const order = {
        orderNumber: userOrder.orderNumber,
        date: formatDate(userOrder.createdAt),
        status: userOrder.status,
        totalAmount: userOrder.totalAmount,
        items: userOrder.items
    }
    res.render('user/order-details', {order})
}

exports.getProfile = (req, res) => {
    const user = {
        ...req.user,
        totalListings: 8,
        activeListings: 6,
        totalOrders: 3,
        createdAt: formatDate(req.user.createdAt)
    };

    res.render('user/profile', {user});
}

exports.getTrash = async (req, res) => {
    const {id} = req.user;
    const userTrash = await Trash.findAll({
        sellerId: id,
        include: {
            model: Category,
            as: 'category'
        }
    })
    let totalValuation = 0;
    const trash = userTrash.map( t => {
        totalValuation += Number(t.valuation);
        return {
            ...t.toJSON(),
            category: t.category?.name,
            icon: t.category?.icon,
            valuation: formatNumber(t.valuation, true),
        }
    })

    const totalActiveTrash = userTrash.filter( t => t.status === 'active')
    res.render('user/my-trash', {
        trash, 
        totalValuation: formatNumber(totalValuation, true),
        totalTrash: trash.length,
        totalActiveTrash: totalActiveTrash.length
    });
}