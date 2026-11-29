<script setup lang="ts">
import { computed } from "vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import InfoNote from "@/components/ui/InfoNote.vue";
import PageContainer from "@/components/layout/PageContainer.vue";
import QuantityStepper from "@/components/ui/QuantityStepper.vue";
import { formatWatts } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";
import type { LoadGroup } from "@/engine/types";

const store = useCalculatorStore();
const together = computed(() => store.runChoice !== "groups");

function setHours(id: string, custom: boolean, hours: number) {
  if (custom) store.updateCustom(id, { hoursPerDay: hours });
  else store.updateSelection(id, { hoursPerDay: hours });
}
function setBackup(id: string, custom: boolean, include: boolean) {
  if (custom) store.updateCustom(id, { includeInBackup: include });
  else store.updateSelection(id, { includeInBackup: include });
}
function setContinuous(id: string, custom: boolean, continuous: boolean) {
  if (custom) store.updateCustom(id, { continuous });
  else store.updateSelection(id, { continuous });
}
function setGroup(id: string, custom: boolean, group: LoadGroup) {
  if (custom) store.updateCustom(id, { group });
  else store.updateSelection(id, { group });
}
</script>

<template>
  <PageContainer class="pb-40">
    <h1 class="mt-4 text-[26px] font-semibold md:mt-12 md:text-4xl">How will you use them?</h1>
    <p class="mt-2 max-w-3xl text-base text-muted md:text-lead">
      Set hours, what needs backup, and whether they run together.
    </p>
    <ul class="mt-6 space-y-3">
      <li v-for="item in store.resolved" :key="item.id" class="rounded-card border border-border bg-surface p-4">
        <div class="flex gap-3">
          <img :src="item.imageUrl" alt="" class="h-16 w-14 object-contain" />
          <div>
            <p class="font-semibold">{{ item.listName }}</p>
            <p class="text-sm text-muted">{{ formatWatts(item.watts) }} each · qty {{ item.qty }}</p>
          </div>
        </div>
        <p class="mt-4 text-sm font-semibold">Hours per day</p>
        <QuantityStepper
          class="mt-2 max-w-xs"
          :qty="item.hoursPerDay"
          :min="0"
          :max="24"
          :step="0.5"
          label="hours per day"
          @change="setHours(item.id, item.custom, $event)"
        />
        <div class="mt-4 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            class="h-11 rounded-control text-sm font-semibold"
            :class="item.continuous ? 'bg-primary text-white' : 'border border-border text-muted'"
            @click="setContinuous(item.id, item.custom, true)"
          >
            Continuous
          </button>
          <button
            type="button"
            class="h-11 rounded-control text-sm font-semibold"
            :class="!item.continuous ? 'bg-primary text-white' : 'border border-border text-muted'"
            @click="setContinuous(item.id, item.custom, false)"
          >
            Occasional
          </button>
          <button
            type="button"
            class="h-11 rounded-control text-sm font-semibold"
            :class="item.includeInBackup ? 'bg-primary text-white' : 'border border-border text-muted'"
            @click="setBackup(item.id, item.custom, true)"
          >
            In backup
          </button>
          <button
            type="button"
            class="h-11 rounded-control text-sm font-semibold"
            :class="!item.includeInBackup ? 'bg-primary text-white' : 'border border-border text-muted'"
            @click="setBackup(item.id, item.custom, false)"
          >
            Not in backup
          </button>
        </div>
        <div v-if="store.runChoice === 'groups'" class="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            class="h-11 rounded-control text-sm font-semibold"
            :class="item.group !== 'b' ? 'bg-primary text-white' : 'border border-border text-muted'"
            @click="setGroup(item.id, item.custom, 'a')"
          >
            Group A
          </button>
          <button
            type="button"
            class="h-11 rounded-control text-sm font-semibold"
            :class="item.group === 'b' ? 'bg-primary text-white' : 'border border-border text-muted'"
            @click="setGroup(item.id, item.custom, 'b')"
          >
            Group B
          </button>
        </div>
      </li>
    </ul>

    <h2 class="mt-8 text-[22px] font-semibold">Do they run together?</h2>
    <div class="mt-3 grid gap-3 md:grid-cols-3">
      <button
        type="button"
        class="rounded-card border p-4 text-left"
        :class="store.runChoice === 'together' ? 'border-[1.5px] border-selected bg-tint' : 'border-border bg-surface'"
        @click="store.runChoice = 'together'"
      >
        <span class="block font-semibold">Yes, size them together</span>
        <span class="mt-1 block text-sm text-muted">The safer estimate. This is the default.</span>
      </button>
      <button
        type="button"
        class="rounded-card border p-4 text-left"
        :class="store.runChoice === 'groups' ? 'border-[1.5px] border-selected bg-tint' : 'border-border bg-surface'"
        @click="store.runChoice = 'groups'"
      >
        <span class="block font-semibold">No, they run at different times</span>
        <span class="mt-1 block text-sm text-muted">Two groups. We size for the heavier one.</span>
      </button>
      <button
        type="button"
        class="rounded-card border p-4 text-left"
        :class="store.runChoice === 'unsure' ? 'border-[1.5px] border-selected bg-tint' : 'border-border bg-surface'"
        @click="store.runChoice = 'unsure'"
      >
        <span class="block font-semibold">Help me decide</span>
        <span class="mt-1 block text-sm text-muted">Keep them together unless you know they never overlap.</span>
      </button>
    </div>
    <InfoNote v-if="store.runChoice === 'unsure'" class="mt-3">
      If you are unsure, keep them together. That sizes for the busiest moment. You can split into Group A and Group B later if an iron or pump never runs with the lights.
    </InfoNote>
    <InfoNote v-if="store.runChoice === 'groups'" class="mt-3">
      Two groups are enough for this version. The inverter is sized for the heavier group. More groups can be added later without changing this choice.
    </InfoNote>
    <p class="mt-3 text-sm text-muted">Together right now: {{ together ? "everything in backup at once" : "the heavier group" }}.</p>
  </PageContainer>
  <div class="no-print fixed inset-x-0 bottom-0 z-30 border border-border bg-surface">
    <div class="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-3.5 md:flex-row md:items-center md:justify-between md:px-8">
      <p class="text-sm text-muted">Next: Choose a backup window</p>
      <BaseButton class="w-full md:w-auto md:min-w-[240px]" to="/plan/backup" arrow>Continue</BaseButton>
    </div>
  </div>
</template>
