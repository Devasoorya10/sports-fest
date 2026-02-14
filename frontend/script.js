document.getElementById("regForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);

  try {
    const res = await fetch("/register", {
      method: "POST",
      body: formData
    });

    if (res.ok) {
      window.location.href = "screenshot.html";
    } else {
      alert("Registration failed. Try again.");
    }
  } catch (err) {
    alert("Server error. Is backend running?");
  }
});