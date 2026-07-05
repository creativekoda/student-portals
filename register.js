/* ============================================================
   Registration logic
   - Creates a Firebase Auth account (email + password)
   - Resizes/compresses the chosen photo in the browser
   - Writes a matching document to the "students" collection
     in Firestore, keyed by the new user's uid
   ============================================================ */

let photoBase64 = null; // holds the compressed photo once chosen

const photoInput = document.getElementById("photoInput");
const photoPreview = document.getElementById("photoPreview");

photoInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (evt) => {
    const img = new Image();
    img.onload = () => {
      // Resize to a max of 300x300 so the base64 string stays
      // comfortably under Firestore's 1MB-per-document limit.
      const MAX = 300;
      let { width, height } = img;
      if (width > height && width > MAX) {
        height = Math.round((height * MAX) / width);
        width = MAX;
      } else if (height > MAX) {
        width = Math.round((width * MAX) / height);
        height = MAX;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      photoBase64 = canvas.toDataURL("image/jpeg", 0.72);
      photoPreview.src = photoBase64;
    };
    img.src = evt.target.result;
  };
  reader.readAsDataURL(file);
});

const form = document.getElementById("registerForm");
const msgBox = document.getElementById("msgBox");

function showMsg(text, type) {
  msgBox.textContent = text;
  msgBox.className = "msg " + type;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fullName = document.getElementById("fullName").value.trim();
  const studentId = document.getElementById("studentId").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const department = document.getElementById("department").value.trim();
  const level = document.getElementById("level").value;
  const dob = document.getElementById("dob").value;
  const address = document.getElementById("address").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (password !== confirmPassword) {
    showMsg("Passwords do not match.", "error");
    return;
  }
  if (password.length < 6) {
    showMsg("Password must be at least 6 characters.", "error");
    return;
  }

  const submitBtn = form.querySelector("button[type=submit]");
  submitBtn.disabled = true;
  submitBtn.textContent = "Creating account...";

  try {
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    const uid = cred.user.uid;

    await db.collection("students").doc(uid).set({
      fullName,
      studentId,
      email,
      phone,
      department,
      level,
      dob,
      address,
      photoBase64: photoBase64 || null,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    await cred.user.updateProfile({ displayName: fullName });

    window.location.href = "dashboard.html";
  } catch (err) {
    showMsg(friendlyError(err), "error");
    submitBtn.disabled = false;
    submitBtn.textContent = "Create My Account";
  }
});

function friendlyError(err) {
  switch (err.code) {
    case "auth/email-already-in-use":
      return "That email is already registered. Try logging in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Please choose a stronger password (6+ characters).";
    default:
      return err.message || "Something went wrong. Please try again.";
  }
}
