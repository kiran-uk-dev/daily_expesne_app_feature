const form = document.getElementById('expenseForm');
const expenseList = document.getElementById('expenseList');
const message = document.getElementById('message');

const API = '/api/expenses';

const token = localStorage.getItem('token');
if (!token) {
    window.location.href = '/login.html';
}

async function request(url, options = {}) {
    try {
        const currentToken = localStorage.getItem('token');

        const response = await axios({
            url,
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${currentToken}`
            }
        });

        return response.data;

    } catch (error) {
        if (error.response?.status === 401) {
            localStorage.removeItem('token'); 
            window.location.href = '/login.html';
        }

        throw new Error(
            error.response?.data?.message || error.message
        );
    }
}

async function getExpenses() {
    try {
        const expenses = await request(API);

        expenseList.replaceChildren();

        if (expenses.length === 0) {
            const cell = expenseList.insertRow().insertCell();
            cell.colSpan = 4;
            cell.textContent = 'No expenses added yet';
            return;
        }

        expenses.forEach((expense) => {
            const row = expenseList.insertRow();

            row.insertCell().textContent =
                `₹${Number(expense.amount).toFixed(2)}`;

            row.insertCell().textContent = expense.description;
            row.insertCell().textContent = expense.category;

            const button = document.createElement('button');

            button.textContent = 'Delete';
            button.className = 'delete-btn';
            button.type = 'button';

            button.addEventListener('click', async () => {
                if (!confirm('Delete this expense?')) return;

                try {
                    const data = await request(
                        `${API}/${expense.id}`,
                        { method: 'DELETE' }
                    );

                    message.textContent = data.message;

                    await getExpenses();

                } catch (error) {
                    message.textContent = error.message;
                }
            });

            row.insertCell().appendChild(button);
        });

    } catch (error) {
        message.textContent = error.message;
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const expense = {
        amount: Number(document.getElementById('amount').value),
        description: document.getElementById('description').value.trim(),
        category: document.getElementById('category').value
    };

    try {
        const data = await request(API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            data: expense
        });

        message.textContent = data.message;

        form.reset();

        await getExpenses();

    } catch (error) {
        message.textContent = error.message;
    }
});

getExpenses();
