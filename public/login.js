const authForm = document.getElementById('auth-form');
const errorMsg = document.getElementById('error-msg');
const API_URL = '/api/auth';
const toggleAuthParams = document.getElementById('toggle-auth');
const formTitle = document.getElementById('form-title');
const formSubtitle = document.getElementById('form-subtitle');
const submitBtn = document.getElementById('submit-btn');
const toggleText = document.getElementById('toggle-text');

let isLogin = true;

toggleAuthParams.addEventListener('click', (e) => {
    e.preventDefault();
    isLogin = !isLogin;
    if (isLogin) {
        formTitle.innerText = 'Admin Login';
        formSubtitle.innerText = 'Please sign in to manage attendance';
        submitBtn.innerText = 'Login';
        toggleText.innerText = "Don't have an account? ";
        toggleAuthParams.innerText = 'Register';
    } else {
        formTitle.innerText = 'Register Admin';
        formSubtitle.innerText = 'Create a new admin account';
        submitBtn.innerText = 'Register';
        toggleText.innerText = 'Already have an account? ';
        toggleAuthParams.innerText = 'Login';
    }
    errorMsg.innerText = '';
});

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorMsg.innerText = '';

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const endpoint = isLogin ? '/login' : '/register';

    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {
            // Save token
            localStorage.setItem('token', data.token);
            // Redirect
            window.location.href = 'index.html';
        } else {
            errorMsg.innerText = data.msg || (isLogin ? 'Login failed' : 'Registration failed');
        }
    } catch (err) {
        console.error(err);
        errorMsg.innerText = 'Server Error. Please try again later.';
    }
});
