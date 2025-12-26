const express = require('express');
const app = express();
const sequelize = require('./config/database');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

// Import Routes
const authRoute = require('./routes/auth');
const productsRoute = require('./routes/products');

// Import Models for Sync
const User = require('./models/User');
const Product = require('./models/Product');

// Associations
User.hasMany(Product, { foreignKey: 'userId' });
Product.belongsTo(User, { foreignKey: 'userId' });

// Middleware
app.use(express.json());
app.use(cors());

// Route Middlewares
app.use('/api/auth', authRoute);
app.use('/api/products', productsRoute);

// Database Connection & Server Start
const PORT = process.env.PORT || 3000;

sequelize.sync({ force: false }) // Set force: true to drop tables if they exist
    .then(() => {
        console.log('Database connected and synced');
        app.listen(PORT, () => console.log(`Server Up and Running on port ${PORT}`));
    })
    .catch(err => console.log('Error: ' + err));
