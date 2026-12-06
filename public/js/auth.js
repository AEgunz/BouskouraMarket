// Authentication Handlers

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = document.getElementById('phone').value.trim();
      const password = document.getElementById('password').value;
      const errorMsg = document.getElementById('authError');

      if (errorMsg) errorMsg.classList.add('hidden');

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, password })
        });

        const data = await res.json();
        if (data.success) {
          localStorage.setItem('user', JSON.stringify(data.user));
          if (data.user.role === 'admin') {
            window.location.href = '/admin.html';
          } else {
            window.location.href = '/index.html';
          }
        } else {
          if (errorMsg) {
            errorMsg.textContent = data.message;
            errorMsg.classList.remove('hidden');
          } else {
            showAlert(data.message, 'error');
          }
        }
      } catch (err) {
        showAlert('Erreur lors de la connexion. Vérifiez votre réseau.', 'error');
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const neighborhood = document.getElementById('neighborhood').value;
      const password = document.getElementById('password').value;
      const errorMsg = document.getElementById('authError');

      if (errorMsg) errorMsg.classList.add('hidden');

      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, phone, neighborhood, password })
        });

        const data = await res.json();
        if (data.success) {
          localStorage.setItem('user', JSON.stringify(data.user));
          showAlert('Inscription réussie !', 'success');
          setTimeout(() => {
            window.location.href = '/index.html';
          }, 1000);
        } else {
          if (errorMsg) {
            errorMsg.textContent = data.message;
            errorMsg.classList.remove('hidden');
          } else {
            showAlert(data.message, 'error');
          }
        }
      } catch (err) {
        showAlert('Erreur lors de l\'inscription.', 'error');
      }
    });
  }
});
