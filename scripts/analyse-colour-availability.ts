import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  COLOUR_LIST,
  PROPOSED_GROUPS,
  type PartColour,
  type PartGroup,
} from "../src/workshop/config.ts";

interface ElementCount {
  elementNumber: string;
  quantity: number;
}

interface AvailableColour {
  id: number;
  name: string;
}

export interface GroupColourAvailability {
  groupId: string;
  groupLabel: string;
  elements: ElementCount[];
  availableColours: {
    lego: AvailableColour[];
    gobricks: AvailableColour[];
    consolidated: number[];
  };
}

interface AvailabilityMatrix {
  availableByColour: Map<string, Set<string>>;
  elementNumbers: Set<string>;
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase("en");
}

function parseCsv(content: string, source: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const input = content.replace(/^\uFEFF/, "");

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];

    if (inQuotes) {
      if (character === '"') {
        if (input[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"') {
      if (field.length > 0) {
        throw new Error(`${source}: unexpected quote in CSV field.`);
      }
      inQuotes = true;
    } else if (character === ",") {
      row.push(field.trim());
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && input[index + 1] === "\n") {
        index += 1;
      }
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (inQuotes) {
    throw new Error(`${source}: unterminated quoted CSV field.`);
  }

  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) {
    rows.push(row);
  }

  return rows;
}

function parseAvailabilityMatrix(
  content: string,
  source: string,
  colours: readonly PartColour[],
): AvailabilityMatrix {
  const rows = parseCsv(content, source);
  const header = rows[0];
  if (!header || header.length < 2) {
    throw new Error(`${source}: expected a colour column and part-number columns.`);
  }

  const elementNumbers = header.slice(1).map(normalize);
  if (elementNumbers.some((number) => number.length === 0)) {
    throw new Error(`${source}: part-number headers cannot be empty.`);
  }
  if (new Set(elementNumbers).size !== elementNumbers.length) {
    throw new Error(`${source}: duplicate part-number column.`);
  }

  const knownColours = new Map(
    colours
      .filter((colour): colour is PartColour & { id: number } => colour.id !== null)
      .map((colour) => [normalize(colour.name), colour]),
  );
  const availableByColour = new Map<string, Set<string>>();

  for (const [rowIndex, row] of rows.slice(1).entries()) {
    if (row.length !== header.length) {
      throw new Error(
        `${source}: row ${rowIndex + 2} has ${row.length} columns; expected ${header.length}.`,
      );
    }

    const colourName = normalize(row[0]);
    if (colourName.length === 0) {
      throw new Error(`${source}: row ${rowIndex + 2} has no colour name.`);
    }
    if (!knownColours.has(colourName)) {
      throw new Error(
        `${source}: row ${rowIndex + 2} references unknown colour "${row[0]}".`,
      );
    }
    if (availableByColour.has(colourName)) {
      throw new Error(`${source}: duplicate colour row "${row[0]}".`);
    }

    const availableElements = new Set<string>();
    for (const [columnIndex, marker] of row.slice(1).entries()) {
      if (marker === "" || marker === "×" || /^[xX]$/.test(marker)) {
        if (marker !== "") {
          availableElements.add(elementNumbers[columnIndex]);
        }
      } else {
        throw new Error(
          `${source}: row ${rowIndex + 2} has unsupported availability marker "${marker}".`,
        );
      }
    }
    availableByColour.set(colourName, availableElements);
  }

  if (availableByColour.size === 0) {
    throw new Error(`${source}: no colour availability rows found.`);
  }

  return { availableByColour, elementNumbers: new Set(elementNumbers) };
}

function parseLDrawSteps(content: string): string[][] {
  const steps: string[][] = [[]];

  for (const [lineIndex, line] of content.split(/\r?\n/).entries()) {
    const trimmedLine = line.trim();
    if (/^0\s+STEP(?:\s|$)/i.test(trimmedLine)) {
      steps.push([]);
      continue;
    }
    if (!/^1(?:\s|$)/.test(trimmedLine)) {
      continue;
    }

    const fields = trimmedLine.split(/\s+/);
    if (fields.length < 15) {
      throw new Error(`LDraw line ${lineIndex + 1} is an incomplete type-1 part record.`);
    }

    const filename = fields[fields.length - 1].split(/[\\/]/).pop() ?? "";
    if (!/\.dat$/i.test(filename)) {
      throw new Error(`LDraw line ${lineIndex + 1} has no .dat part filename.`);
    }
    steps[steps.length - 1].push(filename.replace(/\.dat$/i, ""));
  }

  if (steps.at(-1)?.length === 0) {
    steps.pop();
  }

  return steps;
}

function findAvailableColours(
  partNumbers: readonly string[],
  matrix: AvailabilityMatrix,
  source: string,
  groupId: string,
  colours: readonly PartColour[],
): AvailableColour[] {
  for (const partNumber of partNumbers) {
    if (!matrix.elementNumbers.has(normalize(partNumber))) {
      throw new Error(
        `${source}: missing part number "${partNumber}" required by group "${groupId}".`,
      );
    }
  }

  return colours
    .filter((colour): colour is PartColour & { id: number } => colour.id !== null)
    .filter((colour) => {
      const availableElements = matrix.availableByColour.get(normalize(colour.name));
      return (
        availableElements !== undefined &&
        partNumbers.every((partNumber) =>
          availableElements.has(normalize(partNumber)),
        )
      );
    })
    .map(({ id, name }) => ({ id, name }));
}

export function analyseColourAvailability(
  ldrawContent: string,
  legoCsv: string,
  goBricksCsv: string,
  groups: readonly PartGroup[] = PROPOSED_GROUPS,
  colours: readonly PartColour[] = COLOUR_LIST,
): GroupColourAvailability[] {
  const steps = parseLDrawSteps(ldrawContent);
  if (steps.length !== groups.length) {
    throw new Error(
      `LDraw has ${steps.length} steps but PROPOSED_GROUPS defines ${groups.length} groups.`,
    );
  }
  if (new Set(groups.map((group) => group.id)).size !== groups.length) {
    throw new Error("PROPOSED_GROUPS contains duplicate group IDs.");
  }
  if (steps.some((step) => step.length === 0)) {
    throw new Error("LDraw contains a step with no part records.");
  }

  const legoMatrix = parseAvailabilityMatrix(legoCsv, "LEGO CSV", colours);
  const goBricksMatrix = parseAvailabilityMatrix(
    goBricksCsv,
    "GoBricks CSV",
    colours,
  );

  return groups.map((group, index) => {
    const quantities = new Map<string, number>();
    for (const elementNumber of steps[index]) {
      const normalizedNumber = normalize(elementNumber);
      quantities.set(
        normalizedNumber,
        (quantities.get(normalizedNumber) ?? 0) + 1,
      );
    }
    const elements = [...quantities].map(([elementNumber, quantity]) => ({
      elementNumber,
      quantity,
    }));
    const partNumbers = elements.map((element) => element.elementNumber);

    const legoColours = findAvailableColours(
          partNumbers,
          legoMatrix,
          "LEGO CSV",
          group.id,
          colours,
        );
      const gobricksColours = findAvailableColours(
          partNumbers,
          goBricksMatrix,
          "GoBricks CSV",
          group.id,
          colours,
        );
      const consolidatedColors = [...new Set([...legoColours.map((v) => v.id), ...gobricksColours.map((v) => v.id)])];
    return {
      groupId: group.id,
      groupLabel: group.label,
      elements,
      availableColours: {
        lego: legoColours,
        gobricks: gobricksColours,
        consolidated: consolidatedColors.toSorted()
      },
    };
  });
}

async function main(): Promise<void> {
  const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const [ldrawContent, legoCsv, goBricksCsv] = await Promise.all([
    readFile(resolve(projectRoot, "public", "kart.ldr"), "utf8"),
    readFile(resolve(projectRoot, "src", "lego.csv"), "utf8"),
    readFile(resolve(projectRoot, "src", "gobricks.csv"), "utf8"),
  ]);
  const report = analyseColourAvailability(ldrawContent, legoCsv, goBricksCsv);
  process.stdout.write(`${JSON.stringify({ groups: report }, null, 2)}\n`);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
