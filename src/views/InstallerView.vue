<script setup lang="ts">
import PageContainer from "@/components/layout/PageContainer.vue";
import TechnicalCards from "@/components/results/TechnicalCards.vue";
</script>

<template>
  <PageContainer class="pb-16 pt-6">
    <h1 class="text-[28px] font-semibold">Details for your installer</h1>
    <p class="mt-2 text-base text-muted">The assumptions behind this plan.</p>
    <TechnicalCards class="mt-6" />
    <p class="mt-4 text-meta text-muted">This plan is a sizing guide, not an installation approval.</p>
  </PageContainer>
</template>
