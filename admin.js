/* ============================================================
   Admin records logic
   - Confirms the signed-in user is listed in the "admins"
     collection before showing anything
   - Loads every document from "students" and renders a
     searchable list + detail panel
   ============================================================ */

wireLogoutButton("logoutBtn");

let allStudents = [];

requireAuth(async (user) => {
  const loadingScreen = document.getElementById("loadingScreen");
  const deniedScreen = document.getElementById("deniedScreen");
  const adminContent = document.getElementById("adminContent");

  try {
    const adminDoc = await db.collection("admins").doc(user.uid).get();

    if (!adminDoc.exists) {
      loadingScreen.style.display = "none";
      deniedScreen.style.display = "flex";
      return;
    }

    const snapshot = await db.collection("students").orderBy("fullName").get();
    allStudents = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    renderList(allStudents);
    document.getElementById("studentCount").textContent =
      allStudents.length + (allStudents.length === 1 ? " student registered" : " students registered");

    loadingScreen.style.display = "none";
    adminContent.style.display = "block";
  } catch (err) {
    console.error(err);
    loadingScreen.textContent = "Something went wrong loading records. Please refresh.";
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      renderList(allStudents);
      return;
    }
    const filtered = allStudents.filter((s) =>
      [s.fullName, s.studentId, s.email, s.department]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q))
    );
    renderList(filtered);
  });
});

function renderList(students) {
  const listEl = document.getElementById("studentList");
  listEl.innerHTML = "";

  if (students.length === 0) {
    listEl.innerHTML = '<div class="empty-state">No matching students found.</div>';
    return;
  }

  students.forEach((s) => {
    const row = document.createElement("div");
    row.className = "student-row";
    row.dataset.id = s.id;

    const initials = (s.fullName || "?")
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    row.innerHTML = `
      ${
        s.photoBase64
          ? `<img class="row-avatar" src="${s.photoBase64}" alt="">`
          : `<div class="row-avatar">${initials}</div>`
      }
      <div class="row-info">
        <div class="name">${escapeHtml(s.fullName || "Unnamed")}</div>
        <div class="sub">${escapeHtml(s.studentId || "—")} · ${escapeHtml(s.department || "—")}</div>
      </div>
    `;

    row.addEventListener("click", () => {
      document.querySelectorAll(".student-row").forEach((r) => r.classList.remove("active"));
      row.classList.add("active");
      showDetail(s);
    });

    listEl.appendChild(row);
  });
}

function showDetail(s) {
  document.getElementById("detailEmpty").style.display = "none";
  document.getElementById("detailBody").style.display = "block";

  const photo = document.getElementById("detailPhoto");
  const fallback = document.getElementById("detailPhotoFallback");
  if (s.photoBase64) {
    photo.src = s.photoBase64;
    photo.style.display = "block";
    fallback.style.display = "none";
  } else {
    photo.style.display = "none";
    fallback.style.display = "flex";
    fallback.textContent = (s.fullName || "?")
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  setText("dtName", s.fullName);
  setText("dtDeptLevel", [s.department, s.level].filter(Boolean).join(" · "));
  setText("dtId", s.studentId);
  setText("dtEmail", s.email);
  setText("dtPhone", s.phone);
  setText("dtDob", s.dob);
  setText("dtAddress", s.address);
  setText("dtDept", s.department);
  setText("dtLevel", s.level);

  const created = s.createdAt && s.createdAt.toDate ? s.createdAt.toDate() : null;
  setText(
    "dtJoined",
    created
      ? created.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
      : "—"
  );
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value || "—";
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
