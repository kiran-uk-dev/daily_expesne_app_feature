const loginForm = document.getElementById('loginForm');
const message = document.getElementById('message');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            message.style.color = 'red';
            message.textContent = data.message;
            return;
        }

        message.style.color = 'green';
        message.textContent = data.message;

        window.location.href = '/expenses';
    } catch (error) {
        console.error(error);
        message.style.color = 'red';
        message.textContent = 'Could not connect to the server.';
    }
});