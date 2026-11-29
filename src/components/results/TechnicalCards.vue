<script setup lang="ts">
import { batteryDetail, controllerDetail, solarDetail } from "@/engine/copy";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-3">
    <article class="rounded-card border border-border bg-surface p-5">
      <h3 class="text-lead font-semibold">Battery & runtime</h3>
      <p class="mt-3 whitespace-pre-line text-sm leading-[1.45] text-muted">{{ batteryDetail(store.plan) }}</p>
    </article>
    <article class="rounded-card border border-border bg-surface p-5">
      <h3 class="text-lead font-semibold">Solar energy</h3>
      <p class="mt-3 whitespace-pre-line text-sm leading-[1.45] text-muted">{{ solarDetail(store.plan, store.story) }}</p>
    </article>
    <article class="rounded-card border border-border bg-surface p-5">
      <h3 class="text-lead font-semibold">Controller & compatibility</h3>
      <p class="mt-3 whitespace-pre-line text-sm leading-[1.45] text-muted">{{ controllerDetail(store.plan) }}</p>
    </article>
  </div>
</template>
