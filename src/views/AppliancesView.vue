<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import ApplianceCard from "@/components/appliances/ApplianceCard.vue";
import SelectedPanel from "@/components/appliances/SelectedPanel.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import PageContainer from "@/components/layout/PageContainer.vue";
import { CATEGORIES, FEATURED_CATEGORY_IDS, categoryName, type CategoryId } from "@/data/categories";
import { categoryLine, filterCatalogue, parseCategory } from "@/data/appliances";
import { icons } from "@/data/photos";
import { formatKwh, formatWatts, specLine } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";

const route = useRoute();
const store = useCalculatorStore();
const query = ref("");
const moreOpen = ref(false);
const category = computed(() => parseCategory(route.query.category));
const visible = computed(() => filterCatalogue(query.value, category.value));
const heading = computed(() => {
  if (query.value.trim()) return `Results for “${query.value.trim()}”`;
  return category.value === "all" ? "Everyday essentials" : categoryName(category.value);
});
const countLabel = computed(() => `${visible.value.length} ${visible.value.length === 1 ? "appliance" : "appliances"}`);
const runningW = computed(() => store.resolved.reduce((sum, item) => sum + item.watts * item.qty, 0));
const dailyWh = computed(() => store.resolved.reduce((sum, item) => sum + item.watts * item.qty * item.hoursPerDay, 0));
const status = computed(() =>
  store.unitCount === 0
    ? "0 appliances"
    : `${store.unitCount} ${store.unitCount === 1 ? "appliance" : "appliances"} · ${formatWatts(runningW.value)} · ${formatKwh(dailyWh.value)}/day`,
);

function qty(id: string) {
  return store.selections[id]?.qty ?? 0;
}

function chipActive(id: CategoryId | "all") {
  return category.value === id;
}

function featured(id: CategoryId | "all") {
  return (FEATURED_CATEGORY_IDS as readonly string[]).includes(id);
}

function moreLabel() {
  if (category.value !== "all" && !featured(category.value)) return categoryName(category.value);
  return "More categories";
}
</script>

