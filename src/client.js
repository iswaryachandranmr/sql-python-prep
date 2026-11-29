let worker;
let sequence = 0;
const pending = new Map();

function stop(message) {
  worker?.terminate();
  worker = undefined;
  for (const { timer, reject } of pending.values()) {
    clearTimeout(timer);
    reject(new Error(message));
  }
  pending.clear();
}

export function execute(action, fields) {
  if (!worker) {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      const request = pending.get(data.token);
      if (!request) return;
      clearTimeout(request.timer);
      pending.delete(data.token);
      if (data.error) request.reject(new Error(data.error));
      else request.resolve(data.result);
    };
    worker.onerror = () => stop('SQLite could not load. Refresh the page and try again.');
  }
  const token = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => stop('The query timed out. Check recursive CTEs, joins and result size.'), 6000);
    pending.set(token, { resolve, reject, timer });
    worker.postMessage({ action, token, ...fields });
  });
}
