<script setup lang="ts">
import { computed } from "vue";
import PageContainer from "@/components/layout/PageContainer.vue";
import TechnicalCards from "@/components/results/TechnicalCards.vue";
import TierCards from "@/components/results/TierCards.vue";
import { equipmentPhotos } from "@/data/photos";
import {
  energyExplainer,
  mobileCaution,
  mobileWhy,
  runningSentence,
  selectionSentence,
  usageCaption,
  whyPower,
  whySolar,
  whyStorage,
} from "@/engine/copy";
import {
  formatAroundHours,
  formatKva,
  formatKwh,
  formatKwp,
  formatWatts,
  batteryCountLabel,
  panelHeadline,
  pluralize,
  sourceWord,
} from "@/engine/format";
import { energyShares } from "@/engine/energyShare";
import EnergyFlow from "@/components/results/EnergyFlow.vue";
import FuelComparison from "@/components/results/FuelComparison.vue";
import { useShare } from "@/composables/useShare";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
const { notice, copySummary, share, download } = useShare();
const tier = computed(() => store.plan.recommended);
const backedUp = computed(() => store.story.items.filter((item) => item.includeInBackup && item.qty > 0));
const shares = computed(() =>
  energyShares(
    store.resolved
      .filter((item) => item.includeInBackup && item.qty > 0)
      .map((item) => ({ name: item.listName, watts: item.watts, qty: item.qty, hoursPerDay: item.hoursPerDay })),
  ),
);

function rowName(name: string, qty: number) {
  if (qty === 1) return name;
  const parts = name.split(" ");
  const last = parts.pop() ?? name;
  return `${parts.join(" ")} ${pluralize(qty, last)}`.trim();
}
</script>

