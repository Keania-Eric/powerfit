<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import ApplianceCard from "@/components/appliances/ApplianceCard.vue";
import { categoryLine, filterCatalogue } from "@/data/appliances";
import { icons } from "@/data/photos";
import { formatWatts, specLine } from "@/engine/format";
import { useCalculatorStore } from "@/stores/calculator";

const router = useRouter();
const store = useCalculatorStore();
const query = ref("");
const results = computed(() => filterCatalogue(query.value, "all"));

function qty(id: string) {
  return store.selections[id]?.qty ?? 0;
}
</script>

<template>
  <div class="min-h-dvh bg-page">
    <div class="flex items-center gap-2 bg-subtle px-3 py-4">
      <button type="button" class="flex size-11 items-center justify-center rounded-search" aria-label="Back to appliances" @click="router.push('/plan/appliances')">
        <img :src="icons.back" alt="" class="size-6" />
      </button>
      <label class="flex h-12 flex-1 items-center rounded-search border border-border bg-surface px-3">
        <input v-model="query" type="search" autofocus placeholder="Search appliance or brand" class="w-full bg-transparent text-base outline-none" />
        <button v-if="query" type="button" aria-label="Clear search" @click="query = ''">
          <img :src="icons.close" alt="" class="size-6" />
        </button>
      </label>
    </div>
    <div class="px-5 pb-36 pt-4">
      <h1 class="text-[25px] font-semibold">{{ query ? `Results for “${query}”` : "Search" }}</h1>
      <p class="mt-2 text-base text-muted">{{ results.length }} {{ results.length === 1 ? "appliance" : "appliances" }} · All categories</p>
      <p v-if="query && results.length === 0" class="mt-6 text-sm text-muted">
        No appliances match “{{ query }}”.
        <button type="button" class="font-semibold text-primary" @click="store.editor = { mode: 'create' }">Add a custom appliance →</button>
      </p>
      <div v-else class="mt-4 space-y-3">
        <ApplianceCard
          v-for="item in results"
          :key="item.id"
          :name="item.name"
          :category-line="categoryLine(item.category, item.modelLabel)"
          :spec="specLine(item.source, item.watts, 'long')"
          :image="item.imageUrl"
          :selected="qty(item.id) > 0"
          :qty="qty(item.id)"
          :note="item.motor ? `Starts near ${formatWatts(item.surgeW)}, above its running watts.` : ''"
          @add="store.add(item.id)"
          @change="store.setQty(item.id, $event)"
          @details="store.editor = { mode: 'edit', id: item.id }"
        />
      </div>
    </div>
  </div>
</template>
