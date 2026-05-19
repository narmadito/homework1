const express = require('express');
const router = express.Router();

const User = require('../models/User');
const bcrypt = require('bcrypt');

router.get('/register', (req, res) => {
    res.render('register', { error: null });
});

router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.render('register', {
                error: 'ყველა ველი სავალდებულოა',
            });
        }

        if (password.length < 6) {
            return res.render('register', {
                error: 'პაროლი მინიმუმ 6 სიმბოლო უნდა იყოს',
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.render('register', {
                error: 'Email უკვე გამოყენებულია',
            });
        }

        const user = new User({
            email,
            password,
        });

        await user.save();

        res.redirect('/auth/login');
    } catch (error) {
        console.log(error);
        res.send('Error');
    }
});


router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.render('login', {
                error: 'არასწორი მონაცემები',
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.render('login', {
                error: 'არასწორი პაროლი',
            });
        }

        req.session.userId = user._id;

        res.redirect('/dashboard');
    } catch (error) {
        console.log(error);
        res.send('Error');
    }
});

router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/auth/login');
    });
});

module.exports = router;