const sequelize = require('../../config/sequelize')
const { DataTypes } = require("sequelize");
const fs = require('fs/promises');
const path = require("path");
const { makeHash } = require('../../utils/helpers');


// Import models
const User = require("./user")(sequelize, DataTypes);
const Category = require("./category")(sequelize, DataTypes);
const Trash = require("./trash")(sequelize, DataTypes);
const Cart = require("./cart")(sequelize, DataTypes);
const Order = require("./order")(sequelize, DataTypes);
const OrderItem = require("./orderItem")(sequelize, DataTypes);
const Unit = require('./unit')(sequelize, DataTypes);
const CategoryUnit = require('./categoryUnit')(sequelize, DataTypes);

// Reusable association helper
const associate = (
  Parent, 
  Child, 
  foreignKey, 
  parentAlias, 
  childAlias,
  isMany = false
) => {
  if(isMany){
    Parent.hasMany(Child, {
      foreignKey,
      as: parentAlias,
    });
  } else {
    Parent.hasOne(Child, {
      foreignKey,
      as: parentAlias,
    });
  }
  Child.belongsTo(Parent, {
    foreignKey,
    as: childAlias,
  });
};

// Define associations
associate(User, Trash, "sellerId", "createdTrash", "seller", true);

associate(Category, Trash, "categoryId", "trashListings", "category", true);

associate(Trash, Cart, "trashId", "cart", "trash", true);

associate(User, Cart, "userId", "cart", "user", false);

associate(Trash, Trash, "parent", "childTrash", "parentTrash", true);

associate(User, Order, "userId", "orders", "buyer", true);

associate(Order, OrderItem, "orderId", "items", "order", true);

associate(Trash, OrderItem, "trashId", "orderItems", "trash", true);

Category.belongsToMany(Unit, {
  through: CategoryUnit,
  foreignKey: "categoryId",
  otherKey: "unitId",
  as: "units",
});

Unit.belongsToMany(Category, {
  through: CategoryUnit,
  foreignKey: "unitId",
  otherKey: "categoryId",
  as: "categories",
});

// ===================
const seedUsers = async () => {
  try {
    const file = await fs.readFile(
      path.join(__dirname, '..', '..', 'data', 'users.json'),
      'utf-8'
    )
    const data = JSON.parse(file);
    await Promise.all(data.map( async user => {
      const hashedPassword = await makeHash(user.password);

      await User.create({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        password: hashedPassword
      })
    }))
  } catch(err) {
    console.log("[Error] Seeding Units : ",err)
  }
}

const seedUnits = async () => {
  try {
    const file = await fs.readFile(
      path.join(__dirname, '..', '..', 'data', 'units.json'),
      'utf-8'
    )
    const data = JSON.parse(file);
    await Unit.bulkCreate(data);
  } catch(err) {
    console.log("[Error] Seeding Units : ",err)
  }
}

const seedCategories = async () => {
  try {
    const file = await fs.readFile(
      path.join(__dirname, '..', '..', 'data', 'categories.json'),
      'utf8'
    );
    const data = JSON.parse(file);
    
    await Promise.all(
      data.map( async ({units, ...category}) => {
        const categoryInstance = await Category.create(category);
        await categoryInstance.addUnit(units);
      })
    )
  } catch(err) {
    console.log("[Error] Seeding Categories : ",err)
  }
}

const seedData = async (tables = []) => {
  const seedMapping = {
    user: seedUsers,
    category: seedCategories,
    unit: seedUnits
  }

  await Promise.all(tables.map( async table => {
    if (seedMapping[table]) {
      await seedMapping[table]();
    } else {
      console.log(`No seed function found for table: ${table}`);
    }
  }))

}


function initializeModels(){
    console.log("Initialize Sequelize -->")
    sequelize.sync({
        // force: true // drop the table and create them if exist
        // alter: true // check table if exist add only missing things
    })
    .then( async res => {
      console.log("DATABASE CONNECTED SUCCESSFULLY!")
      await seedData([
        //  "user",
        //  "category",
        //  "unit"
       ])
    })
    .catch(err => console.log("DATABASE NOT CONNECTED! :: ",err));
}

module.exports = {
  initializeModels,
  sequelize,
  User,
  Category,
  Trash,
  Cart,
  Order,
  OrderItem,
  Unit
};
