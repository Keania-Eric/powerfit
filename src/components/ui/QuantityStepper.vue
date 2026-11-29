<script setup lang="ts">
import { icons } from "@/data/photos";

const props = withDefaults(
  defineProps<{
    qty: number;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
  }>(),
  { min: 0, max: 30, step: 1, label: "Quantity" },
);

const emit = defineEmits<{ change: [value: number] }>();

function round(value: number): number {
  const factor = props.step < 1 ? 100 : 1;
  return Math.round(value * factor) / factor;
}

function display(value: number): string {
  return Number.isInteger(value) ? String(value) : String(round(value));
}

function decrease() {
  const next = round(props.qty - props.step);
  if (next < props.min) return;
  emit("change", next);
}

function increase() {
  const next = round(props.qty + props.step);
  if (next > props.max) return;
  emit("change", next);
}
</script>

<template>
  <div class="flex h-11 items-center rounded-control border border-border bg-surface" role="group" :aria-label="label">
    <button
      type="button"
      class="flex size-11 items-center justify-center disabled:opacity-40"
      :aria-label="`Decrease ${label}`"
      :disabled="qty <= min"
      data-testid="decrease"
      @click="decrease"
    >
      <img :src="icons.minus" alt="" class="size-5" />
    </button>
    <span class="min-w-8 flex-1 text-center text-base font-semibold text-heading">{{ display(qty) }}</span>
    <button
      type="button"
      class="flex size-11 items-center justify-center disabled:opacity-40"
      :aria-label="`Increase ${label}`"
      :disabled="qty >= max"
      data-testid="increase"
      @click="increase"
    >
      <img :src="icons.plus" alt="" class="size-5" />
    </button>
  </div>
</template>
