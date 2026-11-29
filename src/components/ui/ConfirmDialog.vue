<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";

defineProps<{ open: boolean }>();
const emit = defineEmits<{ keep: []; confirm: [] }>();

function onKey(event: KeyboardEvent) {
  if (event.key === "Escape") emit("keep");
}

onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <div
    v-if="open"
    class="no-print fixed inset-0 z-50 flex items-center justify-center bg-tint-soft px-5"
    role="dialog"
    aria-modal="true"
    aria-labelledby="reset-title"
  >
    <div class="w-full max-w-[350px] rounded-panel bg-surface p-5">
      <h2 id="reset-title" class="text-[26px] font-semibold leading-[1.45] text-heading">
        Start a new<br />calculation?
      </h2>
      <p class="mt-4 text-base leading-[1.45] text-muted">
        Your appliance list will be cleared. Save a copy of this plan first if you want to keep it.
      </p>
      <button type="button" class="mt-6 h-[52px] w-full rounded-control bg-primary text-base font-semibold text-white" @click="emit('keep')">
        Keep my plan
      </button>
      <button
        type="button"
        class="mt-3 h-[52px] w-full rounded-control border border-border bg-surface text-base font-semibold text-primary"
        @click="emit('confirm')"
      >
        Start new calculation
      </button>
    </div>
  </div>
</template>
