import { createRouter, createWebHistory } from "vue-router";
import { useCalculatorStore } from "@/stores/calculator";
import LandingView from "@/views/LandingView.vue";
import HowItWorksView from "@/views/HowItWorksView.vue";
import HelpView from "@/views/HelpView.vue";
import AppliancesView from "@/views/AppliancesView.vue";
import ApplianceListView from "@/views/ApplianceListView.vue";
import CategoriesView from "@/views/CategoriesView.vue";
import SearchView from "@/views/SearchView.vue";
import UsageView from "@/views/UsageView.vue";
import BackupView from "@/views/BackupView.vue";
import SolarView from "@/views/SolarView.vue";
import ResultsView from "@/views/ResultsView.vue";
import CompareView from "@/views/CompareView.vue";
import InstallerView from "@/views/InstallerView.vue";
import SaveView from "@/views/SaveView.vue";

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 };
  },
  routes: [
    { path: "/", name: "landing", component: LandingView, meta: { title: "Power planner" } },
    { path: "/how-it-works", component: HowItWorksView, meta: { title: "How it works" } },
    { path: "/help", component: HelpView, meta: { title: "Help" } },
    { path: "/plan/appliances", component: AppliancesView, meta: { step: 1, title: "Appliances" } },
    {
      path: "/plan/appliances/list",
      component: ApplianceListView,
      meta: { header: "back", title: "Your appliances", back: "/plan/appliances" },
    },
    { path: "/plan/appliances/search", component: SearchView, meta: { header: "none", title: "Search" } },
    {
      path: "/plan/categories",
      component: CategoriesView,
      meta: { header: "back", title: "Browse categories", back: "/plan/appliances" },
    },
    {
      path: "/plan/usage",
      component: UsageView,
      meta: { step: 2, title: "Daily use", requiresSelection: true },
    },
    {
      path: "/plan/backup",
      component: BackupView,
      meta: { step: 3, title: "Backup time", requiresSelection: true },
    },
    { path: "/plan/solar", component: SolarView, meta: { step: 4, title: "Solar", requiresSelection: true } },
    {
      path: "/results",
      component: ResultsView,
      meta: { title: "Your power plan", requiresSelection: true, results: true },
    },
    {
      path: "/results/compare",
      component: CompareView,
      meta: { header: "back", title: "Compare setups", back: "/results", requiresSelection: true, results: true },
    },
    {
      path: "/results/installer",
      component: InstallerView,
      meta: { header: "back", title: "For your installer", back: "/results", requiresSelection: true, results: true },
    },
    {
      path: "/results/save",
      component: SaveView,
      meta: { header: "back", title: "Save your plan", back: "/results", requiresSelection: true, results: true },
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});

router.beforeEach((to) => {
  if (to.meta.requiresSelection && useCalculatorStore().unitCount === 0) {
    return { path: "/plan/appliances" };
  }
  return true;
});

router.afterEach((to) => {
  const title = typeof to.meta.title === "string" ? to.meta.title : "Power planner";
  document.title = title === "Power planner" ? title : `${title} · Power planner`;
});
