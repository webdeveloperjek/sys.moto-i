'use strict';

const signInPage = document.querySelector('#sign-in');
const dashboardShell = document.querySelector('.shell');
const signInForm = document.querySelector('#sign-in-form');
const demoUsername = document.querySelector('#demo-username');
const demoPassword = document.querySelector('#demo-password');
const passwordToggle = document.querySelector('#toggle-password');
const signInError = document.querySelector('#sign-in-error');
const signInLoading = document.querySelector('#sign-in-loading');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const demoSessionKey = 'moto-i-demo-session';
let signedIn = false;
let openingDashboard = false;
let loadingFallback;

try {
  signedIn = sessionStorage.getItem(demoSessionKey) === 'admin';
} catch {
  // The demo still works until reload when browser storage is unavailable.
}

function setDemoSession(active) {
  signedIn = active;
  try {
    if (active) sessionStorage.setItem(demoSessionKey, 'admin');
    else sessionStorage.removeItem(demoSessionKey);
  } catch {
    // Keep this session in memory if browser storage is unavailable.
  }
}

function replaceRoute(route) {
  if (window.location.hash === route) return;
  try {
    window.history.replaceState(null, '', route);
  } catch {
    window.location.replace(route);
  }
}

function showCurrentView(focusHeading = false) {
  if (openingDashboard) return;
  signInPage.hidden = signedIn;
  dashboardShell.hidden = !signedIn;
  if (signedIn) {
    if (!window.location.hash || window.location.hash === '#login') replaceRoute('#overview');
    render(focusHeading);
  } else {
    replaceRoute('#login');
    document.title = 'Sign in · moto-i Operations';
    if (focusHeading) document.querySelector('#sign-in-title').focus();
  }
}

function setPasswordVisible(visible) {
  demoPassword.type = visible ? 'text' : 'password';
  const label = visible ? 'Hide password' : 'Show password';
  passwordToggle.setAttribute('aria-label', label);
  passwordToggle.title = label;
  passwordToggle.querySelector('.eye-open').toggleAttribute('hidden', visible);
  passwordToggle.querySelector('.eye-closed').toggleAttribute('hidden', !visible);
}

function clearSignInError() {
  signInError.hidden = true;
  demoUsername.removeAttribute('aria-invalid');
  demoPassword.removeAttribute('aria-invalid');
}

function finishSignIn() {
  if (!openingDashboard) return;
  window.clearTimeout(loadingFallback);
  openingDashboard = false;
  actorIndex = users.findIndex((user) => !user.archived && user.status === 'Active' && user.role === 'Administrator');
  setDemoSession(true);
  replaceRoute('#overview');
  dashboardShell.classList.toggle('dashboard-arriving', !motionPreference.matches && !signInLoading.hidden);
  signInLoading.hidden = true;
  signInPage.inert = false;
  showCurrentView(true);
}

function startSignIn() {
  openingDashboard = true;
  if (motionPreference.matches) return finishSignIn();

  signInPage.inert = true;
  signInLoading.hidden = false;
  document.querySelector('#sign-in-status').focus();

  // Continue even if the browser suppresses CSS animation events.
  loadingFallback = window.setTimeout(finishSignIn, 1700);
}

signInLoading.addEventListener('animationend', (event) => {
  if (event.animationName === 'loading-progress') finishSignIn();
});
motionPreference.addEventListener('change', (event) => {
  if (event.matches) {
    dashboardShell.classList.remove('dashboard-arriving');
    finishSignIn();
  }
});
dashboardShell.addEventListener('animationend', (event) => {
  if (event.animationName === 'dashboard-arrive') dashboardShell.classList.remove('dashboard-arriving');
});

passwordToggle.addEventListener('click', () => setPasswordVisible(demoPassword.type === 'password'));
signInForm.addEventListener('input', clearSignInError);
signInForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (openingDashboard) return;
  const validUsername = demoUsername.value.trim() === 'admin';
  const validPassword = demoPassword.value === 'admin';
  if (!validUsername || !validPassword) {
    signInError.hidden = false;
    if (!validUsername) demoUsername.setAttribute('aria-invalid', 'true');
    if (!validPassword) demoPassword.setAttribute('aria-invalid', 'true');
    const invalidField = validUsername ? demoPassword : demoUsername;
    invalidField.focus();
    if (!motionPreference.matches) {
      invalidField.closest('.sign-in-field').animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }],
        { duration: 230, easing: 'ease-out' },
      );
    }
    return;
  }
  startSignIn();
});

document.querySelector('#sign-out').addEventListener('click', () => {
  setDemoSession(false);
  dashboardShell.classList.remove('dashboard-arriving');
  clearNotifications();
  signInForm.reset();
  clearSignInError();
  setPasswordVisible(false);
  showCurrentView(true);
});

window.addEventListener('hashchange', () => showCurrentView(true));
showCurrentView();
