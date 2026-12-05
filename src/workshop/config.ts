export interface PartColour {
  id: number | null;
  name: string;
  isAlt: boolean;
  hex: string | null;
}

/** Azimuth and elevation of a group-focused camera view, in degrees. */
export interface GroupViewAngle {
  azimuth: number;
  elevation: number;
}

export interface PartGroup {
  id: string;
  label: string;
  isPremium: boolean;
  viewAngle: GroupViewAngle;
  colours?: {
    default: number|null;
    free: (number|null)[];
    premium: number[];
  };
}

export const COLOUR_LIST: PartColour[] = [
  { id: null, name: "Default", isAlt: false, hex: null },
  // As found on https://www.brickwith.com/en/about/help/article/gobricks-color-guide
  { id: 0, name: "Black", isAlt: false, hex: "#323232" },
  { id: 1, name: "Dark Grey", isAlt: false, hex: "#6C706E" },
  { id: 2, name: "Light Grey", isAlt: false, hex: "#B3B6B6" },
  { id: 3, name: "Slate Grey", isAlt: true, hex: "#BFC5DA" },
  { id: 4, name: "White", isAlt: false, hex: "#ECE7E2" },
  { id: 5, name: "Dark Red", isAlt: false, hex: "#821F24" },
  { id: 6, name: "Red", isAlt: false, hex: "#DD282C" },
  { id: 7, name: "Coral", isAlt: false, hex: "#FE6868" },
  { id: 8, name: "Magenta", isAlt: false, hex: "#BD3E73" },
  { id: 9, name: "Dark Pink", isAlt: false, hex: "#EA6CAA" },
  { id: 10, name: "Bright Pink", isAlt: false, hex: "#F6ADD2" },
  { id: 11, name: "Light Pink", isAlt: false, hex: "#EFC9CE" },
  // { name: "Dark Brown", isAlt: false },
  // { name: "Reddish Brown", isAlt: false },
  // { name: "Dark Orange", isAlt: false },
  // { name: "Medium Nougat", isAlt: false },
  // { name: "Nougat", isAlt: false },
  // { name: "Orange", isAlt: false },
  // { name: "Bright Light Orange", isAlt: false },
  // { name: "Yellow", isAlt: false },
  // { name: "Bright Light Yellow", isAlt: false },
  // { name: "Light Yellow", isAlt: false },
  // { name: "Egg White", isAlt: true },
  // { name: "Light Nougat", isAlt: false },
  // { name: "Tan", isAlt: false },
  // { name: "Dark Tan", isAlt: false },
  // { name: "Army Green", isAlt: false },
  // { name: "Dark Green", isAlt: false },
  // { name: "Olive Green", isAlt: false },
  // { name: "Green", isAlt: false },
  // { name: "Bright Green", isAlt: false },
  // { name: "Lime", isAlt: false },
  // { name: "Yellowish Green", isAlt: false },
  // { name: "Light Aqua", isAlt: false },
  // { name: "Sand Green", isAlt: false },
  // { name: "Medium Azure", isAlt: false },
  // { name: "Dark Turquoise", isAlt: false },
  // { name: "Dark Blue", isAlt: false },
  // { name: "Blue", isAlt: false },
  // { name: "Dark Azure", isAlt: false },
  // { name: "Bright Light Blue", isAlt: false },
  // { name: "Medium Blue", isAlt: false },
  // { name: "Sand Blue", isAlt: false },
  // { name: "Medium Lilac", isAlt: false },
  // { name: "Medium Lavender", isAlt: false },
  // { name: "Lavender", isAlt: false },
  // { name: "Pink Purple", isAlt: true },
  // { name: "Pearl Gold", isAlt: false },
  // { name: "Bright Pearl Gold", isAlt: true },
  // { name: "Pearl Silver", isAlt: false },
];

/**
 * Copilot determined the parts of the kart solely by the part IDs, which was quite amazing.
 * I determined that we could instead use steps to group elements.
 * The LDraw file should then be structured so that steps represent groups of parts to recolour.
 * "Premium" groups should use the model's default part colours.
 */
