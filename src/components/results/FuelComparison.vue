<script setup lang="ts">
import { computed } from "vue";
import { fuelComparison, LITRES_PER_KWH_HIGH, LITRES_PER_KWH_LOW, PAYBACK_NOTIONAL_NAIRA } from "@/engine/fuel";
import { formatKwh } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();

function naira(value: number): string {
  return `₦${Math.round(value).toLocaleString("en-US")}`;
}

function years(value: number): string {
  if (!Number.isFinite(value)) return "not estimated";
  const rounded = Math.round(value * 10) / 10;
  return `${rounded} ${rounded === 1 ? "year" : "years"}`;
}

const comparison = computed(() =>
  fuelComparison({
    loadW: store.plan.loadW,
    backupHours: store.backupHours,
    solarDailyWh: store.plan.solarIncluded ? (store.plan.recommended?.dailyYieldWh ?? 0) : 0,
    pricePerLitre: store.petrolNairaPerLitre,
    litresPerKwh: store.generatorLitresPerKwh,
  }),
);

function setPrice(event: Event) {
  store.petrolNairaPerLitre = Number((event.target as HTMLInputElement).value);
}
function setLitres(event: Event) {
  store.generatorLitresPerKwh = Number((event.target as HTMLInputElement).value);
}
</script>

<template>
  <section class="rounded-panel border border-border bg-surface p-5">
    <p class="text-eyebrow font-semibold uppercase tracking-[0.14em] text-primary">Illustrative estimate</p>
    <h2 class="mt-2 text-xl font-semibold">Generator fuel, next to this plan</h2>
    <p class="mt-2 text-sm text-muted">
      If a petrol generator carried this backup load for {{ store.backupHours }} hours every day, fuel would cost about the range below.
      Prices and consumption both move. This is not a promise of savings.
    </p>
    <div class="mt-4 grid gap-3 sm:grid-cols-2">
      <label class="block text-sm">
        <span class="font-semibold">Petrol, ₦ per litre</span>
        <input
          class="mt-1 h-12 w-full rounded-search border border-border-input bg-surface px-3"
          type="number"
          min="1"
          max="5000"
          :value="store.petrolNairaPerLitre"
          @change="setPrice"
        />
      </label>
      <label class="block text-sm">
        <span class="font-semibold">Generator, litres per kWh</span>
        <input
          class="mt-1 h-12 w-full rounded-search border border-border-input bg-surface px-3"
          type="number"
          min="0.05"
          max="2"
          step="0.05"
          :value="store.generatorLitresPerKwh"
          @change="setLitres"
        />
      </label>
    </div>
    <dl class="mt-4 divide-y divide-border text-sm">
      <div class="flex justify-between gap-3 py-2">
        <dt class="text-muted">Fuel in a year, at your figures</dt>
        <dd class="num font-semibold">{{ naira(comparison.annualCost) }}</dd>
      </div>
      <div class="flex justify-between gap-3 py-2">
        <dt class="text-muted">Same year at {{ LITRES_PER_KWH_LOW }}–{{ LITRES_PER_KWH_HIGH }} L/kWh</dt>
        <dd class="num font-semibold">{{ naira(comparison.annualCostLow) }} – {{ naira(comparison.annualCostHigh) }}</dd>
      </div>
      <div class="flex justify-between gap-3 py-2">
        <dt class="text-muted">Solar energy that could stand in</dt>
        <dd class="num font-semibold">{{ formatKwh(comparison.avoidedKwhPerYear * 1000) }}/year</dd>
      </div>
      <div class="flex justify-between gap-3 py-2">
        <dt class="text-muted">Payback range for each {{ naira(PAYBACK_NOTIONAL_NAIRA) }} of equipment</dt>
        <dd class="num font-semibold text-primary">{{ years(comparison.yearsPerMillionLow) }} – {{ years(comparison.yearsPerMillionHigh) }}</dd>
      </div>
    </dl>
    <p class="mt-3 text-meta leading-relaxed text-muted">
      Default petrol price is ₦1,240 per litre, the NNPC Abuja pump price in a 26 November 2026 survey. Other stations that week were about ₦1,326. Generator use defaults to 0.40 L per kWh, inside a 0.30–0.50 L/kWh planning band for small petrol sets. Outage days are not forecast here.
    </p>
  </section>
</template>
