/* ============================================================
   Shared auth helpers used across dashboard.html
   ============================================================ */

// Redirects to login.html if nobody is signed in.
// Calls onReady(user) once we know a user IS signed in.
function requireAuth(onReady) {
  auth.onAuthStateChanged((user) => {
    if (!user) {
      window.location.href = "login.html";
    } else {
      onReady(user);
    }
  });
}

function wireLogoutButton(buttonId) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;
  btn.addEventListener("click", () => {
    auth.signOut().then(() => {
      window.location.href = "login.html";
    });
  });
}