<template>
  <PageContainer class="pb-40 md:pb-16">
    <p class="pt-4 text-sm font-semibold text-primary md:text-eyebrow md:uppercase">Illustrative estimate</p>
    <div class="mt-2 flex items-start justify-between gap-6">
      <div>
        <h1 class="text-[28px] font-semibold md:text-display">
          <span class="md:hidden">Your power plan.</span>
          <span class="hidden md:inline">Your home’s power plan.</span>
        </h1>
        <p class="mt-3 max-w-xl text-base text-muted md:text-lead">{{ selectionSentence(store.story) }}</p>
      </div>
      <RouterLink to="/results/save" class="no-print hidden h-12 shrink-0 items-center rounded-control bg-primary px-5 text-sm font-semibold text-white xl:inline-flex">
        Save or share plan
      </RouterLink>
    </div>

    <div v-if="store.plan.exceedsCatalogue" class="mt-6 rounded-card border border-border bg-surface p-5">
      <p class="font-semibold">This load is larger than a 10 kVA plan in this guide.</p>
      <p class="mt-2 text-sm text-muted">Split the appliances into groups, or ask an installer about a larger system.</p>
    </div>
    <div v-else-if="store.plan.empty" class="mt-6 rounded-card border border-border bg-surface p-5">
      <p class="font-semibold">Nothing is included in backup.</p>
      <RouterLink to="/plan/usage" class="mt-2 inline-block text-sm font-semibold text-primary">Choose what needs backup →</RouterLink>
    </div>

    <template v-else-if="tier">
      <div class="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_384px]">
        <section class="rounded-panel border border-border bg-surface p-5">
          <h2 class="text-xl font-semibold md:text-card-title">Recommended setup</h2>
          <div class="mt-4 hidden gap-4 md:grid md:grid-cols-3">
            <div>
              <img :src="equipmentPhotos.inverter" alt="" class="h-[120px] w-full object-contain" />
              <p class="mt-2 text-[10px] font-semibold uppercase text-muted">Inverter</p>
              <p class="text-[28px] font-semibold">{{ formatKva(tier.kva) }}</p>
              <p class="text-sm text-muted">At least {{ formatWatts(tier.continuousW) }}<br />continuous output</p>
            </div>
            <div>
              <img :src="equipmentPhotos.battery" alt="" class="h-[120px] w-full object-contain" />
              <p class="mt-2 text-[10px] font-semibold uppercase text-muted">Battery</p>
              <p class="num text-[28px] font-semibold leading-snug">{{ batteryCountLabel(tier.modules, tier.batteryUnitWh) }}</p>
              <p class="text-sm text-muted">{{ formatKwh(tier.storageWh) }} of storage<br />LiFePO₄ chemistry</p>
            </div>
            <div>
              <img :src="equipmentPhotos.panels" alt="" class="h-[120px] w-full object-contain" />
              <p class="mt-2 text-[10px] font-semibold uppercase text-muted">Solar</p>
              <p class="text-[28px] font-semibold leading-snug">{{ panelHeadline(tier.panels) }}</p>
              <p v-if="tier.panels" class="text-sm text-muted">450 W each<br />{{ formatWatts(tier.arrayW) }} total ({{ formatKwp(tier.kwp) }})</p>
              <p v-else class="text-sm text-muted">Not included</p>
            </div>
          </div>
          <ul class="mt-2 divide-y divide-border md:hidden">
            <li class="flex items-center gap-3 py-3">
              <img :src="equipmentPhotos.inverter" alt="" class="size-[76px] object-contain" />
              <div>
                <p class="text-[22px] font-semibold">{{ formatKva(tier.kva) }} inverter</p>
                <p class="text-sm text-muted">At least {{ formatWatts(tier.continuousW) }} output</p>
              </div>
            </li>
            <li class="flex items-center gap-3 py-3">
              <img :src="equipmentPhotos.battery" alt="" class="size-[76px] object-contain" />
              <div>
                <p class="num text-[22px] font-semibold">{{ batteryCountLabel(tier.modules, tier.batteryUnitWh) }}</p>
                <p class="text-sm text-muted">{{ formatKwh(tier.storageWh) }} total storage</p>
              </div>
            </li>
            <li class="flex items-center gap-3 py-3">
              <img :src="equipmentPhotos.panels" alt="" class="size-[76px] object-contain" />
              <div>
                <p class="text-[22px] font-semibold">{{ panelHeadline(tier.panels) }}</p>
                <p class="text-sm text-muted">{{ tier.panels ? `450 W each · ${formatWatts(tier.arrayW)} total` : "Battery only" }}</p>
              </div>
            </li>
          </ul>
        </section>
        <section class="rounded-panel bg-primary p-6 text-white md:p-7">
          <p class="text-sm font-medium text-on-dark md:text-eyebrow md:uppercase">Estimated backup</p>
          <p class="mt-4 hidden text-xl md:block">Around</p>
          <p class="mt-1 text-[34px] font-semibold leading-tight md:text-backup">
            <span class="md:hidden">{{ formatAroundHours(tier.runtimeHours) }}</span>
            <span class="hidden md:inline">{{ formatAroundHours(tier.runtimeHours).replace("Around ", "") }}</span>
          </p>
          <p class="mt-4 text-sm text-on-dark-body md:hidden">Battery only · Actual time may vary</p>
          <p class="mt-4 hidden text-[15px] text-on-dark-body md:block">{{ runningSentence(store.story) }}</p>
          <div class="my-5 hidden h-px bg-divider-dark md:block" />
          <p class="hidden text-sm text-on-dark md:block">
            Battery-only estimate. Solar can help power your home in daylight.
          </p>
        </section>
      </div>
      <p class="mt-3 text-[11px] leading-snug text-muted">
        Planning example, not verified equipment ratings.<br />
        Photos are representative; installer checks are essential.
      </p>

      <section class="mt-8">
        <h2 class="text-[23px] font-semibold md:text-title">Why this fits your home</h2>
        <ul class="mt-4 space-y-3 md:hidden">
          <li v-for="line in mobileWhy(store.plan, store.story)" :key="line" class="flex gap-3 text-base">
            <span class="font-semibold text-primary">•</span>
            <span>{{ line }}</span>
          </li>
        </ul>
        <p class="mt-3 text-sm text-muted md:hidden">{{ mobileCaution(store.plan) }}</p>
        <div class="mt-4 hidden gap-8 md:grid md:grid-cols-3">
          <div>
            <p class="font-semibold"><span class="mr-2 text-meta text-primary">01</span>Enough power for your essentials</p>
            <p class="mt-2 text-[15px] text-muted">{{ whyPower(store.plan) }}</p>
          </div>
          <div>
            <p class="font-semibold"><span class="mr-2 text-meta text-primary">02</span>Stored energy for the evening</p>
            <p class="mt-2 text-[15px] text-muted">{{ whyStorage(store.plan, store.story) }}</p>
          </div>
          <div>
            <p class="font-semibold"><span class="mr-2 text-meta text-primary">03</span>A way to recharge in daylight</p>
            <p class="mt-2 text-[15px] text-muted">{{ whySolar(store.plan, store.story) }}</p>
          </div>
        </div>
      </section>

      <section class="mt-8">
        <h2 class="text-[23px] font-semibold md:text-title">What you’re powering</h2>
        <p class="mt-1 text-sm text-muted md:text-sm">{{ usageCaption(store.story) }}</p>
        <div class="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div class="rounded-card border border-border bg-surface p-4">
            <ul>
              <li v-for="(item, index) in backedUp" :key="item.name + index" class="flex items-center gap-3 border-b border-border py-3 last:border-0">
                <div class="min-w-0 flex-1">
                  <p class="font-semibold">{{ rowName(item.name, item.qty) }}</p>
                  <p class="text-meta text-muted">{{ item.qty }} × {{ sourceWord(item.source) }} {{ formatWatts(item.watts) }}</p>
                </div>
                <p class="num font-semibold">{{ formatWatts(item.watts * item.qty) }}</p>
              </li>
            </ul>
            <div class="mt-2 flex items-center justify-between border-t border-border pt-3">
              <p class="text-[13px] text-muted">Together, they need about</p>
              <p class="text-[22px] font-semibold">{{ formatWatts(store.plan.loadW) }}</p>
            </div>
          </div>
          <div class="rounded-card bg-tint p-5">
            <p class="text-xl font-semibold">Power now. Energy over time.</p>
            <p class="mt-3 text-base text-primary">{{ energyExplainer(store.plan, store.story) }}</p>
            <RouterLink to="/plan/appliances" class="mt-6 inline-block text-sm font-semibold text-primary">Edit appliances or usage →</RouterLink>
          </div>
        </div>
        <div class="mt-4 space-y-3">
          <div v-for="row in shares.rows" :key="row.name">
            <div class="flex justify-between gap-3 text-sm">
              <p class="font-semibold">{{ row.name }}</p>
              <p class="num text-muted">{{ formatKwh(row.kwhPerDay * 1000) }}/day · {{ Math.round(row.share * 100) }}%</p>
            </div>
            <div class="mt-1 h-2 rounded-progress bg-tint">
              <div class="h-2 rounded-progress bg-primary" :style="{ width: `${Math.round(row.share * 100)}%` }" />
            </div>
          </div>
          <p class="text-sm text-muted">Together, about {{ formatKwh(shares.totalKwh * 1000) }} a day.</p>
        </div>
      </section>

      <EnergyFlow class="mt-8" />

      <section class="mt-8">
        <h2 class="text-title font-semibold">Room to choose</h2>
        <p class="mt-1 text-sm text-muted">Same essentials. Different room to grow.</p>
        <TierCards class="mt-4" />
        <p class="mt-3 text-[11px] text-muted">All tiers are illustrative targets, not specific products. Runtime assumes the same {{ formatWatts(store.plan.loadW) }} load. Each column is one battery unless the need is larger than the biggest unit sold as a single pack.</p>
      </section>

      <FuelComparison class="mt-8" />

      <div class="mt-6 grid gap-3 md:hidden">
        <RouterLink to="/results/compare" class="block rounded-search border border-border bg-surface p-4">
          <p class="font-semibold">Compare the 3 setups</p>
          <p class="text-sm text-muted">Minimum, recommended and future-proof</p>
        </RouterLink>
        <RouterLink to="/results/installer" class="block rounded-search border border-border bg-surface p-4">
          <p class="font-semibold">Assumptions & installer checks</p>
          <p class="text-sm text-muted">Runtime, solar, battery and compatibility</p>
        </RouterLink>
        <p class="text-sm text-muted">A sizing guide, not installation approval.</p>
      </div>

      <section class="mt-8 hidden md:block">
        <h2 class="text-title font-semibold">The details, if you need them</h2>
        <p class="mt-1 text-sm text-muted">Assumptions to review with your installer.</p>
        <TechnicalCards class="mt-4" />
        <p class="mt-3 text-meta text-muted">This plan is a sizing guide, not an installation approval.</p>
      </section>

      <section class="no-print mt-8 hidden rounded-panel bg-tint p-6 md:block">
        <h2 class="text-[26px] font-semibold">Keep your power plan handy.</h2>
        <p class="mt-2 text-base text-primary">Save it for later or share it with your installer.<br />No account needed.</p>
        <div class="mt-5 flex flex-wrap gap-3">
          <button type="button" class="h-12 rounded-control bg-primary px-5 text-sm font-semibold text-white" @click="download">Download summary</button>
          <button type="button" class="h-12 rounded-control border border-border bg-surface px-5 text-sm font-semibold text-primary" @click="copySummary">
            Copy or share summary
          </button>
          <button type="button" class="h-12 rounded-control border border-border bg-surface px-5 text-sm font-semibold text-primary" @click="share">Share link</button>
        </div>
        <p v-if="notice" class="mt-3 text-sm text-primary">{{ notice }}</p>
      </section>

      <footer class="no-print mt-8 hidden items-start justify-between gap-6 py-6 md:flex">
        <div>
          <p class="font-semibold text-primary">Power planner</p>
          <p class="mt-2 text-meta text-muted">Estimates depend on your appliance ratings,<br />usage and installation conditions.</p>
        </div>
        <button type="button" class="text-sm font-semibold text-primary" @click="store.confirmReset = true">Start a new calculation</button>
      </footer>
    </template>
  </PageContainer>

  <div v-if="tier" class="no-print fixed inset-x-0 bottom-0 z-30 border border-border bg-surface md:hidden">
    <div class="flex items-center justify-between px-5 pt-3">
      <p class="num text-base font-semibold">{{ store.unitCount }} appliances · {{ formatWatts(store.plan.loadW) }} · {{ formatKwh(shares.totalKwh * 1000) }}/day</p>
      <RouterLink to="/plan/appliances/list" class="text-base font-semibold text-primary">Edit list</RouterLink>
    </div>
    <div class="px-5 py-3">
      <RouterLink to="/results/save" class="flex h-[52px] items-center justify-center rounded-control bg-primary font-semibold text-white">
        Save or share plan
      </RouterLink>
    </div>
  </div>
</template>