export const PROPOSED_GROUPS: PartGroup[] = [
  {
    id: "body",
    label: "Body",
    isPremium: true,
    viewAngle: { azimuth: 35, elevation: 20 },
    colours: { default: null, free: [null, 0, 1, 2, 4], premium: [3] },
  },
  {
    id: "connector",
    label: "Connector",
    isPremium: true,
    viewAngle: { azimuth: -90, elevation: -30 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "exhausts",
    label: "Exhausts",
    isPremium: false,
    viewAngle: { azimuth: -90, elevation: 30 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "seat",
    label: "Seat",
    isPremium: true,
    viewAngle: { azimuth: 0, elevation: 50 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "hood-centre",
    label: "Hood (centre)",
    isPremium: false,
    viewAngle: { azimuth: 90, elevation: 35 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "hood-sides",
    label: "Hood (sides)",
    isPremium: false,
    viewAngle: { azimuth: 90, elevation: 35 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "engine",
    label: "Engine",
    isPremium: true,
    viewAngle: { azimuth: 0, elevation: 70 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "pistons",
    label: "Pistons",
    isPremium: false,
    viewAngle: { azimuth: 0, elevation: 70 },
    colours: { default: null, free: [null, 0, 1, 2, 4], premium: [3] },
  },
  {
    id: "controls",
    label: "Controls",
    isPremium: true,
    viewAngle: { azimuth: 0, elevation: 35 },
    colours: { default: null, free: [null, 0, 1, 2, 4], premium: [3] },
  },
  {
    id: "panels-inner",
    label: "Panels (inner)",
    isPremium: false,
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: { default: 2, free: [0, 1, 2, 4, 5, 6], premium: [3] },
  },
  {
    id: "panels-outer",
    label: "Panels (outer)",
    isPremium: false,
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: { default: 1, free: [0, 1, 2, 4, 5, 6], premium: [3] },
  },
  {
    id: "bumper-base",
    label: "Bumper (base)",
    isPremium: false,
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "bumper-centre",
    label: "Bumper (centre)",
    isPremium: false,
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "bumper-sides",
    label: "Bumper (sides)",
    isPremium: false,
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "wheels",
    label: "Wheels",
    isPremium: false,
    viewAngle: { azimuth: 30, elevation: 30 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
  {
    id: "tyres",
    label: "Tyres",
    isPremium: true,
    viewAngle: { azimuth: 30, elevation: 30 },
    colours: { default: 2, free: [0, 1, 2, 4], premium: [3] },
  },
];

export type ColorGroupId = (typeof PROPOSED_GROUPS)[number]["id"];
export type ColorSelections = Record<ColorGroupId, number | null>;

export const DEFAULT_SELECTIONS: ColorSelections = {
  body: 1,
  connector: 0,
  exhausts: 4,
  seat: 0,
  "hood-centre": 2,
  "hood-sides": 1,
  engine: 0,
  pistons: 2,
  controls: 2,
  "panels-inner": 2,
  "panels-outer": 1,
  "bumper-base": 2,
  "bumper-centre": 2,
  "bumper-sides": 1,
  wheels: 4,
  tyres: 0,
};

export interface ColorConfigurationPayload {
  schemaVersion: 1;
  model: "MODE Kart";
  colors: Record<ColorGroupId, { name: string; hex: string | null }>;
}

export function getColour(colourId: number | null): PartColour | undefined {
  return COLOUR_LIST.find((v) => v.id === colourId);
}

export function isPremiumColour(groupId: string, colourId: number | null): boolean {
  if (colourId === null) {
    return false;
  }
  return PROPOSED_GROUPS.find((v) => v.id === groupId)?.colours?.premium.includes(colourId!) ?? false;
}

export function getGroupColorHex(
  groupId: ColorGroupId,
  selections: ColorSelections,
): string | null {
  const selectedColour: number | null = selections[groupId];
  if (selectedColour === null) {
    return null;
  }

  // TODO check if the colour is in the group's lists of valid colours.
  const colour = getColour(selectedColour);
  if (!colour) {
    throw new Error(`Unknown colour selection for "${groupId}".`);
  }
  return colour.hex;
}

export function createConfigurationPayload(
  selections: ColorSelections,
): ColorConfigurationPayload {
  const getSelectedColor = (groupId: ColorGroupId) => {
    const selectedColour = getColour(selections[groupId]);
    if (!selectedColour) {
      throw new Error(`Unknown colour selection for "${groupId}".`);
    }

    return { name: selectedColour.name, hex: selectedColour.hex };
  };

  return {
    schemaVersion: 1,
    model: "MODE Kart",
    colors: {
      wheels: getSelectedColor("wheels"),
      tyres: getSelectedColor("tyres"),
      seat: getSelectedColor("seat"),
    },
  };
}

export function downloadConfiguration(selections: ColorSelections): void {
  const payload = createConfigurationPayload(selections);
  const content = JSON.stringify(payload, null, 2);
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = "mode-kart-configuration.json";
    link.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function getContrastTextColor(hexColor: string): "#000000" | "#ffffff" {
  if (hexColor.length === 0) {
    return "#000000";
  }

  const normalizedHex = hexColor.replace(/^#/, "");
  const red = Number.parseInt(normalizedHex.slice(0, 2), 16);
  const green = Number.parseInt(normalizedHex.slice(2, 4), 16);
  const blue = Number.parseInt(normalizedHex.slice(4, 6), 16);
  const minimumLuminance = 0.3; // 0.179;

  const toLinearRgb = (channel: number) => {
    const normalizedChannel = channel / 255;
    return normalizedChannel <= 0.03928
      ? normalizedChannel / 12.92
      : ((normalizedChannel + 0.055) / 1.055) ** 2.4;
  };

  const luminance =
    0.2126 * toLinearRgb(red) + 0.7152 * toLinearRgb(green) + 0.0722 * toLinearRgb(blue);

  return luminance > minimumLuminance ? "#000000" : "#ffffff";
}
