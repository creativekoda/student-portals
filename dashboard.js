/* ============================================================
   Dashboard logic — loads the signed-in student's record
   from the "students" collection and renders it.
   ============================================================ */

wireLogoutButton("logoutBtn");

requireAuth(async (user) => {
  const loadingScreen = document.getElementById("loadingScreen");
  const dashContent = document.getElementById("dashContent");

  try {
    const doc = await db.collection("students").doc(user.uid).get();

    if (!doc.exists) {
      // Auth account exists but no student record — send back to register.
      window.location.href = "register.html";
      return;
    }

    const s = doc.data();
    const initials = (s.fullName || "?")
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    document.getElementById("welcomeName").textContent = s.fullName || "Student";

    const photoEl = document.getElementById("profilePhoto");
    if (s.photoBase64) {
      photoEl.src = s.photoBase64;
    } else {
      photoEl.remove();
      document.getElementById("photoFallback").textContent = initials;
      document.getElementById("photoFallback").style.display = "flex";
    }

    setText("dName", s.fullName);
    setText("dName2", s.fullName);
    setText("dId", s.studentId);
    setText("dEmail", s.email);
    setText("dPhone", s.phone);
    setText("dDept", s.department);
    setText("dDept2", s.department);
    setText("dLevel", s.level);
    setText("dLevel2", s.level);
    setText("dDob", s.dob);
    setText("dAddress", s.address);

    const created = s.createdAt && s.createdAt.toDate ? s.createdAt.toDate() : null;
    const joinedStr = created
      ? created.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
      : "—";
    setText("dJoined", joinedStr);
    setText("dJoined2", joinedStr);

    loadingScreen.style.display = "none";
    dashContent.style.display = "block";
  } catch (err) {
    loadingScreen.textContent = "Could not load your profile. Please refresh.";
    console.error(err);
  }
});

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value || "—";
}
