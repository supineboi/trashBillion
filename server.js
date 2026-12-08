require('dotenv').config();
const express = require('express');
const app = express();
const path = require('path');
const session = require('express-session') ;
const { csrfSync } = require("csrf-sync");
const multer = require('multer');
const upload = require('./middleware/multer');

// Dabtabase connection
const sequelize = require('./config/sequelize');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const sessionStore = new SequelizeStore({
    db: sequelize,
    tableName: 'Sessions'
});


// Import Middleware
const setLocals = require('./middleware/setLocals');

// Import routes
const indexRouter = require('./routes/index');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const trashRoutes = require('./routes/trash');
const portfolioRoutes = require('./routes/portfolio')

const { notFoundPage } = require('./controllers/error');
const {
  initializeModels, 
  Category,
  Unit
} = require('./models/sequelize');
const unit = require('./models/sequelize/unit');

const SECRET_KEY = process.env.SECRET_KEY;

initializeModels();

// Template engine setup
app.set('view engine', 'pug');
// No neeed as it will automatically set to 'views'
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, "public")));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: SECRET_KEY,
  resave: false,
  saveUninitialized: false,
  store: sessionStore
}))

app.use(upload.single('assetImage'));

const {
  csrfSynchronisedProtection,
} = csrfSync({
  getTokenFromRequest: (req) => req.body._csrf
});
app.use(csrfSynchronisedProtection);

// MIDDLEWARE 
app.use(setLocals);

// ALL ROUTES
app.use('/trash', trashRoutes);
app.use('/auth', authRoutes);
app.use('/user', userRoutes)
app.use('/portfolio', portfolioRoutes)
app.use('/', indexRouter);
app.use(notFoundPage)

app.use(async (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (
            err.code === 'LIMIT_FILE_SIZE' &&
            req.path === '/trash/sell'
        ) {
          const categories = await Category.findAll({
            include: {
              model: Unit,
              as: 'units'
            }
          });

          return res.render('trash/sell', {
              categories,
              oldData: req.body,
              errors: {
                  assetImage: 'Image must be below 5 MB'
              }
          });
        }
    }

    next(err);
});

app.use((err, req, res, next) => {
  console.log("Error Handler Middleware :: ", err)
})

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});