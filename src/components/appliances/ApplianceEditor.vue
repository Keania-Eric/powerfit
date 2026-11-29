<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { CATEGORIES } from "@/data/categories";
import type { CategoryId } from "@/data/categories";
import { catalogueById } from "@/data/appliances";
import { icons } from "@/data/photos";
import { specLine } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
const name = ref("");
const category = ref<CategoryId>("other");
const watts = ref(100);
const surge = ref(100);
const motor = ref(false);
const error = ref("");

const editing = computed(() => {
  const editor = store.editor;
  if (!editor || editor.mode !== "edit") return null;
  return store.resolved.find((item) => item.id === editor.id) ?? null;
});
const catalogueItem = computed(() => (editing.value && !editing.value.custom ? catalogueById.get(editing.value.id) : undefined));

watch(
  () => store.editor,
  (editor) => {
    error.value = "";
    if (!editor) return;
    if (editor.mode === "create") {
      name.value = "";
      category.value = "other";
      watts.value = 100;
      surge.value = 100;
      motor.value = false;
      return;
    }
    const row = store.resolved.find((item) => item.id === editor.id);
    if (!row) return;
    name.value = row.listName;
    category.value = row.category;
    watts.value = row.watts;
    surge.value = row.surgeW;
    motor.value = row.motor;
  },
  { immediate: true },
);

const badge = computed(() => {
  if (!editing.value) return "Your value";
  return specLine(editing.value.source, editing.value.watts, "long");
});

function close() {
  store.editor = null;
}

function onKey(event: KeyboardEvent) {
  if (event.key === "Escape") close();
}

watch(
  () => store.editor,
  (editor) => {
    if (editor) window.addEventListener("keydown", onKey);
    else window.removeEventListener("keydown", onKey);
  },
);

function save() {
  const parsedWatts = Number(watts.value);
  const parsedSurge = Number(surge.value);
  if (!Number.isFinite(parsedWatts) || parsedWatts < 1 || parsedWatts > 20000) {
    error.value = "Enter a wattage between 1 and 20,000.";
    return;
  }
  if (!Number.isFinite(parsedSurge) || parsedSurge < parsedWatts) {
    error.value = "Starting watts cannot be lower than running watts.";
    return;
  }
  const editor = store.editor;
  if (!editor) return;
  if (editor.mode === "create") {
    if (!name.value.trim()) {
      error.value = "Name the appliance.";
      return;
    }
    store.addCustom({
      name: name.value,
      category: category.value,
      watts: parsedWatts,
      surgeW: parsedSurge,
      motor: motor.value,
      qty: 1,
      hoursPerDay: 4,
      continuous: false,
      includeInBackup: true,
    });
    close();
    return;
  }
  if (editing.value?.custom) {
    store.updateCustom(editor.id, {
      name: name.value,
      category: category.value,
      watts: parsedWatts,
      surgeW: parsedSurge,
      motor: motor.value,
    });
    close();
    return;
  }
  const original = catalogueItem.value;
  if (original && parsedWatts === original.watts && parsedSurge === original.surgeW) {
    store.clearOverride(editor.id);
  } else {
    store.updateSelection(editor.id, { wattsOverride: parsedWatts, surgeOverride: parsedSurge });
  }
  close();
}

function resetEstimate() {
  if (store.editor?.mode === "edit") store.clearOverride(store.editor.id);
  close();
}

function remove() {
  if (store.editor?.mode === "edit") store.remove(store.editor.id);
  close();
}
</script>

<template>
  <div v-if="store.editor" class="no-print fixed inset-0 z-40 overflow-y-auto bg-tint-soft px-5 py-10" role="dialog" aria-modal="true">
    <div class="mx-auto w-full max-w-[560px] rounded-panel bg-surface p-5 md:p-8">
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-eyebrow font-semibold uppercase text-primary">{{ store.editor.mode === "create" ? "Your value" : badge }}</p>
          <h2 class="mt-2 text-card-title font-semibold text-heading">
            {{ store.editor.mode === "create" ? "Add a custom appliance" : "Appliance details" }}
          </h2>
        </div>
        <button type="button" class="flex size-11 items-center justify-center rounded-search bg-subtle" aria-label="Close" @click="close">
          <img :src="icons.close" alt="" class="size-6" />
        </button>
      </div>
      <p class="mt-3 text-sm leading-snug text-muted">
        Catalogue figures stay labelled Estimated or Verified until you change them. Your edits are labelled Your value.
      </p>
      <form class="mt-5 space-y-4" @submit.prevent="save">
        <label v-if="store.editor.mode === 'create' || editing?.custom" class="block">
          <span class="text-sm font-semibold">Name</span>
          <input v-model="name" maxlength="60" class="mt-2 h-[52px] w-full rounded-search border border-border-input bg-surface px-4" />
        </label>
        <p v-else class="text-lead font-semibold">{{ name }}</p>
        <label v-if="store.editor.mode === 'create' || editing?.custom" class="block">
          <span class="text-sm font-semibold">Category</span>
          <select v-model="category" class="mt-2 h-[52px] w-full rounded-search border border-border-input bg-surface px-4">
            <option v-for="item in CATEGORIES.filter((entry) => entry.id !== 'all')" :key="item.id" :value="item.id">
              {{ item.name }}
            </option>
          </select>
        </label>
        <label class="block">
          <span class="text-sm font-semibold">Running watts</span>
          <input v-model.number="watts" type="number" min="1" max="20000" class="mt-2 h-[52px] w-full rounded-search border border-border-input bg-surface px-4" />
        </label>
        <label class="block">
          <span class="text-sm font-semibold">Starting watts</span>
          <input v-model.number="surge" type="number" min="1" max="60000" class="mt-2 h-[52px] w-full rounded-search border border-border-input bg-surface px-4" />
        </label>
        <label v-if="store.editor.mode === 'create' || editing?.custom" class="flex items-center gap-2 text-sm">
          <input v-model="motor" type="checkbox" class="size-4 accent-primary" />
          Motor or compressor (fridge, pump, AC)
        </label>
        <p v-if="catalogueItem" class="text-meta text-muted">{{ catalogueItem.notes }}</p>
        <p v-if="error" class="text-sm font-semibold text-primary">{{ error }}</p>
        <button type="submit" class="h-[52px] w-full rounded-control bg-primary font-semibold text-white">
          {{ store.editor.mode === "create" ? "Add appliance" : "Save" }}
        </button>
        <button
          v-if="catalogueItem && editing?.source === 'user'"
          type="button"
          class="h-12 w-full rounded-control border border-border font-semibold text-primary"
          @click="resetEstimate"
        >
          Use the catalogue figure
        </button>
        <button v-if="store.editor.mode === 'edit'" type="button" class="h-12 w-full text-sm font-semibold text-muted" @click="remove">
          Remove
        </button>
      </form>
    </div>
  </div>
</template>
