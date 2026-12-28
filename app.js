const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const fmt = (n) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(n);
const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const key = "study-tempo-focus-v1";
function read(fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const save = (data) => localStorage.setItem(key, JSON.stringify(data));
function bind(selector, fn) {
  $(selector).onsubmit = (e) => {
    e.preventDefault();
    fn(Object.fromEntries(new FormData(e.currentTarget)), e.currentTarget);
  };
}
const dateString = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const today = dateString(new Date());
let lengths = read([25, 5]),
  index = 0,
  end = 0,
  left = 0;
all("input").forEach((el, i) => (el.value = lengths[i]));
function reset() {
  end = 0;
  left = lengths[index] * 60;
  render();
}
function next() {
  index = 1 - index;
  reset();
}
function render() {
  if (end) {
    left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    if (!left) {
      next();
      document.title = "Этап закончен";
      return;
    }
  }
  $(".num").textContent =
    String(Math.floor(left / 60)).padStart(2, "0") +
    ":" +
    String(left % 60).padStart(2, "0");
  $("#phase").textContent = index ? "Отдых" : "Фокус";
  $("progress").max = lengths[index] * 60;
  $("progress").value = left;
  $("#run").textContent = end ? "Пауза" : "Старт";
}
bind("form", () => {
  lengths = all("input").map((e) => +e.value);
  save(lengths);
  index = 0;
  reset();
});
$("#run").onclick = () => {
  end = end ? 0 : Date.now() + left * 1000;
  render();
};
$("#skip").onclick = next;
$("#reset").onclick = reset;
setInterval(render, 250);
reset();
