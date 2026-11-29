<script setup lang="ts">
import PageContainer from "@/components/layout/PageContainer.vue";
import TierCards from "@/components/results/TierCards.vue";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
</script>

<template>
  <PageContainer class="pb-16 pt-6">
    <h1 class="text-[28px] font-semibold">Choose your balance</h1>
    <p class="mt-2 text-base text-muted">Same essentials. Different room to grow.</p>
    <TierCards class="mt-6" />
    <p class="mt-4 text-meta text-muted">All tiers are illustrative targets, not specific products.</p>
    <p v-if="store.plan.exceedsCatalogue" class="mt-4 text-sm">This load is larger than a 10 kVA plan in this guide.</p>
  </PageContainer>
</template>
