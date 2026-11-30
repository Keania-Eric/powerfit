<script setup lang="ts">
import { formatKwh, formatWatts } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
</script>

<template>
  <section v-if="store.plan.recommended" class="rounded-panel border border-border bg-surface p-5">
    <h2 class="text-xl font-semibold">How the energy is meant to move</h2>
    <p class="mt-1 text-sm text-muted">A picture of this plan. Not a live reading from a house.</p>
    <div class="mt-5 grid gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center">
      <div class="rounded-card border border-border px-4 py-3">
        <p class="text-eyebrow font-semibold uppercase tracking-[0.14em] text-primary">Solar</p>
        <p class="num mt-1 text-xl font-semibold">{{ formatKwh(store.plan.recommended.dailyYieldWh) }}<span class="text-sm font-medium text-muted">/day</span></p>
      </div>
      <p class="hidden text-center text-xl text-primary md:block" aria-hidden="true">→</p>
      <div class="rounded-card border border-selected bg-tint px-4 py-3">
        <p class="text-eyebrow font-semibold uppercase tracking-[0.14em] text-primary">Battery</p>
        <p class="num mt-1 text-xl font-semibold">{{ formatKwh(store.plan.recommended.usableWh) }}<span class="text-sm font-medium text-muted"> usable</span></p>
      </div>
      <p class="hidden text-center text-xl text-primary md:block" aria-hidden="true">→</p>
      <div class="rounded-card border border-border px-4 py-3">
        <p class="text-eyebrow font-semibold uppercase tracking-[0.14em] text-primary">Home</p>
        <p class="num mt-1 text-xl font-semibold">{{ formatWatts(store.plan.loadW) }}<span class="text-sm font-medium text-muted"> at once</span></p>
      </div>
    </div>
    <div class="mt-3 rounded-card border border-border px-4 py-3">
      <p class="text-sm text-muted">
        Grid or a petrol generator can cover the same {{ store.backupHours }}-hour window when the battery is empty. The fuel section below prices that case. It is not measured runtime.
      </p>
    </div>
  </section>
</template>
