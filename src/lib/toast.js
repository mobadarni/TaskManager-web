// src/lib/toast.js
import { ref } from "vue";

export const toasts = ref([]);

let seq = 1;
function push(type, message, opts = {}) {
  const id = seq++;
  toasts.value.push({ id, type, message });
  const timeout = opts.timeout ?? 2500;
  if (timeout !== 0) {
    setTimeout(() => remove(id), timeout);
  }
}
export const toast = {
  success(msg, opts) { push("success", msg, opts); },
  error(msg, opts) { push("error", msg, opts); },
  info(msg, opts) { push("info", msg, opts); },
};
export function remove(id) {
  toasts.value = toasts.value.filter(t => t.id !== id);
}