<template>
  <PageContainer class="pb-40 wide:pb-16">
    <h1 class="mt-4 text-[26px] font-semibold text-heading md:mt-12 md:text-4xl">
      <span class="md:hidden">Choose your appliances</span>
      <span class="hidden md:inline">What would you like to power?</span>
    </h1>
    <div class="mt-4 flex flex-wrap gap-2">
      <button type="button" class="rounded-pill border border-border bg-surface px-4 py-2 text-sm font-semibold text-primary" @click="store.applyPreset('home')">
        Typical home
      </button>
      <button type="button" class="rounded-pill border border-border bg-surface px-4 py-2 text-sm font-semibold text-primary" @click="store.applyPreset('shop')">
        Small shop
      </button>
    </div>
    <p class="mt-2 max-w-3xl text-base text-muted md:text-lead">
      <span class="md:hidden">Add what you want to keep running.</span>
      <span class="hidden md:inline">Choose familiar appliances. We’ll work out the power they need.</span>
    </p>

    <div class="mt-6 wide:grid wide:grid-cols-[184px_minmax(0,1fr)_320px] wide:items-start wide:gap-6">
      <aside class="hidden wide:block">
        <p class="text-eyebrow font-semibold uppercase text-muted">Browse by category</p>
        <div class="mt-3 space-y-1">
          <RouterLink
            v-for="item in CATEGORIES"
            :key="item.id"
            :to="{ path: '/plan/appliances', query: item.id === 'all' ? {} : { category: item.id } }"
            class="flex h-[43px] items-center rounded-category px-3.5 text-sm"
            :class="category === item.id ? 'bg-tint font-semibold text-primary' : 'bg-subtle text-muted'"
          >
            {{ item.name }}
          </RouterLink>
        </div>
        <p class="mt-8 text-sm font-medium text-heading">Know your appliance’s rating?</p>
        <button type="button" class="mt-3 text-[13px] font-semibold text-primary" @click="store.editor = { mode: 'create' }">
          Add custom appliance →
        </button>
      </aside>

      <div>
        <label class="hidden h-[52px] items-center gap-3 rounded-search border border-border-input bg-surface px-4 md:flex">
          <img :src="icons.search" alt="" class="size-6" />
          <input v-model="query" type="search" placeholder="Search appliances, brands or models" class="w-full bg-transparent text-[15px] outline-none" />
        </label>
        <RouterLink
          to="/plan/appliances/search"
          class="flex h-[52px] items-center gap-3 rounded-search border border-border-input bg-surface px-4 md:hidden"
        >
          <img :src="icons.search" alt="" class="size-6" />
          <span class="text-base text-muted">Search appliance or brand</span>
        </RouterLink>

        <div class="mt-4 hidden flex-wrap items-center gap-2 md:flex wide:hidden">
          <RouterLink
            to="/plan/appliances"
            class="inline-flex h-12 items-center rounded-pill border px-4 text-base font-semibold"
            :class="chipActive('all') ? 'border-primary bg-primary text-white' : 'border-border bg-surface text-primary'"
          >
            All appliances
          </RouterLink>
          <RouterLink
            v-for="id in FEATURED_CATEGORY_IDS"
            :key="id"
            :to="{ path: '/plan/appliances', query: { category: id } }"
            class="inline-flex h-12 items-center rounded-pill border border-border bg-surface px-4 text-base font-semibold text-primary"
            :class="chipActive(id) ? 'border-primary bg-primary text-white' : ''"
          >
            {{ categoryName(id) }}
          </RouterLink>
          <div class="relative">
            <button
              type="button"
              class="inline-flex h-12 items-center gap-2 rounded-pill border border-border bg-surface px-4 text-base font-semibold text-primary"
              :class="category !== 'all' && !featured(category) ? 'border-primary bg-primary text-white' : ''"
              @click="moreOpen = !moreOpen"
            >
              {{ moreLabel() }}
              <img :src="icons.down" alt="" class="size-6" :class="category !== 'all' && !featured(category) ? 'invert' : ''" />
            </button>
            <div v-if="moreOpen" class="absolute left-0 z-10 mt-2 w-56 rounded-search border border-border bg-surface p-2">
              <RouterLink
                v-for="item in CATEGORIES.filter((entry) => entry.id !== 'all' && !featured(entry.id))"
                :key="item.id"
                :to="{ path: '/plan/appliances', query: { category: item.id } }"
                class="block rounded-category px-3 py-2 text-sm text-heading hover:bg-subtle"
                @click="moreOpen = false"
              >
                {{ item.name }}
              </RouterLink>
            </div>
          </div>
        </div>

        <div class="mt-4 flex items-center justify-between md:hidden">
          <RouterLink to="/plan/categories" class="inline-flex h-12 items-center gap-2 rounded-pill border border-border bg-surface px-4 text-base font-semibold text-primary">
            {{ category === "all" ? "All categories" : categoryName(category) }}
            <img :src="icons.down" alt="" class="size-6" />
          </RouterLink>
          <p class="text-sm text-muted">{{ countLabel }}</p>
        </div>

        <div class="mt-5 flex items-baseline justify-between">
          <h2 class="text-lead font-semibold text-heading">{{ heading }}</h2>
          <p class="hidden text-[13px] text-muted md:block">{{ countLabel }}</p>
        </div>

        <p v-if="visible.length === 0" class="mt-4 rounded-card border border-border bg-surface p-5 text-sm text-muted">
          No appliances match “{{ query }}”. Try another name, or
          <button type="button" class="font-semibold text-primary" @click="store.editor = { mode: 'create' }">add a custom appliance</button>.
        </p>
        <div v-else class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 desk:grid-cols-3">
          <ApplianceCard
            v-for="item in visible"
            :key="item.id"
            :name="item.name"
            :category-line="categoryLine(item.category, item.modelLabel)"
            :spec="specLine(item.source, item.watts, 'short')"
            :image="item.imageUrl"
            :selected="qty(item.id) > 0"
            :qty="qty(item.id)"
            :note="item.motor ? `Starts near ${formatWatts(item.surgeW)}, above its running watts.` : ''"
            @add="store.add(item.id)"
            @change="store.setQty(item.id, $event)"
            @details="store.editor = { mode: 'edit', id: item.id }"
          />
        </div>
        <p class="mt-4 text-meta text-muted">
          Images are representative. Wattages shown are illustrative estimates, not verified model ratings — unless the card says Verified.
        </p>
        <button
          type="button"
          class="mt-4 w-full rounded-search bg-tint px-4 py-4 text-left wide:hidden"
          @click="store.editor = { mode: 'create' }"
        >
          <span class="block text-base font-semibold text-heading">Can’t find your appliance?</span>
          <span class="mt-2 block text-sm font-medium text-primary">Add a custom appliance →</span>
        </button>
      </div>

      <SelectedPanel class="sticky top-6 hidden wide:block" />
    </div>
  </PageContainer>

  <div class="no-print fixed inset-x-0 bottom-0 z-30 border border-border bg-surface wide:hidden">
    <div class="mx-auto max-w-[1440px] px-5 py-3.5 md:px-8">
      <div class="md:flex md:items-center md:justify-between md:gap-6">
        <div class="flex items-center justify-between md:block">
          <p class="text-base font-semibold text-heading">{{ status }}</p>
          <RouterLink to="/plan/appliances/list" class="text-base font-semibold text-primary md:hidden">View list</RouterLink>
          <RouterLink to="/plan/appliances/list" class="mt-1 hidden text-sm font-semibold text-primary md:inline">
            View and edit your list →
          </RouterLink>
        </div>
        <BaseButton class="mt-3 w-full md:mt-0 md:w-auto md:min-w-[240px]" :disabled="store.unitCount === 0" :to="store.unitCount ? '/plan/usage' : undefined" arrow>
          {{ store.unitCount === 0 ? "Add an appliance to continue" : "Continue" }}
        </BaseButton>
      </div>
    </div>
  </div>
</template>
