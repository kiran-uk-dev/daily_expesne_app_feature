const express = require('express');
const path = require('path');

const sequelize = require('./utils/database');
const User = require('./models/user');
const Expense = require('./models/expense');

const userRoutes = require('./routes/userRoute');
const expenseRoutes = require('./routes/expenseRoute');

const app = express();

app.use(express.json());

User.hasMany(Expense, { foreignKey: 'user_id' });
Expense.belongsTo(User, { foreignKey: 'user_id' });

app.get('/', (req, res) => {
    res.redirect('/login.html');
});

app.get('/expenses', (req, res) => {
    res.sendFile(path.join(__dirname, 'private', 'expenses.html'));
});

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', userRoutes);
app.use('/api/expenses', expenseRoutes);


sequelize.sync()
    .then(() => {
        app.listen(3000, () => {
            console.log('Server running on http://localhost:3000');
        });
    })
    .catch((err) => {
        console.error('Database sync error:', err);
    });
