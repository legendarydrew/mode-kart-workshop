import { describe, expect, it } from "vitest";
import type { PartGroup } from "../src/workshop/config.ts";
import { analyseColourAvailability } from "./analyse-colour-availability.ts";

const groups: PartGroup[] = [
  { id: "first", label: "First", viewAngle: { azimuth: 0, elevation: 0 } },
  { id: "second", label: "Second", viewAngle: { azimuth: 0, elevation: 0 } },
];

const ldraw = [
  "0 FILE Test",
  "1 0 0 0 0 1 0 0 0 1 0 0 0 1 100.dat",
  "1 0 0 0 0 1 0 0 0 1 0 0 0 1 100.dat",
  "0 STEP",
  "1 0 0 0 0 1 0 0 0 1 0 0 0 1 200.dat",
  "1 0 0 0 0 1 0 0 0 1 0 0 0 1 300.dat",
  "0 STEP",
  "0 NOFILE",
].join("\n");

const legoCsv = [
  "Colour / Part,100,200,300",
  "Black,×,×,×",
  "Blue,×,×,",
  "Red,×,×,",
].join("\n");

const goBricksCsv = [
  "Colour / Part,100,200,300",
  "Black,×,×,×",
  "Blue,,×,×",
  "Red,×,×,",
].join("\n");

describe("analyseColourAvailability", () => {
  it("intersects availability across each group's part types per supplier", () => {
    const report = analyseColourAvailability(
      ldraw,
      legoCsv,
      goBricksCsv,
      groups,
    );

    expect(report).toEqual([
      {
        groupId: "first",
        groupLabel: "First",
        elements: [{ elementNumber: "100", quantity: 2 }],
        availableColours: {
          lego: [
            { id: 0, name: "Black" },
            { id: 6, name: "Red" },
            { id: 36, name: "Blue" },
          ],
          gobricks: [
            { id: 0, name: "Black" },
            { id: 6, name: "Red" },
          ],
        },
      },
      {
        groupId: "second",
        groupLabel: "Second",
        elements: [
          { elementNumber: "200", quantity: 1 },
          { elementNumber: "300", quantity: 1 },
        ],
        availableColours: {
          lego: [{ id: 0, name: "Black" }],
          gobricks: [
            { id: 0, name: "Black" },
            { id: 36, name: "Blue" },
          ],
        },
      },
    ]);
  });

  it("rejects step/group count mismatches", () => {
    expect(() =>
      analyseColourAvailability(
        ldraw.replace("0 STEP\n", ""),
        legoCsv,
        goBricksCsv,
        groups,
      ),
    ).toThrow("LDraw has 1 steps but PROPOSED_GROUPS defines 2 groups.");
  });

  it("rejects part numbers missing from a supplier matrix", () => {
    const missingPartLdraw = ldraw.replace("100.dat", "999.dat");

    expect(() =>
      analyseColourAvailability(
        missingPartLdraw,
        legoCsv,
        goBricksCsv,
        groups,
      ),
    ).toThrow('LEGO CSV: missing part number "999" required by group "first".');
  });
});
