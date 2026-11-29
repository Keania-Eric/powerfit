<script setup lang="ts">
import { computed } from "vue";
import { tierBackupLine, tierBatteryLine, tierInverterLine, tierPanelLine } from "@/engine/copy";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
const tiers = computed(() => [store.plan.minimum, store.plan.recommended, store.plan.futureProof].filter((tier) => tier !== null));
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-3">
    <article
      v-for="tier in tiers"
      :key="tier.id"
      class="rounded-card p-5"
      :class="tier.id === 'recommended' ? 'border-[1.5px] border-recommended bg-tint' : 'border border-border bg-surface'"
    >
      <h3 class="text-xl font-semibold">{{ tier.name }}</h3>
      <p class="mt-1 text-[13px] text-muted">{{ tier.summary }}</p>
      <p class="mt-4 text-[13px] font-medium">{{ tierInverterLine(tier) }}</p>
      <p class="mt-2 text-[13px]">{{ tierBatteryLine(tier) }}</p>
      <p class="mt-2 text-[13px]">{{ tierPanelLine(tier) }}</p>
      <p class="mt-4 text-sm font-semibold text-primary">{{ tierBackupLine(tier) }}</p>
    </article>
  </div>
</template>
