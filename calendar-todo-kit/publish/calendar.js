const API = "http://localhost:3000";
const token = localStorage.getItem("token");
const email = localStorage.getItem("email");

if (!token) location.href = "./login.html";

document.querySelector("header span.hidden").textContent = email || "";
document.querySelector("header button").addEventListener("click", () => {
  localStorage.clear();
  location.href = "./login.html";
});

const [calendarSection, dayPanel] = document.querySelectorAll("main > section");
const monthTitle = calendarSection.querySelector("h2");
const [prevBtn, todayBtn, nextBtn] =
  calendarSection.querySelectorAll("h2 + div button");
const grid = calendarSection.querySelector(".grid.grid-cols-7.gap-1");

const dayDateEl = dayPanel.querySelector("div > p.tabular-nums");
const dayTitleEl = dayPanel.querySelector("div > h2");
const dayCountEl = dayPanel.querySelector("div > p.text-stone-500");
const form = dayPanel.querySelector("form");
const input = form.querySelector("input");
const errorEl = form.nextElementSibling;
const list = dayPanel.querySelector("ul");

let todos = [];
let viewYear = new Date().getFullYear();
let viewMonth = new Date().getMonth(); // 0~11
let selectedDate = toDateStr(new Date());

function toDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getTodosByDate(dateStr) {
  return todos.filter((t) => (t.date || "").slice(0, 10) === dateStr);
}

async function request(path, method = "GET", body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function loadTodos() {
  try {
    const json = await request("/todos");
    todos = json.data || [];
    render();
  } catch {
    console.log("サーバー未接続（カレンダーのみ表示）");
  }
}

function render() {
  renderCalendar();
  renderDayPanel();
}

function renderCalendar() {
  monthTitle.textContent = `${viewYear}年 ${viewMonth + 1}月`;
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const todayStr = toDateStr(new Date());

  grid.innerHTML = "";
  for (let i = 0; i < 42; i++) {
    const d = new Date(viewYear, viewMonth, 1 - firstDay + i);
    const dateStr = toDateStr(d);
    const inMonth = d.getMonth() === viewMonth;
    const isSelected = dateStr === selectedDate;
    const isToday = dateStr === todayStr;

    const dayTodos = getTodosByDate(dateStr);
    const done = dayTodos.filter((t) => t.done).length;
    const total = dayTodos.length;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = isSelected
      ? "flex h-14 flex-col items-center gap-1 rounded-xl bg-stone-900 pt-1.5 text-white sm:h-20"
      : `flex h-14 flex-col items-center gap-1 rounded-xl pt-1.5 sm:h-20 ${inMonth ? "hover:bg-stone-100" : "text-stone-300"}`;

    const numClass = isSelected
      ? "grid size-7 place-items-center rounded-full text-sm font-bold"
      : isToday
        ? "grid size-7 place-items-center rounded-full bg-orange-500 text-sm font-bold text-white"
        : "grid size-7 place-items-center rounded-full text-sm";

    const badgeClass = isSelected
      ? "bg-white/15 text-white"
      : done === total
        ? "bg-emerald-100 text-emerald-700"
        : "bg-stone-100 text-stone-600";

    const badge = total
      ? `<span class="rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${badgeClass}">${done}/${total}</span>`
      : "";

    btn.innerHTML = `<span class="${numClass}">${d.getDate()}</span>${badge}`;
    btn.addEventListener("click", () => {
      selectedDate = dateStr;
      viewYear = d.getFullYear();
      viewMonth = d.getMonth();
      render();
    });

    grid.appendChild(btn);
  }
}

function renderDayPanel() {
  const [y, m, day] = selectedDate.split("-").map(Number);
  const week = ["日", "月", "火", "水", "木", "金", "土"][
    new Date(y, m - 1, day).getDay()
  ];

  dayDateEl.textContent = selectedDate;
  dayTitleEl.textContent = `${m}月 ${day}日 ${week}`;

  const dayTodos = getTodosByDate(selectedDate);
  const doneCount = dayTodos.filter((t) => t.done).length;
  dayCountEl.textContent = `タスク ${dayTodos.length} 件 ${doneCount} 完了`;

  if (!dayTodos.length) {
    list.innerHTML = `<li class="py-8 text-center text-sm text-stone-500">タスクはありません</li>`;
    return;
  }

  list.innerHTML = "";
  dayTodos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = "flex items-center gap-2 py-3";
    li.innerHTML = `
      <label class="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
        <input type="checkbox" ${todo.done ? "checked" : ""} class="size-5 shrink-0 accent-emerald-600">
        <span class="truncate ${todo.done ? "text-stone-400 line-through" : ""}">${todo.title}</span>
      </label>
      <button type="button" class="edit-btn px-2 text-stone-400 hover:text-stone-700">✎</button>
      <button type="button" class="del-btn px-2 text-stone-400 hover:text-rose-600">✕</button>
    `;

    li.querySelector("input").addEventListener("change", async (e) => {
      todo.done = e.target.checked;
      render();
      try {
        await request(`/todo/${todo.id}`, "PATCH", {
          title: todo.title,
          done: todo.done,
        });
      } catch {}
    });

    li.querySelector(".edit-btn").addEventListener("click", async () => {
      const next = prompt("タスクを編集", todo.title);
      if (!next?.trim()) return;
      todo.title = next.trim();
      render();
      try {
        await request(`/todo/${todo.id}`, "PATCH", {
          title: todo.title,
          done: todo.done,
        });
      } catch {}
    });

    li.querySelector(".del-btn").addEventListener("click", async () => {
      todos = todos.filter((t) => t.id !== todo.id);
      render();
      try {
        await request(`/todo/${todo.id}`, "DELETE");
      } catch {}
    });

    list.appendChild(li);
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return errorEl.classList.remove("hidden");

  errorEl.classList.add("hidden");
  input.value = "";

  const tempTodo = { id: Date.now(), date: selectedDate, title, done: false };
  todos.push(tempTodo);
  render();

  try {
    await request("/todo", "POST", { date: selectedDate, title, user_id: 1 });
    await loadTodos();
  } catch {}
});

function changeMonth(delta) {
  viewMonth += delta;
  if (viewMonth < 0) {
    viewMonth = 11;
    viewYear--;
  }
  if (viewMonth > 11) {
    viewMonth = 0;
    viewYear++;
  }
  renderCalendar();
}

prevBtn.addEventListener("click", () => changeMonth(-1));
nextBtn.addEventListener("click", () => changeMonth(1));
todayBtn.addEventListener("click", () => {
  const now = new Date();
  viewYear = now.getFullYear();
  viewMonth = now.getMonth();
  selectedDate = toDateStr(now);
  render();
});

render();
loadTodos();
