<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import { icons } from "@/data/photos";

const props = withDefaults(
  defineProps<{
    variant?: "primary" | "secondary";
    type?: "button" | "submit";
    disabled?: boolean;
    arrow?: boolean;
    plus?: boolean;
    to?: string;
  }>(),
  { variant: "primary", type: "button", disabled: false, arrow: false, plus: false },
);

const tag = computed(() => (props.to && !props.disabled ? RouterLink : "button"));
</script>

<template>
  <component
    :is="tag"
    :to="to && !disabled ? to : undefined"
    :type="to && !disabled ? undefined : type"
    :disabled="to && !disabled ? undefined : disabled"
    class="inline-flex h-[52px] items-center justify-center gap-2 rounded-control px-5 text-center text-base font-semibold md:text-[15px]"
    :class="
      variant === 'primary'
        ? 'bg-primary text-white disabled:cursor-not-allowed disabled:bg-tint disabled:text-rare'
        : 'border border-border bg-surface text-primary disabled:cursor-not-allowed disabled:text-muted'
    "
  >
    <img v-if="plus" :src="icons.plusWhite" alt="" class="size-5" />
    <slot />
    <img v-if="arrow && !disabled" :src="icons.arrow" alt="" class="size-6" />
  </component>
</template>
