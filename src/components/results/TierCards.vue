<script setup lang="ts">
import { computed } from "vue";
import { batteryCountLabel } from "@/engine/format";
import { formatAroundHours, formatKva, formatKwh, formatWatts } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
const tiers = computed(() =>
  [store.plan.minimum, store.plan.recommended, store.plan.futureProof].filter((tier) => tier !== null),
);
</script>

<template>
  <div class="grid gap-4 md:grid-cols-3">
    <article
      v-for="tier in tiers"
      :key="tier.id"
      class="rounded-card p-5"
      :class="tier.id === 'recommended' ? 'border-[1.5px] border-recommended bg-tint' : 'border border-border bg-surface'"
    >
      <h3 class="text-xl font-semibold">{{ tier.name }}</h3>
      <p class="mt-1 text-[13px] text-muted">{{ tier.summary }}</p>
      <dl class="mt-4 space-y-2 text-[13px]">
        <div class="flex justify-between gap-3">
          <dt class="text-muted">Inverter</dt>
          <dd class="num text-right font-medium">{{ formatKva(tier.kva) }} · ≥{{ formatWatts(tier.continuousW) }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt class="text-muted">Battery</dt>
          <dd class="num text-right font-medium">{{ batteryCountLabel(tier.modules, tier.batteryUnitWh) }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt class="text-muted">Panels</dt>
          <dd class="num text-right">{{ tier.panels }} × 450 W</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt class="text-muted">Backup</dt>
          <dd class="num text-right font-semibold text-primary">{{ formatAroundHours(tier.runtimeHours) }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt class="text-muted">Solar</dt>
          <dd class="num text-right">{{ formatKwh(tier.dailyYieldWh) }}/day</dd>
        </div>
      </dl>
    </article>
  </div>
</template>
