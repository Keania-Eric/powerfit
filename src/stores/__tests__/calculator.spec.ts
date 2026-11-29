import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY } from "@/engine/assumptions";
import { encodeSnapshot } from "@/domain/share";
import { defaultSnapshot } from "@/domain/state";
import { useCalculatorStore } from "../calculator";

describe("calculator store", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/");
    setActivePinia(createPinia());
  });

  it("keeps appliance selections when later answers change", () => {
    const store = useCalculatorStore();
    store.add("hisense-50-tv");
    store.add("standing-fan");
    store.setQty("standing-fan", 2);
    store.add("led-bulb");
    store.setQty("led-bulb", 4);

    store.setBackupHours(8);
    store.runChoice = "groups";
    store.solarMode = "skip";
    store.setBackupHours(6);
    store.runChoice = "together";
    store.solarMode = "include";

    expect(store.selections["hisense-50-tv"]?.qty).toBe(1);
    expect(store.selections["standing-fan"]?.qty).toBe(2);
    expect(store.selections["led-bulb"]?.qty).toBe(4);
    expect(store.unitCount).toBe(7);
    expect(store.plan.recommended).toMatchObject({
      kva: 1.5,
      continuousW: 1200,
      modules: 1,
      panels: 2,
      controllerA: 40,
    });
  });

  it("persists a versioned snapshot and restores it in a new store", () => {
    const first = useCalculatorStore();
    first.add("laptop");
    first.setQty("laptop", 3);
    first.updateSelection("laptop", { hoursPerDay: 9, wattsOverride: 80 });
    first.setBackupHours(4);

    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).toBeTruthy();
    const saved = JSON.parse(raw!) as { version: number };
    expect(saved.version).toBe(1);

    setActivePinia(createPinia());
    const second = useCalculatorStore();
    expect(second.selections.laptop).toMatchObject({ qty: 3, hoursPerDay: 9, wattsOverride: 80 });
    expect(second.backupHours).toBe(4);
    expect(second.resolved.find((item) => item.id === "laptop")?.source).toBe("user");
    expect(second.plan.loadW).toBe(240);
  });

  it("removes an appliance when quantity drops to zero and can round-trip a share link", () => {
    const store = useCalculatorStore();
    store.loadSample();
    store.setQty("standing-fan", 0);
    expect(store.selections["standing-fan"]).toBeUndefined();
    expect(store.selections["hisense-50-tv"]?.qty).toBe(1);

    store.add("standing-fan");
    store.setQty("standing-fan", 2);
    const url = new URL(`http://localhost/results?p=${encodeSnapshot(store.snapshot())}`);
    window.history.replaceState({}, "", `${url.pathname}${url.search}`);

    setActivePinia(createPinia());
    const opened = useCalculatorStore();
    expect(opened.unitCount).toBe(7);
    expect(opened.plan.loadW).toBe(276);
    expect(window.location.search).not.toContain("p=");
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).version).toBe(1);
  });

  it("ignores a snapshot from an unknown version", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...defaultSnapshot(), version: 99, backupHours: 2 }));
    const store = useCalculatorStore();
    expect(store.backupHours).toBe(6);
    expect(store.unitCount).toBe(0);
  });
});
