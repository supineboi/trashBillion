const { Trash, Cart, Category, Order, OrderItem } = require("../models/sequelize");
const { generateId, getGrowthPercentage, formatNumber } = require("../utils/helpers");
const TRASH_IMAGE_DIR = process.env.TRASH_IMAGE_DIR;

exports.getCart = async (req, res) => {
    const {id} = req.user;

    const userCart = await Cart.findAll({
        where: {
            userId: id
        },
        include: {
            model: Trash,
            as: 'trash',
            include: {
                model: Category,
                as: 'category'
            }
        }
    });

    const formattedPorts = userCart.map(({trashId, quantity, trash}) => ({
        id: trashId,
        title: trash.title,
        category: trash.category.name,
        quantity: Number(quantity),
        unit: trash.unit,
        icon: trash.category.icon,
        imagePath: `${TRASH_IMAGE_DIR}/${trash.imagePath}`,
        price: Number(trash.valuation) * Number(quantity),
        growth: formatNumber(
            getGrowthPercentage(
                trash.initial_valuation,
                trash.valuation
            )
        )
    }))

    res.render('cart', {investments: formattedPorts});
}

exports.getCheckout =  async (req, res) => {
    const {id} = req.user;

    const userCarts = await Cart.findAll({
        where: {
            userId: id
        },
        include: {
            model: Trash,
            as: 'trash',
            include: {
                model: Category,
                as: 'category'
            }
        }
    });

    const formattedPorts = userCarts.map(({trashId, quantity, trash}) => ({
        id: trashId,
        title: trash.title,
        imagePath: `${TRASH_IMAGE_DIR}/${trash.imagePath}`,
        icon: trash.category.icon,
        quantity: Number(quantity),
        unit: trash.unit,
        growth: 0,
        category: trash.category.name,
        price: Number(trash.valuation) * Number(quantity),
    }))

    res.render('car/checkout', {cart: formattedPorts});
}

exports.successPage = async (req, res) => {
    const {id} = req.query;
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
        date: userOrder.createdAt.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        }),
        status: userOrder.status,
        totalAmount: userOrder.totalAmount,
        items: userOrder.items.map( item => ({
            ...item.toJSON(),
            imagePath: `${TRASH_IMAGE_DIR}/${item.imagePath }`
        }))
    }
    res.render('car/success', {order});
}

exports.addToCart = async (req, res) => {
    const {id} = req.user;
    const {
        listingId,
        quantity
    } = req.body

    const [cart, created] = await Cart.findOrCreate({
        where: {trashId: +listingId},
        defaults: {
            userId: id,
            trashId: +listingId,
            quantity: +quantity
        }
    })

    if(!created){
        cart.quantity = Number(cart.quantity) + Number(quantity);
        await cart.save();
    }
    req.session.success = {message: "Item added to cart!"};
    res.redirect('/trash')
}

exports.removeFromCart = async (req, res) => {
    const {id} = req.user;
    const {listingId} = req.body;

    const isDestroyed = await Cart.destroy({
        where: {
            userId: id,
            trashId: listingId
        }
    })
    res.redirect('/cart')
}

exports.createOrder = async (req, res) => {
    const {id} = req.user;

    const cart = await cart.findAll({
        where: {
            userId: id
        },
        include: {
            model: Trash,
            as: 'trash',
            include: {
                model: Category,
                as: 'category'
            }
        }
    })

    const totalAmount = cart.reduce(
        (sum, item) => sum + (Number(item.quantity) * Number(item.trash.valuation)), 
        0
    )
    const order = await Order.create({
        userId: id,
        orderNumber: generateId(),
        totalAmount: totalAmount
    })

    await Promise.all(cart.map( async ({quantity, trash}) => {
        await OrderItem.create({
            orderId: order.id,
            trashId: trash.id,
            title: trash.title,
            categoryName: trash.category.name,
            imagePath: trash.imagePath,
            icon: trash.category.icon,
            quantity,
            unit: trash.unit,
            unitValuation: trash.valuation,
            lineTotal: Number(trash.valuation) * Number(quantity)
        })
    }))

    await cart.destroy({
        where: {
            userId: id
        }
    })
    res.redirect(`/car/success?id=${order.id}`)
}