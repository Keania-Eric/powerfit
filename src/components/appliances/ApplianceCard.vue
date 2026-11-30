<script setup lang="ts">
import QuantityStepper from "@/components/ui/QuantityStepper.vue";
import { icons } from "@/data/photos";

defineProps<{
  name: string;
  categoryLine: string;
  spec: string;
  image: string;
  selected: boolean;
  qty: number;
  note?: string;
}>();

defineEmits<{ add: []; change: [qty: number]; details: [] }>();
</script>

<template>
  <article
    class="rounded-card bg-surface p-3 md:flex md:h-full md:flex-col md:p-4"
    :class="selected ? 'border-[1.5px] border-selected' : 'border border-border'"
  >
    <div class="flex gap-3 md:block">
      <img :src="image" alt="" class="h-[100px] w-[86px] shrink-0 object-contain md:mx-auto md:mb-3 md:h-36 md:w-full" />
      <div class="flex min-w-0 flex-1 flex-col">
        <h3 class="whitespace-pre-line text-base font-semibold leading-snug text-heading md:text-lead">{{ name }}</h3>
        <p class="mt-2 text-sm text-muted md:mt-3 md:text-meta">{{ categoryLine }}</p>
        <p v-if="note" class="mt-1 text-meta text-primary">{{ note }}</p>
        <p class="mt-1 text-sm text-muted md:text-meta">
          <span>{{ spec }}</span>
          <span> · </span>
          <button type="button" class="font-semibold text-primary" @click="$emit('details')">See details</button>
        </p>
        <div class="mt-auto flex items-center justify-between gap-3 pt-3 md:pt-4">
          <p v-if="selected" class="flex items-center gap-1 text-sm font-medium text-primary md:hidden">
            <img :src="icons.check" alt="" class="size-4" />
            Added
          </p>
          <button
            v-if="!selected"
            type="button"
            data-testid="add"
            class="ml-auto flex h-11 w-full items-center justify-center gap-2 rounded-control bg-primary text-base font-semibold text-white"
            @click="$emit('add')"
          >
            <img :src="icons.plusWhite" alt="" class="size-5" />
            Add
          </button>
          <QuantityStepper
            v-else
            class="w-[132px] md:w-full"
            :qty="qty"
            :min="0"
            :max="30"
            label="quantity"
            @change="$emit('change', $event)"
          />
        </div>
      </div>
    </div>
  </article>
</template>
