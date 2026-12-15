const TASKS_KEY = 'todo-app:tasks';
const TITLE_KEY = 'todo-app:title';

function readJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable (e.g. private mode): keep working in memory.
  }
}

// Permanently removed tasks (id -1) are dropped and ids renumbered on load,
// because App relies on id === array index.
export function loadTasks(fallback) {
  const saved = readJSON(TASKS_KEY);
  if (!Array.isArray(saved)) return fallback();
  return saved
    .filter((task) => task && typeof task === 'object' && task.id >= 0)
    .map((task, index) => ({
      id: index,
      word: typeof task.word === 'string' ? task.word : '',
      time: typeof task.time === 'string' ? task.time : '',
      val: task.val === true,
      del: task.del === true,
      tag: task.tag === true && task.val !== true,
    }));
}

export function saveTasks(tasks) {
  writeJSON(TASKS_KEY, tasks);
}

export function loadTitle(fallback) {
  const saved = readJSON(TITLE_KEY);
  return typeof saved === 'string' ? saved : fallback;
}

export function saveTitle(title) {
  writeJSON(TITLE_KEY, title);
}
