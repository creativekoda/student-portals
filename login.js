/* ============================================================
   Login logic
   ============================================================ */

const loginForm = document.getElementById("loginForm");
const loginMsg = document.getElementById("msgBox");

function showLoginMsg(text, type) {
  loginMsg.textContent = text;
  loginMsg.className = "msg " + type;
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const submitBtn = loginForm.querySelector("button[type=submit]");
  submitBtn.disabled = true;
  submitBtn.textContent = "Signing in...";

  try {
    await auth.signInWithEmailAndPassword(email, password);
    window.location.href = "dashboard.html";
  } catch (err) {
    showLoginMsg(friendlyLoginError(err), "error");
    submitBtn.disabled = false;
    submitBtn.textContent = "Sign In";
  }
});

function friendlyLoginError(err) {
  switch (err.code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email or password is incorrect.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return err.message || "Something went wrong. Please try again.";
  }
}
