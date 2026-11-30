<script setup lang="ts">
import { computed } from "vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import InfoNote from "@/components/ui/InfoNote.vue";
import PageContainer from "@/components/layout/PageContainer.vue";
import { batteryCountLabel, formatHoursDetail, formatKwh, formatWatts } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
const presets = [2, 4, 6, 8, 12];
const tier = computed(() => store.plan.recommended);
</script>

<template>
  <PageContainer class="pb-40">
    <h1 class="mt-4 text-[26px] font-semibold md:mt-12 md:text-4xl">How long should it last?</h1>
    <p class="mt-2 max-w-3xl text-base text-muted md:text-lead">
      Pick a backup window. Longer backup needs more stored energy. Daily-use hours still apply.
    </p>
    <div class="mt-6 grid grid-cols-3 gap-3 md:grid-cols-5">
      <button
        v-for="hours in presets"
        :key="hours"
        type="button"
        class="h-[76px] rounded-card border text-center"
        :class="store.backupHours === hours ? 'border-[1.5px] border-selected bg-tint' : 'border-border bg-surface'"
        :aria-pressed="store.backupHours === hours"
        @click="store.setBackupHours(hours)"
      >
        <span class="block text-[22px] font-semibold">{{ hours }}</span>
        <span class="text-meta text-muted">hours</span>
      </button>
    </div>
    <label class="mt-4 block max-w-xs">
      <span class="text-sm font-semibold">Custom duration (1–24 hours)</span>
      <input
        :value="store.backupHours"
        type="number"
        min="1"
        max="24"
        class="mt-2 h-[52px] w-full rounded-search border border-border-input bg-surface px-4"
        @change="store.setBackupHours(Number(($event.target as HTMLInputElement).value))"
      />
    </label>
    <InfoNote v-if="tier" class="mt-5">
      At {{ formatWatts(store.plan.loadW) }} together, {{ batteryCountLabel(tier.modules, tier.batteryUnitWh) }}
      holds about {{ formatKwh(tier.usableWh) }} you can use. That is estimated to last {{ formatHoursDetail(tier.runtimeHours) }}.
      A longer goal steps up to the next single battery before any second unit is added.
    </InfoNote>
  </PageContainer>
  <div class="no-print fixed inset-x-0 bottom-0 z-30 border border-border bg-surface">
    <div class="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-3.5 md:flex-row md:items-center md:justify-between md:px-8">
      <p class="text-sm text-muted">Next: Solar</p>
      <BaseButton class="w-full md:w-auto md:min-w-[240px]" to="/plan/solar" arrow>Continue</BaseButton>
    </div>
  </div>
</template>
