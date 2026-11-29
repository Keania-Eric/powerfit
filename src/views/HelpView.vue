<script setup lang="ts">
import PageContainer from "@/components/layout/PageContainer.vue";

const faqs = [
  {
    q: "Do I need the wattage on the label?",
    a: "No. The catalogue starts you with a sourced estimate or, where a model sheet exists, a verified figure. If you know the label, edit it. Your edit is labelled Your value.",
  },
  {
    q: "What does Estimated mean?",
    a: "The number comes from a published source, but it is not a measurement of the exact unit in your house. Verified means that named model’s spec sheet. Your value means you typed it.",
  },
  {
    q: "Why three setups?",
    a: "Minimum is the smallest standard inverter that can carry the running load and the largest motor’s start. Recommended is the next size up. Future-proof adds inverter headroom and more storage.",
  },
  {
    q: "Is this an installation design?",
    a: "No. It is a sizing guide. An installer still checks voltage, surge, wiring, the battery BMS and the charge controller.",
  },
];
</script>

<template>
  <PageContainer class="pb-16 pt-8">
    <h1 class="text-[32px] font-semibold md:text-display">Need help?</h1>
    <p class="mt-3 max-w-2xl text-muted">Short answers. The plan itself shows the assumptions again.</p>
    <div class="mt-8 space-y-3">
      <article v-for="item in faqs" :key="item.q" class="rounded-panel border border-border bg-surface p-5">
        <h2 class="font-semibold">{{ item.q }}</h2>
        <p class="mt-2 text-sm text-muted">{{ item.a }}</p>
      </article>
    </div>
    <RouterLink to="/how-it-works" class="mt-6 inline-block font-semibold text-primary">How it works →</RouterLink>
  </PageContainer>
</template>
