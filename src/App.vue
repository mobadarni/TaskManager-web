<script setup>
import TaskList from "./components/TaskList.vue";
import ToastHost from "./components/ToastHost.vue";
</script>

<template>
  <div class="page">
    <div class="container">
      <h1>Task Manager</h1>
      <TaskList />
    </div>

    <!-- Toast overlay -->
    <ToastHost />
  </div>
</template>

<style>
:root { color-scheme: dark; }
* { box-sizing: border-box; }
html, body, #app, .page { height: 100%; }

body {
  margin: 0;
  background: #0b0c0f;
  color: #e5e7eb;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
}

/* Centered responsive container */
.container {
  width: min(100% - 2rem, 1000px);
  margin-inline: auto;
  padding-block: 2rem 4rem;
}

/* Heading */
h1 {
  margin: 0 0 1rem;
  font-weight: 600;
  font-size: clamp(20px, 2vw + 14px, 32px);
  text-align: center;
  color: #fff;
  letter-spacing: 0.02em;
}

/* Table layout refinement */
.container table { width: 100%; border-collapse: collapse; }
.container thead tr { border-bottom: 1px solid #2b2f36; }
.container tbody tr { border-bottom: 1px solid #1f2329; }

/* Toast positioning override (ensures it’s on top of everything) */
.toast-host {
  z-index: 9999;
}

/* Smooth fade-in animation for toasts */
.toast {
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
