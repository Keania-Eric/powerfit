<script setup lang="ts">
import PageContainer from "@/components/layout/PageContainer.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import QuantityStepper from "@/components/ui/QuantityStepper.vue";
import InfoNote from "@/components/ui/InfoNote.vue";
import { useCalculatorStore } from "@/stores/calculator";

const store = useCalculatorStore();
</script>

<template>
  <PageContainer class="pb-40 pt-6">
    <h1 class="text-[28px] font-semibold">Check your list</h1>
    <p class="mt-2 text-base text-muted">
      {{ store.unitCount }} {{ store.unitCount === 1 ? "appliance" : "appliances" }} · {{ store.typeCount }}
      {{ store.typeCount === 1 ? "type" : "types" }}
    </p>
    <InfoNote class="mt-4">You’ll choose daily usage in the next step.</InfoNote>
    <p v-if="store.unitCount === 0" class="mt-6 text-sm text-muted">No appliances yet.</p>
    <ul v-else class="mt-4 space-y-3">
      <li v-for="item in store.resolved" :key="item.id" class="flex gap-3 rounded-search border border-border bg-surface p-3">
        <img :src="item.imageUrl" alt="" class="h-[88px] w-[70px] object-contain" />
        <div class="min-w-0 flex-1">
          <p class="font-semibold">{{ item.listName }}</p>
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <QuantityStepper :qty="item.qty" :min="0" :max="30" label="quantity" @change="store.setQty(item.id, $event)" />
            <button type="button" class="h-11 px-3 text-sm font-medium text-muted" @click="store.remove(item.id)">Remove</button>
          </div>
        </div>
      </li>
    </ul>
  </PageContainer>
  <div class="no-print fixed inset-x-0 bottom-0 z-30 border border-border bg-surface">
    <div class="mx-auto max-w-[1440px] space-y-2 px-5 py-3">
      <RouterLink to="/plan/appliances" class="flex h-12 items-center justify-center font-semibold text-primary">+ Add more appliances</RouterLink>
      <BaseButton class="w-full" :disabled="store.unitCount === 0" :to="store.unitCount ? '/plan/usage' : undefined" arrow>Continue</BaseButton>
    </div>
  </div>
</template>
