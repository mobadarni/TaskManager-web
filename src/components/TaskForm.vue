<script setup>
import { reactive, computed, watch } from "vue";

// Props
const props = defineProps({
  // open/close controlled by parent via v-model:open
  open: { type: Boolean, default: false },
  // when editing, pass the task object; when creating, pass null
  task: {
    type: Object,
    default: null,
  },
  mode: {
    type: String,
    default: "create", // "create" | "edit"
  },
});

const emit = defineEmits(["close", "saved"]);

// form state
const form = reactive({
  title: "",
  description: "",
  status: "todo",
  due_date: "",
});

const isEdit = computed(() => props.mode === "edit");
const heading = computed(() => (isEdit.value ? "Edit Task" : "New Task"));
const submitLabel = computed(() => (isEdit.value ? "Save changes" : "Create task"));
const hasError = reactive({ title: false });

// initialize when task changes or dialog opens
watch(
  () => [props.open, props.task, props.mode],
  () => {
    if (!props.open) return;
    if (props.task && isEdit.value) {
      form.title = props.task.title ?? "";
      form.description = props.task.description ?? "";
      form.status = props.task.status ?? "todo";
      form.due_date = props.task.due_date ?? "";
    } else {
      form.title = "";
      form.description = "";
      form.status = "todo";
      form.due_date = "";
    }
    hasError.title = false;
  },
  { immediate: true }
);

function validate() {
  hasError.title = !form.title.trim();
  return !hasError.title;
}

function onCancel() {
  emit("close");
}

async function onSubmit() {
  if (!validate()) return;
  // Parent will handle the API call; we only emit the payload
  const payload = {
    title: form.title.trim(),
    description: form.description.trim() || null,
    status: form.status,
    due_date: form.due_date || null,
  };
  emit("saved", payload);
}
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center">
    <!-- backdrop -->
    <div class="absolute inset-0 bg-black/50" @click="onCancel"></div>

    <!-- dialog -->
    <div
      class="relative w-full max-w-lg mx-4 rounded-xl bg-white text-gray-900 shadow-xl overflow-hidden"
    >
      <header class="px-5 py-4 border-b border-gray-200">
        <h2 class="text-lg font-semibold">{{ heading }}</h2>
      </header>

      <form class="p-5 space-y-4" @submit.prevent="onSubmit">
        <div>
          <label class="block text-sm font-medium mb-1">Title <span class="text-red-600">*</span></label>
          <input
            v-model="form.title"
            type="text"
            class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="hasError.title ? 'border-red-500' : ''"
            placeholder="e.g. Write README"
          />
          <p v-if="hasError.title" class="mt-1 text-sm text-red-600">Title is required.</p>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Description</label>
          <textarea
            v-model="form.description"
            rows="3"
            class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Optional details..."
          ></textarea>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Status</label>
            <select
              v-model="form.status"
              class="w-full rounded-md border border-gray-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="todo">To do</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Due date</label>
            <input
              v-model="form.due_date"
              type="date"
              class="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="px-4 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50"
            @click="onCancel"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
          >
            {{ submitLabel }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* Minimal resets for the modal */
</style>
