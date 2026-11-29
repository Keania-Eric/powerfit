<script setup lang="ts">
import PageContainer from "@/components/layout/PageContainer.vue";

const steps = [
  { title: "Choose familiar appliances", body: "Search, browse nine categories, or add something that is not in the list. Every catalogue wattage is labelled." },
  { title: "Describe a normal day", body: "Hours, continuous or occasional use, and what must stay on in an outage. Say whether they run together." },
  { title: "Choose a backup window", body: "2, 4, 6, 8 or 12 hours, or any whole hour from 1 to 24. Longer backup needs more stored energy." },
  { title: "Choose how you recharge", body: "Include solar, skip it, or take the recommendation. Pick your state and whether the battery should refill fully in a day of sun." },
];
</script>

<template>
  <PageContainer class="pb-16 pt-8">
    <h1 class="text-[32px] font-semibold md:text-display">How it works</h1>
    <p class="mt-3 max-w-2xl text-muted">Four steps. One editable list. You can go back without losing what you picked.</p>
    <ol class="mt-8 space-y-3">
      <li v-for="(step, index) in steps" :key="step.title" class="rounded-panel border border-border bg-surface p-5">
        <p class="text-meta font-semibold text-primary">0{{ index + 1 }}</p>
        <p class="mt-2 text-lg font-semibold">{{ step.title }}</p>
        <p class="mt-2 text-sm text-muted">{{ step.body }}</p>
      </li>
    </ol>
    <RouterLink to="/plan/appliances" class="mt-8 inline-flex h-[52px] items-center rounded-control bg-primary px-5 font-semibold text-white">
      Calculate My Power Needs
    </RouterLink>
  </PageContainer>
</template>
