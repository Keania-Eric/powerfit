<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import PageContainer from "@/components/layout/PageContainer.vue";
import { CATEGORIES } from "@/data/categories";
import { icons } from "@/data/photos";
import { parseCategory } from "@/data/appliances";
import { useCalculatorStore } from "@/stores/calculator";

const route = useRoute();
const router = useRouter();
const store = useCalculatorStore();
const current = parseCategory(route.query.category);

function choose(id: string) {
  void router.push(id === "all" ? "/plan/appliances" : { path: "/plan/appliances", query: { category: id } });
}
</script>

<template>
  <PageContainer class="pb-40 pt-6">
    <h1 class="text-[28px] font-semibold">Choose a category</h1>
    <p class="mt-2 text-base text-muted">Find appliances by what they do.</p>
    <div class="mt-5 space-y-2">
      <button
        v-for="item in CATEGORIES"
        :key="item.id"
        type="button"
        class="flex h-12 w-full items-center justify-between rounded-lg px-3.5 text-left text-base"
        :class="current === item.id ? 'bg-tint font-semibold text-primary' : 'bg-subtle text-heading'"
        @click="choose(item.id)"
      >
        {{ item.name }}
        <img v-if="current === item.id" :src="icons.check" alt="" class="size-6" />
      </button>
    </div>
  </PageContainer>
  <div class="no-print fixed inset-x-0 bottom-0 border border-border bg-surface px-5 py-4">
    <p class="text-base text-muted">Can’t find yours?</p>
    <button type="button" class="mt-3 h-[52px] w-full rounded-control border border-border font-semibold text-primary" @click="store.editor = { mode: 'create' }">
      Add a custom appliance
    </button>
  </div>
</template>
