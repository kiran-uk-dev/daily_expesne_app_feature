const express = require('express');
const session = require('express-session');
const path = require('path');

const userRoutes = require('./routes/userRoute');
const expenseRoutes = require('./routes/expenseRoute');

const app = express();

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET ||
        'local-development-only-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60
    }
}));


app.get('/', (req, res) => {
    res.redirect('/login.html');
});


app.get('/expenses', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login.html');
    }

    res.sendFile(
        path.join(__dirname, 'private', 'expenses.html')
    );
});


app.use(express.static(
    path.join(__dirname, 'public')
));


app.use('/api/auth', userRoutes);
app.use('/api/expenses', expenseRoutes);

app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});