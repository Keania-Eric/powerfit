import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import ApplianceCard from "../ApplianceCard.vue";

const props = {
  name: "LED bulb",
  categoryLine: "Lighting · 60 W-replacement",
  spec: "Est. 9 W",
  image: "",
  selected: false,
  qty: 0,
};

describe("ApplianceCard", () => {
  it("adds an appliance and then changes quantity without dropping the selection", async () => {
    const wrapper = mount(ApplianceCard, { props });
    await wrapper.get("[data-testid=add]").trigger("click");
    expect(wrapper.emitted("add")).toHaveLength(1);

    await wrapper.setProps({ selected: true, qty: 1 });
    await wrapper.get("[data-testid=increase]").trigger("click");
    expect(wrapper.emitted("change")?.[0]).toEqual([2]);
    await wrapper.get("[data-testid=decrease]").trigger("click");
    expect(wrapper.emitted("change")?.[1]).toEqual([0]);
  });
});
