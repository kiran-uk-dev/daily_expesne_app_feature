const db = require('../utils/database');

const categories = [
    'Food',
    'Petrol',
    'Shopping',
    'Movie',
    'Travel',
    'Other'
];

const addExpense = async (req, res) => {
    try {
        const { amount, description, category } = req.body;
        const value = Number(amount);

        if (
            !Number.isFinite(value) ||
            value < 0.01 ||
            value > 99999999.99 ||
            typeof description !== 'string' ||
            !description.trim() ||
            description.trim().length > 255 ||
            !categories.includes(category)
        ) {
            return res.status(400).json({
                message: 'Enter valid expense details'
            });
        }

        await db.query(
            `INSERT INTO expenses
             (user_id, amount, description, category)
             VALUES (?, ?, ?, ?)`,
            [
                req.session.userId,
                value.toFixed(2),
                description.trim(),
                category
            ]
        );

        return res.status(201).json({
            message: 'Expense added successfully'
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Could not add expense'
        });
    }
};

const getExpenses = async (req, res) => {
    try {
        const [expenses] = await db.query(
            `SELECT id, amount, description, category
             FROM expenses
             WHERE user_id = ?
             ORDER BY id DESC`,
            [req.session.userId]
        );

        return res.json(expenses);
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Could not fetch expenses'
        });
    }
};

const deleteExpense = async (req, res) => {
    try {
        const [result] = await db.query(
            `DELETE FROM expenses
             WHERE id = ? AND user_id = ?`,
            [req.params.id, req.session.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Expense not found'
            });
        }

        return res.json({
            message: 'Expense deleted successfully'
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Could not delete expense'
        });
    }
};

module.exports = {
    addExpense,
    getExpenses,
    deleteExpense
};