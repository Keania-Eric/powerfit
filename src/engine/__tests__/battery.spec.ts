import { describe, expect, it } from "vitest";
import { moduleNominalWh, moduleUsableWh } from "../assumptions";
import { batteryDrawW, modulesForRuntime, runtimeHours } from "../battery";
import { formatAroundHours, formatHoursDetail } from "../format";

describe("battery sizing", () => {
  it("uses a 2.56 kWh LiFePO4 module with 80% usable", () => {
    expect(moduleNominalWh()).toBe(2560);
    expect(moduleUsableWh()).toBe(2048);
  });

  it("reproduces the design runtime: 2048 Wh ÷ (280 W / 0.9 + 15 W) = 6.3 h", () => {
    const usable = 2048;
    const draw = 280 / 0.9 + 15;
    expect(batteryDrawW(280)).toBeCloseTo(draw, 8);
    const runtime = runtimeHours(1, 280);
    expect(runtime).toBeCloseTo(usable / draw, 8);
    expect(formatHoursDetail(runtime)).toBe("6.3 hours");
    expect(formatAroundHours(runtime)).toBe("Around 6 hours");
  });

  it("needs one module for a 6-hour goal at 280 W, and two for twice that", () => {
    expect(modulesForRuntime(280, 6)).toBe(1);
    expect(modulesForRuntime(280, 12)).toBe(2);
    const doubled = runtimeHours(2, 280);
    expect(formatAroundHours(doubled)).toBe("Around 12 hours");
    expect(formatHoursDetail(doubled)).toBe("12.6 hours");
  });

  it("adds modules when the backup window no longer fits in one battery", () => {
    expect(modulesForRuntime(280, 8)).toBe(2);
  });

  it("returns no modules for an empty load", () => {
    expect(modulesForRuntime(0, 6)).toBe(0);
    expect(runtimeHours(0, 280)).toBe(0);
  });
});
