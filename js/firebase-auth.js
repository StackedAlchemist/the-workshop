(function () {
  const ADMIN_EMAIL = 'ryan.alcorn01@gmail.com';
  const listeners = new Set();
  let currentUser = null;
  let adminReady = false;
  let adminSignedIn = false;

  function isAuthorizedEmail(email) {
    return String(email || '').trim().toLowerCase() === ADMIN_EMAIL;
  }

  function getStatusText() {
    if (!adminReady) {
      return 'Checking admin access...';
    }
    if (adminSignedIn && currentUser) {
      return `Signed in as ${currentUser.email}. Admin tools are unlocked.`;
    }
    return `Admin tools are locked. Sign in as ${ADMIN_EMAIL} to manage uploads and journal entries.`;
  }

  function notify() {
    const detail = {
      ready: adminReady,
      isAdmin: adminSignedIn,
      user: currentUser,
      adminEmail: ADMIN_EMAIL
    };

    document.querySelectorAll('[data-admin-auth]').forEach(panel => {
      const status = panel.querySelector('[data-auth-status]');
      const signInButton = panel.querySelector('[data-auth-sign-in]');
      const signOutButton = panel.querySelector('[data-auth-sign-out]');

      panel.dataset.authReady = String(adminReady);
      panel.dataset.authState = adminSignedIn ? 'admin' : 'guest';

      if (status) {
        status.textContent = getStatusText();
      }
      if (signInButton) {
        signInButton.hidden = adminSignedIn;
        signInButton.disabled = !adminReady;
      }
      if (signOutButton) {
        signOutButton.hidden = !adminSignedIn;
      }
    });

    listeners.forEach(listener => listener(detail));
    document.dispatchEvent(new CustomEvent('workshop:auth-changed', { detail }));
  }

  function attachPanels() {
    document.querySelectorAll('[data-admin-auth]').forEach(panel => {
      const signInButton = panel.querySelector('[data-auth-sign-in]');
      const signOutButton = panel.querySelector('[data-auth-sign-out]');

      if (signInButton && !signInButton.dataset.authBound) {
        signInButton.dataset.authBound = 'true';
        signInButton.addEventListener('click', () => {
          window.workshopAuth.signIn();
        });
      }

      if (signOutButton && !signOutButton.dataset.authBound) {
        signOutButton.dataset.authBound = 'true';
        signOutButton.addEventListener('click', () => {
          window.workshopAuth.signOut();
        });
      }
    });

    notify();
  }

  async function signIn() {
    if (!window.firebase || !window.auth) {
      alert('Firebase Auth is not available on this page.');
      return;
    }

    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      await auth.signInWithPopup(provider);
    } catch (error) {
      if (error && error.code !== 'auth/popup-closed-by-user') {
        alert('Unable to sign in right now. Please try again.');
      }
    }
  }

  async function signOut() {
    if (!window.auth) {
      return;
    }

    try {
      await auth.signOut();
    } catch (error) {
      alert('Unable to sign out right now. Please try again.');
    }
  }

  function requireAdmin(message) {
    if (adminSignedIn) {
      return true;
    }

    alert(message || `Please sign in as ${ADMIN_EMAIL} to use this feature.`);
    return false;
  }

  window.workshopAuth = {
    adminEmail: ADMIN_EMAIL,
    isAdmin: () => adminSignedIn,
    isReady: () => adminReady,
    getUser: () => currentUser,
    requireAdmin,
    signIn,
    signOut,
    onChange(listener) {
      listeners.add(listener);
      listener({
        ready: adminReady,
        isAdmin: adminSignedIn,
        user: currentUser,
        adminEmail: ADMIN_EMAIL
      });

      return () => listeners.delete(listener);
    }
  };

  document.addEventListener('DOMContentLoaded', attachPanels);

  if (!window.auth) {
    adminReady = true;
    notify();
    return;
  }

  auth.onAuthStateChanged(async user => {
    if (user && !isAuthorizedEmail(user.email)) {
      alert(`Signed-in account ${user.email} is not authorized for admin access.`);
      await auth.signOut();
      return;
    }

    currentUser = user;
    adminReady = true;
    adminSignedIn = Boolean(user && isAuthorizedEmail(user.email));
    notify();
  });
})();