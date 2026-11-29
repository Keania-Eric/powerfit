<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppNav from "@/components/layout/AppNav.vue";
import StepIndicator from "@/components/layout/StepIndicator.vue";
import ApplianceEditor from "@/components/appliances/ApplianceEditor.vue";
import ConfirmDialog from "@/components/ui/ConfirmDialog.vue";
import { useCalculatorStore } from "@/stores/calculator";

const route = useRoute();
const router = useRouter();
const store = useCalculatorStore();
const step = computed(() => route.meta.step);
const showNav = computed(() => route.meta.header !== "none");

function onReset() {
  store.reset();
  void router.push("/plan/appliances");
}
</script>

<template>
  <div class="min-h-dvh bg-page text-heading">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-surface focus:px-3 focus:py-2">
      Skip to content
    </a>
    <AppNav v-if="showNav" />
    <div v-if="step" class="mx-auto w-full max-w-[1440px] px-5 pt-2 md:px-8 md:pt-7 wide:px-16">
      <StepIndicator :step="step" />
    </div>
    <main id="main">
      <RouterView />
    </main>
    <ConfirmDialog :open="store.confirmReset" @keep="store.confirmReset = false" @confirm="onReset" />
    <ApplianceEditor />
  </div>
</template>
