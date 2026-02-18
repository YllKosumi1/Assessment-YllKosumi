const loginBtn = document.querySelectorAll('.tab')[0];
const signupBtn = document.querySelectorAll('.tab')[1];
const loginForm = document.querySelector('.login-form');
const signupForm = document.querySelector('.signup-form');

function clearMessages() {
  document.getElementById('loginError').style.display = 'none';
  document.getElementById('signupError').style.display = 'none';
  document.getElementById('signupSuccess').style.display = 'none';
}

function showLogin() {
  loginBtn.classList.add('active');
  signupBtn.classList.remove('active');
  loginForm.classList.add('active-form');
  signupForm.classList.remove('active-form');
  clearMessages();
}

function showSignup() {
  signupBtn.classList.add('active');
  loginBtn.classList.remove('active');
  signupForm.classList.add('active-form');
  loginForm.classList.remove('active-form');
  clearMessages();
}

document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errorDiv = document.getElementById('loginError');

  const result = appData.loginUser(email, password);
  if (result.success) {
    navigateTo(result.user.role === 'admin' ? 'admin.html' : 'index.html');
  } else {
    errorDiv.textContent = result.error;
    errorDiv.style.display = 'block';
  }
});

document.getElementById('signupForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('signupName').value;
  const surname = document.getElementById('signupSurname').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const errorDiv = document.getElementById('signupError');
  const successDiv = document.getElementById('signupSuccess');

  const result = appData.createUser({ name, surname, email, password });
  if (result.success) {
    successDiv.textContent = 'Account created successfully! Redirecting to login...';
    successDiv.style.display = 'block';
    errorDiv.style.display = 'none';
    document.getElementById('signupForm').reset();

    setTimeout(() => {
      showLogin();
      document.getElementById('loginEmail').value = email;
    }, 1500);
  } else {
    errorDiv.textContent = result.error;
    errorDiv.style.display = 'block';
    successDiv.style.display = 'none';
  }
});

if (appData.isLoggedIn()) {
  const user = appData.getCurrentUser();
  navigateTo(user.role === 'admin' ? 'admin.html' : 'index.html');
}

