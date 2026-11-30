const form = document.querySelector('#form');
const input = document.querySelector('#task');
const addButton = document.querySelector('#add');
const list = document.querySelector('#list');
const message = document.querySelector('#message');
let tasks = [];

function render() {
  list.replaceChildren();
  let completed = 0;

  tasks.forEach((task, index) => {
    const item = document.createElement('li');
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    const text = document.createElement('span');
    const remove = document.createElement('button');

    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    text.textContent = task.text;
    if (task.done) completed++;

    checkbox.addEventListener('change', () => {
      const updated = tasks.slice();
      updated[index] = { text: task.text, done: checkbox.checked };
      save(updated);
    });

    remove.textContent = '×';
    remove.className = 'remove';
    remove.setAttribute('aria-label', 'Изтрий: ' + task.text);
    remove.addEventListener('click', () => {
      save(tasks.filter((task, position) => position !== index));
    });

    label.append(checkbox, text);
    item.append(label, remove);
    list.append(item);
  });

  document.querySelector('#count').textContent = completed + ' / ' + tasks.length + ' готови';
  document.querySelector('#empty').hidden = tasks.length > 0;
}

async function save(updated) {
  form.inert = true;
  list.inert = true;
  message.textContent = '';
  try {
    await chrome.storage.local.set({ tasks: updated });
    tasks = updated;
    return true;
  } catch {
    message.textContent = 'Записът не успя. Опитай отново.';
    return false;
  } finally {
    render();
    form.inert = false;
    list.inert = false;
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    message.textContent = 'Въведи задача, а не само интервали.';
    return;
  }
  if (tasks.length >= 50) {
    message.textContent = 'Можеш да запазиш до 50 задачи. Изтрий някоя стара.';
    return;
  }
  if (await save([...tasks, { text, done: false }])) input.value = '';
  input.focus();
});

async function load() {
  try {
    const data = await chrome.storage.local.get({ tasks: [] });
    tasks = data.tasks;
    render();
    addButton.disabled = false;
  } catch {
    message.textContent = 'Списъкът не се зареди. Затвори и отвори разширението.';
  }
}

load();
