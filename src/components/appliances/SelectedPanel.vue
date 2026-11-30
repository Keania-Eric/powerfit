<script setup lang="ts">
import { computed } from "vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import InfoNote from "@/components/ui/InfoNote.vue";
import { formatKwh, formatWatts } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
const empty = computed(() => store.unitCount === 0);
const types = computed(() => (store.typeCount === 1 ? "1 appliance type" : `${store.typeCount} appliance types`));
const units = computed(() => (store.unitCount === 1 ? "1 unit" : `${store.unitCount} units`));
const runningW = computed(() => store.resolved.reduce((sum, item) => sum + item.watts * item.qty, 0));
const dailyWh = computed(() => store.resolved.reduce((sum, item) => sum + item.watts * item.qty * item.hoursPerDay, 0));
</script>

<template>
  <aside class="rounded-panel border border-border bg-surface p-5">
    <h2 class="text-card-title font-semibold text-heading">Your appliances</h2>
    <p class="mt-2 text-sm text-muted">{{ empty ? "Nothing selected yet" : `${units} · ${types}` }}</p>
    <p v-if="!empty" class="num mt-1 text-lg font-semibold text-primary">{{ formatWatts(runningW) }} · {{ formatKwh(dailyWh) }}/day</p>
    <ul v-if="!empty" class="mt-4 space-y-4">
      <li v-for="item in store.resolved" :key="item.id" class="flex items-center gap-3">
        <img :src="item.imageUrl" alt="" class="h-[66px] w-[60px] object-contain" />
        <div class="min-w-0 flex-1">
          <p class="text-[15px] font-semibold text-heading">{{ item.listName }}</p>
          <p class="text-sm text-muted">Qty {{ item.qty }}</p>
        </div>
        <button type="button" class="text-sm font-medium text-primary" @click="store.editor = { mode: 'edit', id: item.id }">
          Edit
        </button>
      </li>
    </ul>
    <InfoNote class="mt-5">
      No wattage knowledge needed.<br />
      We use editable estimates for now.
    </InfoNote>
    <BaseButton class="mt-4 w-full" :disabled="empty" :to="empty ? undefined : '/plan/usage'" arrow>
      {{ empty ? "Add an appliance to continue" : "Continue" }}
    </BaseButton>
    <p class="mt-3 text-meta text-muted">Next: Tell us how you use them</p>
  </aside>
</template>
