/* ---------- To-do list ---------- */
const form = document.getElementById('todo-form');
const input = document.getElementById('task');
const list = document.getElementById('todo-list');
const errorBox = document.getElementById('todo-error');
const countBox = document.getElementById('todo-count');
let filter = 'all';

// Load saved tasks (try/catch because storage can be blocked, e.g. inside some iframes)
let todos = [];
try { todos = JSON.parse(localStorage.getItem('todos')) || []; } catch (e) { todos = []; }

function save() {
  try { localStorage.setItem('todos', JSON.stringify(todos)); } catch (e) { /* ignore */ }
}

function render() {
  list.innerHTML = '';
  // Array.filter chooses which tasks to show
  const visible = todos.filter(t => filter === 'all' || (filter === 'done' ? t.done : !t.done));
  visible.forEach(t => {
    const li = document.createElement('li');
    li.className = t.done ? 'done' : '';
    const box = document.createElement('input');
    box.type = 'checkbox'; box.checked = t.done;
    box.addEventListener('change', () => { t.done = box.checked; save(); render(); });
    const text = document.createElement('span');
    text.textContent = t.text;            // textContent (not innerHTML) prevents HTML injection
    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.addEventListener('click', () => { todos = todos.filter(x => x.id !== t.id); save(); render(); });
    li.append(box, text, del);
    list.appendChild(li);
  });
  // Array.filter again, to count remaining tasks
  const left = todos.filter(t => !t.done).length;
  countBox.textContent = todos.length ? `${left} of ${todos.length} tasks left` : 'No tasks yet – add one above.';
}

form.addEventListener('submit', e => {
  e.preventDefault();                      // stop the page reloading
  const value = input.value.trim();
  if (value === '') { errorBox.textContent = 'Please type a task before adding it.'; return; }
  errorBox.textContent = '';
  todos.push({ id: Date.now(), text: value, done: false });
  input.value = '';
  save(); render();
});

document.querySelectorAll('.filters button').forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.filters button').forEach(b => b.setAttribute('aria-pressed', b === btn));
    render();
  });
});
render();

/* ---------- Password strength ---------- */
const pw = document.getElementById('pw');
const fill = document.getElementById('fill');
const pwText = document.getElementById('pw-text');

function score(value) {
  let s = 0;
  if (value.length >= 8) s++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) s++;   // regular expressions
  if (/\d/.test(value)) s++;
  if (/[^A-Za-z0-9]/.test(value)) s++;
  return s;                                                // 0 to 4
}

pw.addEventListener('input', () => {
  const s = score(pw.value);
  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colours = ['#b3261e', '#d9622b', '#e0a800', '#6fa83a', '#1f8a4c'];
  fill.style.width = (pw.value ? (s + 1) * 20 : 0) + '%';
  fill.style.background = colours[s];
  pwText.textContent = pw.value ? labels[s] : 'Start typing…';
});
