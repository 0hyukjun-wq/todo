const form = document.querySelector("form");
const emailInput = form.querySelector('input[type="email"]');
const passwordInput = form.querySelector('input[type="password"]');
const errorBox = form.querySelector("p");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  errorBox.classList.add("hidden");

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    errorBox.textContent = "이메일과 비밀번호를 입력해 주세요";
    errorBox.classList.remove("hidden");
    return;
  }

  localStorage.setItem("token", "temp-token");
  localStorage.setItem("email", email);
  location.href = "./calendar.html";
});
