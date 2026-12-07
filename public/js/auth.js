// Authentication Handlers with Token Persistence & Role-Based Navigation

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = document.getElementById('phone').value.trim();
      const password = document.getElementById('password').value.trim();
      const errorMsg = document.getElementById('authError');

      if (errorMsg) errorMsg.classList.add('hidden');

      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> Connexion...`;

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, password })
        });

        const data = await res.json();
        if (data.success) {
          localStorage.setItem('user', JSON.stringify(data.user));
          if (data.token) localStorage.setItem('token', data.token);

          showAlert('Connexion réussie !', 'success');
          setTimeout(() => {
            if (data.user.role === 'admin') {
              window.location.href = '/admin.html';
            } else if (data.user.role === 'store_owner') {
              window.location.href = '/dashboard-vendor.html';
            } else {
              window.location.href = '/';
            }
          }, 600);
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
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const neighborhood = document.getElementById('neighborhood').value;
      const password = document.getElementById('password').value.trim();
      const errorMsg = document.getElementById('authError');

      if (errorMsg) errorMsg.classList.add('hidden');

      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> Inscription...`;

      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, phone, neighborhood, password })
        });

        const data = await res.json();
        if (data.success) {
          localStorage.setItem('user', JSON.stringify(data.user));
          if (data.token) localStorage.setItem('token', data.token);

          showAlert('Inscription réussie !', 'success');
          setTimeout(() => {
            window.location.href = '/';
          }, 800);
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
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }
});
