<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { icons } from "@/data/photos";

const route = useRoute();
const router = useRouter();
const back = computed(() => route.meta.header === "back");
const results = computed(() => route.meta.results === true && !back.value);
const title = computed(() => (typeof route.meta.title === "string" ? route.meta.title : "Power planner"));

function goBack() {
  const target = typeof route.meta.back === "string" ? route.meta.back : "/";
  void router.push(target);
}
</script>

<template>
  <header
    class="no-print"
    :class="back || results ? 'bg-surface' : 'bg-transparent md:bg-surface'"
  >
    <div v-if="back" class="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-3 md:h-20 md:px-8 wide:px-16">
      <button
        type="button"
        class="flex size-11 items-center justify-center rounded-search bg-subtle"
        aria-label="Back"
        @click="goBack"
      >
        <img :src="icons.back" alt="" class="size-6" />
      </button>
      <p class="text-[17px] font-semibold text-heading">{{ title }}</p>
    </div>
    <div v-else class="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:h-20 md:px-8 wide:px-16">
      <RouterLink to="/" class="text-[19px] font-semibold text-primary md:text-[21px]">Power planner</RouterLink>
      <nav class="flex items-center gap-6 text-sm md:text-sm">
        <template v-if="results">
          <RouterLink to="/plan/appliances" class="font-semibold text-primary">Edit my answers</RouterLink>
          <RouterLink to="/help" class="hidden font-medium text-muted md:inline">Need help?</RouterLink>
        </template>
        <template v-else>
          <RouterLink to="/how-it-works" class="hidden font-medium text-muted md:inline">How it works</RouterLink>
          <RouterLink to="/help" class="font-medium text-primary md:font-semibold">
            <span class="md:hidden">Help</span>
            <span class="hidden md:inline">Need help?</span>
          </RouterLink>
        </template>
      </nav>
    </div>
  </header>
</template>
