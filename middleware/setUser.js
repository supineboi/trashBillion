const { User } = require("../models/sequelize");

module.exports = async (req,res,next) => {
  const user = (await User.findAll())[0];
  if(user){
    req.user = {
      ...user.toJSON()
    }
  } 
  next();
}