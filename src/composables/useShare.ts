import { ref } from "vue";
import { buildSummary } from "@/engine/copy";
import { shareUrl } from "@/domain/share";
import { useCalculatorStore } from "@/stores/calculator";

export function useShare() {
  const store = useCalculatorStore();
  const notice = ref("");
  const manualText = ref("");

  function summary() {
    return buildSummary(store.plan, store.story);
  }

  function link() {
    return shareUrl(store.snapshot(), window.location.origin);
  }

  async function write(value: string, success: string) {
    try {
      await navigator.clipboard.writeText(value);
      notice.value = success;
      manualText.value = "";
    } catch {
      notice.value = "Copy it from the box below.";
      manualText.value = value;
    }
  }

  async function copySummary() {
    await write(summary(), "Summary copied.");
  }

  async function share() {
    const url = link();
    const text = summary();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Power planner", text, url });
        notice.value = "Share sheet opened.";
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await write(url, "Link copied. Anyone with it can open this plan.");
  }

  function download() {
    window.print();
  }

  return { notice, manualText, summary, copySummary, share, download };
}
