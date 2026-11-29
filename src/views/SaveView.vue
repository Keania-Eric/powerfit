<script setup lang="ts">
import { computed } from "vue";
import PageContainer from "@/components/layout/PageContainer.vue";
import { formatAroundHours, formatKva, formatKwh, panelHeadline } from "@/engine/format";
import { useShare } from "@/composables/useShare";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
const { notice, manualText, summary, copySummary, share, download } = useShare();
const tier = computed(() => store.plan.recommended);
</script>

<template>
  <PageContainer class="pb-16 pt-6">
    <h1 class="text-[28px] font-semibold">Keep your power plan</h1>
    <p class="mt-2 text-base text-muted">Save a copy or send it to your installer.<br />No account needed.</p>
    <div v-if="tier" class="mt-6 rounded-search bg-tint p-4">
      <p class="text-sm font-medium text-primary">Illustrative estimate</p>
      <p class="mt-2 text-[22px] font-semibold">{{ formatKva(tier.kva) }} inverter</p>
      <p class="mt-2 text-base text-primary">{{ tier.modules }} {{ tier.modules === 1 ? "battery" : "batteries" }} · {{ formatKwh(tier.storageWh) }} storage</p>
      <p class="mt-1 text-base text-primary">{{ panelHeadline(tier.panels) }} · {{ formatAroundHours(tier.runtimeHours) }} backup</p>
    </div>
    <div class="no-print mt-6 space-y-3">
      <button type="button" class="h-[52px] w-full rounded-control bg-primary font-semibold text-white" @click="download">Download summary</button>
      <button type="button" class="h-[52px] w-full rounded-control border border-border bg-surface font-semibold text-primary" @click="copySummary">Copy summary</button>
      <button type="button" class="h-[52px] w-full rounded-control border border-border bg-surface font-semibold text-primary" @click="share">Share configuration</button>
      <p class="text-sm text-muted">Sharing includes your appliance choices and usage. Review the summary before sending.</p>
      <p v-if="notice" class="text-sm font-semibold text-primary">{{ notice }}</p>
      <textarea v-if="manualText" readonly class="h-40 w-full rounded-search border border-border p-3 text-sm" :value="manualText" />
      <button type="button" class="h-[52px] w-full rounded-control border border-border bg-surface font-semibold text-primary" @click="store.confirmReset = true">
        Start a new calculation
      </button>
    </div>
    <pre class="mt-8 whitespace-pre-wrap font-sans text-sm text-muted">{{ summary() }}</pre>
  </PageContainer>
</template>
