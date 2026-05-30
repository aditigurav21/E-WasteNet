// Handle Sign-Up
document
  .getElementById("signupForm")
  ?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("newUsername").value;
    const password = document.getElementById("newPassword").value;
    const popup = document.getElementById("popup");

    if (!username || !password) {
      alert("❌ Please enter both username and password!");
      return;
    }

    const response = await fetch("http://localhost:3000/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (response.ok) {
      popup.style.display = "block"; // Show pop-up

      setTimeout(() => {
        window.location.href = "login.html"; // Redirect to login page
      }, 2000);
    } else {
      alert("❌ " + data.message);
    }
  });

// Handle Login
document
  .getElementById("loginForm")
  ?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const messageElement = document.getElementById("loginMessage");

    if (!username || !password) {
      showMessage("❌ Please enter both username and password!", true);
      return;
    }

    const response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem("token", data.token);
      showMessage("✅ Login successful! Redirecting...", false);

      //setTimeout(() => {
      //  window.location.href = "dashboard.html"; // Redirect to dashboard
     // }, 2000);
    } else {
      showMessage("❌ " + data.message, true);
    }
  });

// ✅ Function to Show Message on Screen
function showMessage(message, isError) {
  const messageElement = document.getElementById("loginMessage");
  messageElement.innerText = message;
  messageElement.className = isError ? "error" : "success";
}
