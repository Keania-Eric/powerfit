<script setup lang="ts">
import { computed } from "vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import InfoNote from "@/components/ui/InfoNote.vue";
import PageContainer from "@/components/layout/PageContainer.vue";
import { locationLabel, NIGERIAN_STATES } from "@/data/states";
import { panelHeadline } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";
import type { RechargeGoal, SolarMode } from "@/engine/types";

const store = useCalculatorStore();
const panels = computed(() => store.plan.recommended?.panels ?? 0);

function onState(event: Event) {
  store.stateCode = (event.target as HTMLSelectElement).value;
}
function onDaytime(event: Event) {
  store.setDaytimeHours(Number((event.target as HTMLInputElement).value));
}
const modes: { id: SolarMode; title: string; body: string }[] = [
  { id: "include", title: "Include solar", body: "Size panels to recharge the battery." },
  { id: "skip", title: "Skip for now", body: "Battery-only estimate. You can add solar later." },
  { id: "recommend", title: "Recommend for me", body: "Include solar. A day of sun can refill the battery between outages." },
];
const goals: { id: RechargeGoal; title: string; body: string }[] = [
  { id: "full", title: "Refill the battery in a day of sun", body: "Panels cover the usable storage, plus any daytime running you add." },
  { id: "partial", title: "A partial refill is enough", body: "Panels cover about half of the usable storage." },
];
</script>

<template>
  <PageContainer class="pb-40">
    <h1 class="mt-4 text-[26px] font-semibold md:mt-12 md:text-4xl">Should you add solar?</h1>
    <p class="mt-2 max-w-3xl text-base text-muted md:text-lead">
      Choose how the battery recharges. Skip it if you only want a battery estimate.
    </p>
    <div class="mt-6 grid gap-3 md:grid-cols-3">
      <button
        v-for="mode in modes"
        :key="mode.id"
        type="button"
        class="rounded-card border p-4 text-left"
        :class="store.solarMode === mode.id ? 'border-[1.5px] border-selected bg-tint' : 'border-border bg-surface'"
        @click="store.solarMode = mode.id"
      >
        <span class="block font-semibold">{{ mode.title }}</span>
        <span class="mt-1 block text-sm text-muted">{{ mode.body }}</span>
      </button>
    </div>

    <div v-if="store.solarMode !== 'skip'" class="mt-6 space-y-4">
      <label class="block max-w-xl">
        <span class="text-sm font-semibold">State</span>
        <select class="mt-2 h-[52px] w-full rounded-search border border-border-input bg-surface px-4" :value="store.stateCode" @change="onState">
          <option v-for="state in NIGERIAN_STATES" :key="state.code" :value="state.code">
            {{ locationLabel(state) }}
          </option>
        </select>
      </label>
      <InfoNote>
        Sized with {{ store.state.worstMonthPsh.toFixed(2) }} peak sun hours in {{ store.story.locationLabel }} — {{ store.state.worstMonth }}, the cloudiest month — so the array is not short in the rainy season. The annual average is {{ store.state.annualAveragePsh.toFixed(2) }}. NASA POWER, 2001–2025. Not a survey of your roof.
      </InfoNote>
      <div class="grid gap-3 md:grid-cols-2">
        <button
          v-for="goal in goals"
          :key="goal.id"
          type="button"
          class="rounded-card border p-4 text-left"
          :class="store.rechargeGoal === goal.id ? 'border-[1.5px] border-selected bg-tint' : 'border-border bg-surface'"
          @click="store.rechargeGoal = goal.id"
        >
          <span class="block font-semibold">{{ goal.title }}</span>
          <span class="mt-1 block text-sm text-muted">{{ goal.body }}</span>
        </button>
      </div>
      <label class="flex items-center gap-3 text-sm font-semibold">
        <input v-model="store.daytimeEnabled" type="checkbox" class="size-4 accent-primary" />
        These appliances also run in daylight
      </label>
      <label v-if="store.daytimeEnabled" class="block max-w-xs">
        <span class="text-sm font-semibold">Daytime hours (0–12)</span>
        <input
          :value="store.daytimeHours"
          type="number"
          min="0"
          max="12"
          class="mt-2 h-[52px] w-full rounded-search border border-border-input bg-surface px-4"
          @change="onDaytime"
        />
      </label>
      <p v-if="store.plan.recommended" class="text-sm text-muted">
        At this size the recommended setup uses {{ panelHeadline(panels).toLowerCase() }}.
      </p>
    </div>
    <InfoNote v-else class="mt-5">The results will be a battery-only estimate. No panels and no charge controller.</InfoNote>
  </PageContainer>
  <div class="no-print fixed inset-x-0 bottom-0 z-30 border border-border bg-surface">
    <div class="mx-auto flex max-w-[1440px] justify-end px-5 py-3.5 md:px-8">
      <BaseButton class="w-full md:w-auto md:min-w-[240px]" to="/results" arrow>See my plan</BaseButton>
    </div>
  </div>
</template>
