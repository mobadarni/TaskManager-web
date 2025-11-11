<script setup>
import { ref, onMounted } from "vue";
import { api, unwrapPage } from "../lib/api";
import TaskForm from "./TaskForm.vue";
import Draggable from "vuedraggable";
import { toast } from "../lib/toast";

const tasks = ref([]);
const loading = ref(false);
const error = ref("");
const search = ref("");
const page = ref(1);
const meta = ref({ current_page: 1, last_page: 1, per_page: 10, total: 0 });

const formOpen = ref(false);
const formMode = ref("create");
const currentTask = ref(null);

async function fetchTasks() {
  loading.value = true;
  error.value = "";
  try {
    const res = await api.get("/tasks", {
      params: { page: page.value, search: search.value || undefined },
    });
    const { items, meta: m } = unwrapPage(res);
    tasks.value = items;
    meta.value = m;
  } catch (e) {
    error.value = e?.response?.data?.message || e.message || "Failed to load tasks";
  } finally {
    loading.value = false;
  }
}

function go(to) {
  if (to < 1 || (meta.value.last_page && to > meta.value.last_page)) return;
  page.value = to;
  fetchTasks();
}

async function removeTask(id) {
  if (!confirm("Delete this task?")) return;
  try {
    await api.delete(`/tasks/${id}`);
    if (tasks.value.length === 1 && page.value > 1) page.value -= 1;
    await fetchTasks();
    toast.success("Task deleted");
  } catch (e) {
    toast.error(e?.response?.data?.message ?? "Failed to delete");
  }
}

function openCreate() {
  formMode.value = "create";
  currentTask.value = null;
  formOpen.value = true;
}

function openEdit(task) {
  formMode.value = "edit";
  currentTask.value = { ...task };
  formOpen.value = true;
}

async function handleSaved(payload) {
  try {
    if (formMode.value === "create") {
      await api.post("/tasks", payload);
      toast.success("Task created");
    } else {
      await api.put(`/tasks/${currentTask.value.id}`, payload);
      toast.success("Task updated");
    }
    formOpen.value = false;
    await fetchTasks();
  } catch (e) {
    toast.error(e?.response?.data?.message ?? "Failed to save");
    console.error(e);
  }
}

/** Drag & drop reorder for current page */
async function onReorder() {
  try {
    const payload = {
      order: tasks.value.map((t, idx) => ({ id: t.id, order: idx + 1 })),
    };
    await api.patch("/tasks/reorder", payload);
    await fetchTasks();
    toast.success("Order updated");
  } catch (e) {
    toast.error("Failed to reorder");
    console.error(e);
  }
}

onMounted(fetchTasks);
</script>

<template>
  <section>
    <!-- toolbar -->
    <div style="display:flex; gap:.5rem; align-items:center; margin-bottom:1rem;">
      <form @submit.prevent="page=1; fetchTasks()" style="display:flex; gap:.5rem; align-items:center; flex:1;">
        <input
          v-model="search"
          placeholder="Search tasks…"
          class="input"
          style="flex:1;"
        />
        <button type="submit" class="btn">Search</button>
        <button type="button" class="btn btn-ghost" @click="search=''; page=1; fetchTasks()">Reset</button>
      </form>

      <button type="button" class="btn btn-primary" @click="openCreate">New</button>
    </div>

    <!-- list -->
    <div v-if="loading">Loading…</div>
    <div v-else-if="error" style="color:#b00020">{{ error }}</div>
    <div v-else>
      <div v-if="tasks.length === 0" class="empty">
        <div style="margin-bottom:.5rem;">No tasks yet.</div>
        <button class="btn btn-primary" @click="openCreate">Create your first task</button>
      </div>

      <table v-else style="width:100%; border-collapse:collapse; margin-bottom:.75rem;">
        <thead>
          <tr style="text-align:left; border-bottom:1px solid #2b2f36;">
            <th style="padding:.5rem;">No.</th>
            <th style="padding:.5rem;">Title</th>
            <th style="padding:.5rem;">Description</th>
            <th style="padding:.5rem;">ID</th>
            <th style="padding:.5rem;">Status</th>
            <th style="padding:.5rem;">Due</th>
            <th style="padding:.5rem; text-align:right;">Actions</th>
          </tr>
        </thead>

        <Draggable
          tag="tbody"
          v-model="tasks"
          item-key="id"
          handle=".grab"
          @end="onReorder"
        >
          <template #item="{ element: t }">
            <tr style="border-bottom:1px solid #1f2329;">
              <td style="padding:.5rem;">
                <span class="grab" title="Drag to reorder" style="cursor:grab; user-select:none;">⋮⋮</span>
                &nbsp;{{ t.order }}
              </td>
              <td style="padding:.5rem;">{{ t.title }}</td>
              <td style="padding:.5rem; max-width: 420px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                {{ t.description ?? "—" }}
              </td>
              <td style="padding:.5rem;">{{ t.id }}</td>
              <td style="padding:.5rem; text-transform:capitalize;">
                <span
                  :style="{
                    padding: '.2rem .6rem',
                    borderRadius: '12px',
                    fontSize: '.8rem',
                    textTransform: 'capitalize',
                    fontWeight: 500,
                    background: t.status==='done' ? 'rgba(34,197,94,.15)' : t.status==='in_progress' ? 'rgba(234,179,8,.15)' : 'rgba(59,130,246,.15)',
                    color: t.status==='done' ? '#4ade80' : t.status==='in_progress' ? '#facc15' : '#60a5fa'
                  }"
                >{{ t.status }}</span>
              </td>
              <td style="padding:.5rem;">{{ t.due_date ?? "—" }}</td>
              <td style="padding:.5rem; text-align:right;">
                <div style="display:flex; gap:.4rem; justify-content:flex-end;">
                  <button class="btn" @click="openEdit(t)">Edit</button>
                  <button class="btn btn-danger" @click="removeTask(t.id)">Delete</button>
                </div>
              </td>
            </tr>
          </template>
        </Draggable>
      </table>

      <nav v-if="meta.last_page > 1" style="display:flex; gap:.5rem; align-items:center;">
        <button class="btn" :disabled="page<=1" @click="go(page-1)">Prev</button>
        <span>Page {{ meta.current_page }} / {{ meta.last_page }}</span>
        <button class="btn" :disabled="page>=meta.last_page" @click="go(page+1)">Next</button>
      </nav>
    </div>

    <TaskForm
      :open="formOpen"
      :mode="formMode"
      :task="currentTask"
      @close="formOpen=false"
      @saved="handleSaved"
    />
  </section>
</template>
