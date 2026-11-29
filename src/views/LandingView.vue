<script setup lang="ts">
import { useRouter } from "vue-router";
import PageContainer from "@/components/layout/PageContainer.vue";
import { equipmentPhotos } from "@/data/photos";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
const router = useRouter();

const steps = [
  { n: "01", title: "Appliances", body: "Search or browse familiar appliances. Add them and set a quantity." },
  { n: "02", title: "Daily use", body: "Set hours, what needs backup, and whether they run together." },
  { n: "03", title: "Backup time", body: "Pick 2, 4, 6, 8 or 12 hours, or a custom duration." },
  { n: "04", title: "Solar", body: "Include solar, skip it, or take a recommendation. Then see the plan." },
];

function startExample() {
  store.loadSample();
  void router.push("/plan/appliances");
}
</script>

<template>
  <PageContainer class="pb-16">
    <p class="pt-8 text-eyebrow font-semibold uppercase text-primary">Nigeria-first · No account needed</p>
    <h1 class="mt-3 max-w-3xl text-[36px] font-semibold leading-tight md:text-display">What can you keep running?</h1>
    <p class="mt-4 max-w-2xl text-base text-muted md:text-lead">
      A clear inverter, battery and solar plan for a Nigerian home or small business. No electrical knowledge required.
    </p>
    <RouterLink to="/plan/appliances" class="mt-6 inline-flex h-[52px] items-center rounded-control bg-primary px-5 text-base font-semibold text-white">
      Calculate My Power Needs
    </RouterLink>

    <section class="mt-14">
      <h2 class="text-[26px] font-semibold md:text-title">How it works</h2>
      <div class="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <article v-for="step in steps" :key="step.n" class="rounded-panel border border-border bg-surface p-5">
          <p class="text-meta font-semibold text-primary">{{ step.n }}</p>
          <p class="mt-2 text-lg font-semibold">{{ step.title }}</p>
          <p class="mt-2 text-sm text-muted">{{ step.body }}</p>
        </article>
      </div>
    </section>

    <section class="mt-14">
      <p class="text-eyebrow font-semibold uppercase text-primary">Illustrative estimate</p>
      <h2 class="mt-2 text-[26px] font-semibold md:text-title">A sample setup</h2>
      <p class="mt-2 max-w-2xl text-muted">
        For 1 TV, 2 fans and 4 lights, all running together, the worked example in the design is a 1.5 kVA inverter, one lithium battery and two panels — around 6 hours. Your plan uses your own list.
      </p>
      <div class="mt-4 grid gap-4 rounded-panel border border-border bg-surface p-5 md:grid-cols-3">
        <div>
          <img :src="equipmentPhotos.inverter" alt="" class="h-24 w-full object-contain" />
          <p class="mt-2 text-[10px] font-semibold uppercase text-muted">Inverter</p>
          <p class="text-2xl font-semibold">1.5 kVA</p>
          <p class="text-sm text-muted">At least 1,200 W continuous</p>
        </div>
        <div>
          <img :src="equipmentPhotos.battery" alt="" class="h-24 w-full object-contain" />
          <p class="mt-2 text-[10px] font-semibold uppercase text-muted">Battery</p>
          <p class="text-2xl font-semibold">1 lithium battery</p>
          <p class="text-sm text-muted">2.56 kWh · LiFePO₄</p>
        </div>
        <div>
          <img :src="equipmentPhotos.panels" alt="" class="h-24 w-full object-contain" />
          <p class="mt-2 text-[10px] font-semibold uppercase text-muted">Solar</p>
          <p class="text-2xl font-semibold">2 solar panels</p>
          <p class="text-sm text-muted">450 W each · 0.9 kWp</p>
        </div>
      </div>
      <button type="button" class="mt-4 text-sm font-semibold text-primary" @click="startExample">
        {{ store.unitCount ? "Replace my list with this example" : "Start with this example" }} →
      </button>
    </section>

    <section class="mt-14 grid gap-3 md:grid-cols-3">
      <article class="rounded-panel border border-border bg-surface p-5">
        <h2 class="font-semibold">Always within reach</h2>
        <p class="mt-2 text-sm text-muted">Back navigation, saved progress on this device, and Edit links on the results.</p>
      </article>
      <article class="rounded-panel border border-border bg-surface p-5">
        <h2 class="font-semibold">No account wall</h2>
        <p class="mt-2 text-sm text-muted">Copy a summary, print it, or share a link. The plan is encoded in the link.</p>
      </article>
      <article class="rounded-panel border border-border bg-surface p-5">
        <h2 class="font-semibold">Not an installation</h2>
        <p class="mt-2 text-sm text-muted">Estimates stay labelled. A qualified installer still checks the equipment.</p>
      </article>
    </section>
  </PageContainer>
</template>
