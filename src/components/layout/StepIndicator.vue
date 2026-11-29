<script setup lang="ts">
import { computed } from "vue";
import { useCalculatorStore } from "@/stores/calculator";

const props = defineProps<{ step: 1 | 2 | 3 | 4 }>();
const store = useCalculatorStore();

const steps = [
  { n: 1 as const, name: "Appliances", to: "/plan/appliances" },
  { n: 2 as const, name: "Daily use", to: "/plan/usage" },
  { n: 3 as const, name: "Backup time", to: "/plan/backup" },
  { n: 4 as const, name: "Solar", to: "/plan/solar" },
];

const current = computed(() => steps.find((item) => item.n === props.step) ?? steps[0]);

function enabled(n: number) {
  return n === 1 || store.unitCount > 0;
}
</script>

<template>
  <div>
    <div class="md:hidden">
      <div class="flex items-baseline justify-between">
        <p class="text-sm font-semibold text-primary">{{ current.name }}</p>
        <p class="text-sm text-muted">Step {{ step }} of 4</p>
      </div>
      <div class="mt-3 flex gap-1.5" aria-hidden="true">
        <span
          v-for="item in steps"
          :key="item.n"
          class="h-[3px] flex-1 rounded-progress"
          :class="item.n === step ? 'bg-primary' : 'bg-border'"
        />
      </div>
    </div>
    <ol class="hidden items-center gap-x-8 md:flex">
      <li v-for="item in steps" :key="item.n">
        <component
          :is="enabled(item.n) ? 'RouterLink' : 'span'"
          :to="enabled(item.n) ? item.to : undefined"
          class="flex items-center gap-2.5"
        >
          <span
            class="flex size-7 items-center justify-center rounded-full text-[13px] font-semibold"
            :class="item.n === step ? 'bg-primary text-white' : 'border border-border bg-subtle text-muted'"
          >
            {{ item.n }}
          </span>
          <span class="text-sm" :class="item.n === step ? 'font-semibold text-primary' : 'text-muted'">
            {{ item.name }}
          </span>
        </component>
      </li>
    </ol>
  </div>
</template>
