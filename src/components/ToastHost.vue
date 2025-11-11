<script setup>
import { toasts, remove } from "../lib/toast";
</script>

<template>
  <div class="toast-host">
    <div
      v-for="t in toasts"
      :key="t.id"
      class="toast"
      :data-type="t.type"
      @click="remove(t.id)"
      role="status"
    >
      {{ t.message }}
    </div>
  </div>
</template>

<style>
.toast-host {
  position: fixed;
  top: 16px;
  right: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 9999;
}
.toast {
  padding: .6rem .8rem;
  border-radius: .55rem;
  border: 1px solid rgba(255,255,255,.08);
  box-shadow: 0 8px 24px rgba(0,0,0,.25);
  cursor: pointer;
  max-width: 360px;
}
.toast[data-type="success"] { background:#063;    color:#d1fae5; }
.toast[data-type="error"]   { background:#5c1b1b; color:#fecaca; }
.toast[data-type="info"]    { background:#1e3a8a; color:#bfdbfe; }
</style>
