const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');

// REGISTER
router.post('/register', async (req, res) => {
    try {
        // Check if user exists
        const emailExist = await User.findOne({ where: { email: req.body.email } });
        if (emailExist) return res.status(400).send('Email already exists');

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);

        // Create user
        const user = await User.create({
            name: req.body.name,
            email: req.body.email,
            password: hashedPassword
        });
        res.send({ user: user.id });
    } catch (err) {
        res.status(400).send(err);
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    try {
        // Check if user exists
        const user = await User.findOne({ where: { email: req.body.email } });
        if (!user) return res.status(400).send('Email is not found');

        // Password is correct
        const validPass = await bcrypt.compare(req.body.password, user.password);
        if (!validPass) return res.status(400).send('Invalid password');

        // Create and assign token
        const token = jwt.sign({ id: user.id }, process.env.TOKEN_SECRET || 'secretkey');
        res.header('auth-token', token).send({ token: token, user: { id: user.id, name: user.name, email: user.email } });
    } catch (err) {
        res.status(400).send(err);
    }
});

// GET ME
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id);
        res.send(user);
    } catch (err) {
        res.status(400).send(err);
    }
});

module.exports = router;
