import { describe, it, expect } from "vitest";
import {
  parseAndValidateKopiString,
  validateKopiSpec,
  computeCupLayers,
  type KopiOrderSpec,
} from "./kopiGrammar";

describe("kopiGrammar deterministic validator", () => {
  it("validates a classic iced less-sweet evaporated milk coffee takeaway", () => {
    const result = parseAndValidateKopiString("Kopi C Siew Dai Peng, dabao");

    expect(result.isValid).toBe(true);
    expect(result.conflicts).toHaveLength(0);
    expect(result.canonicalOrder).toBe("Kopi C Siew Dai Peng, Dabao");
    expect(result.phoneticGuide).toBe("koh-pee see syew dye peng, dah-bow");
    expect(result.cupLayers.vessel).toBe("dabao");
    expect(result.cupLayers.hasIce).toBe(true);
    expect(result.cupLayers.milkType).toBe("evaporated");
    expect(result.etymology.map((c) => c.token)).toEqual([
      "Kopi",
      "C",
      "Siew Dai",
      "Peng",
      "Dabao",
    ]);
  });

  it("catches the signature demo conflict: Kopi O with milk", () => {
    const result = parseAndValidateKopiString("Uh... Kopi O with milk?");

    expect(result.isValid).toBe(false);
    expect(result.conflicts.some((c) => c.code === "O_WITH_MILK_CONFLICT")).toBe(true);
    expect(result.conflicts[0].uncleQuip).toContain("NO milk");
  });

  it("catches impossible combo: Kopi O C", () => {
    const result = parseAndValidateKopiString("Kopi O C Peng");

    expect(result.isValid).toBe(false);
    expect(result.conflicts.some((c) => c.code === "O_AND_C_CONFLICT")).toBe(true);
  });

  it("catches impossible combo: Kopi Kosong Gah Dai", () => {
    const result = parseAndValidateKopiString("Kopi O Kosong Gah Dai");

    expect(result.isValid).toBe(false);
    expect(result.conflicts.some((c) => c.code === "SWEETNESS_CONFLICT")).toBe(true);
  });

  it("catches impossible combo: Gao + Po", () => {
    const result = parseAndValidateKopiString("Teh C Gao Po");

    expect(result.isValid).toBe(false);
    expect(result.conflicts.some((c) => c.code === "STRENGTH_CONFLICT")).toBe(true);
  });

  it("catches impossible combo: Peng + Pua Sio", () => {
    const result = parseAndValidateKopiString("Kopi C Peng Pua Sio");

    expect(result.isValid).toBe(false);
    expect(result.conflicts.some((c) => c.code === "TEMPERATURE_CONFLICT")).toBe(true);
  });

  it("catches the authentic Singaporean beginner trap: Kopi Kosong (condensed milk is already sweet)", () => {
    const spec: KopiOrderSpec = {
      base: "kopi",
      milk: "condensed",
      sweetness: "kosong",
      strength: "normal",
      temperature: "hot",
      serving: "here",
    };

    const result = validateKopiSpec(spec);

    expect(result.isValid).toBe(false);
    expect(result.conflicts.some((c) => c.code === "CONDENSED_MILK_KOSONG_TRAP")).toBe(true);
    expect(result.conflicts[0].suggestedFix).toBe("Kopi C Kosong");
  });

  it("computes zero water dilution for Di Lo and steam for hot porcelain cup", () => {
    const layers = computeCupLayers({
      base: "kopi",
      milk: "none",
      sweetness: "kosong",
      strength: "di_lo",
      temperature: "hot",
      serving: "here",
    });

    expect(layers.vessel).toBe("cup");
    expect(layers.waterFillPct).toBe(0);
    expect(layers.hasSteam).toBe(true);
    expect(layers.hasIce).toBe(false);
    expect(layers.sweetnessDots).toBe(0);
  });

  it("rejects empty, silence, or [inaudible] transcripts instead of accepting them as valid Kopi", () => {
    expect(parseAndValidateKopiString("").isValid).toBe(false);
    expect(parseAndValidateKopiString("[inaudible]").isValid).toBe(false);
    expect(parseAndValidateKopiString("uh... um...").conflicts[0]?.code).toBe("INAUDIBLE_OR_EMPTY");
  });
});
