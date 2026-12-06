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
  viewAngle: GroupViewAngle;
  colours?: {
    free: (number | null)[];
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
  { id: 12, name: "Dark Brown", isAlt: false, hex: "#3A201B" },
  { id: 13, name: "Reddish Brown", isAlt: false, hex: "#783C24" },
  { id: 14, name: "Dark Orange", isAlt: false, hex: "#B5572D" },
  { id: 15, name: "Medium Nougat", isAlt: false, hex: "#B27D51" },
  { id: 16, name: "Nougat", isAlt: false, hex: "#DA8862" },
  { id: 17, name: "Orange", isAlt: false, hex: "#FF8A35" },
  { id: 18, name: "Bright Light Orange", isAlt: false, hex: "#FBB032" },
  { id: 19, name: "Yellow", isAlt: false, hex: "#FCD13F" },
  { id: 20, name: "Bright Light Yellow", isAlt: false, hex: "#FEE475" },
  { id: 21, name: "Light Nougat", isAlt: false, hex: "#FED0B1" },
  { id: 22, name: "Tan", isAlt: false, hex: "#DFCA96" },
  { id: 23, name: "Dark Tan", isAlt: false, hex: "#9A8669" },
  { id: 24, name: "Army Green", isAlt: true, hex: "#416336" },
  { id: 25, name: "Dark Green", isAlt: false, hex: "#215234" },
  { id: 26, name: "Olive Green", isAlt: false, hex: "#909362" },
  { id: 27, name: "Green", isAlt: false, hex: "#2E8E46" },
  { id: 28, name: "Bright Green", isAlt: false, hex: "#2EA74A" },
  { id: 29, name: "Lime", isAlt: false, hex: "#A4D549" },
  { id: 30, name: "Yellowish Green", isAlt: false, hex: "#CDED8F" },
  { id: 31, name: "Light Aqua", isAlt: false, hex: "#CAF0E9" },
  { id: 32, name: "Sand Green", isAlt: false, hex: "#87B394" },
  { id: 33, name: "Medium Azure", isAlt: false, hex: "#39C5DA" },
  { id: 34, name: "Dark Turquoise", isAlt: false, hex: "#2FA4A1" },
  { id: 35, name: "Dark Blue", isAlt: false, hex: "#223A6C" },
  { id: 36, name: "Blue", isAlt: false, hex: "#1E53C0" },
  { id: 37, name: "Dark Azure", isAlt: false, hex: "#2CA0F9" },
  { id: 38, name: "Bright Light Blue", isAlt: false, hex: "#93C0FB" },
  { id: 39, name: "Medium Blue", isAlt: false, hex: "#529CE1" },
  { id: 40, name: "Sand Blue", isAlt: false, hex: "#6C8FA6" },
  { id: 41, name: "Dark Purple", isAlt: false, hex: "#5738A9" },
  { id: 42, name: "Medium Lavender", isAlt: false, hex: "#AE7DDC" },
  { id: 43, name: "Lavender", isAlt: false, hex: "#B8A3EA" },
  { id: 44, name: "Pearl Gold", isAlt: false, hex: "#C69349" },
  { id: 45, name: "Bright Pearl Gold", isAlt: true, hex: "#E1AD43" },
  { id: 46, name: "Pearl Silver", isAlt: false, hex: "#A6ABB4" },
];

// [
//   0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
//   22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
//   41, 42, 43, 44, 45, 46,
// ];

/**
 * Copilot determined the parts of the kart solely by the part IDs, which was quite amazing.
 * I determined that we could instead use steps to group elements.
 * The LDraw file should then be structured so that steps represent groups of parts to recolour.
 */
export const PROPOSED_GROUPS: PartGroup[] = [
  {
    id: "body",
    label: "Body",
    viewAngle: { azimuth: 35, elevation: 20 },
    colours: {
      free: [
        null,
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        15,
        16,
        17,
        18,
        19,
        20,
        21,
        22,
        23,
        24,
        25,
        26,
        27,
        28,
        29,
        30,
        31,
        32,
        33,
        34,
        35,
        36,
        37,
        38,
        39,
        40,
        41,
        42,
        43,
        44,
        45,
        46,
      ],
      premium: [],
    },
  },
  {
    id: "connector",
    label: "Connector",
    viewAngle: { azimuth: -90, elevation: -30 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "exhausts",
    label: "Exhausts",
    viewAngle: { azimuth: -90, elevation: 30 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "seat",
    label: "Seat",
    viewAngle: { azimuth: 0, elevation: 50 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "hood-centre",
    label: "Hood (centre)",
    viewAngle: { azimuth: 90, elevation: 35 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "hood-sides",
    label: "Hood (sides)",
    viewAngle: { azimuth: 90, elevation: 35 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "engine",
    label: "Engine",
    viewAngle: { azimuth: 0, elevation: 70 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "pistons",
    label: "Pistons",
    viewAngle: { azimuth: 0, elevation: 70 },
    colours: {
      free: [
        null,
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        15,
        16,
        17,
        18,
        19,
        20,
        21,
        22,
        23,
        24,
        25,
        26,
        27,
        28,
        29,
        30,
        31,
        32,
        33,
        34,
        35,
        36,
        37,
        38,
        39,
        40,
        41,
        42,
        43,
        44,
        45,
        46,
      ],
      premium: [],
    },
  },
  {
    id: "controls",
    label: "Controls",
    viewAngle: { azimuth: 0, elevation: 35 },
    colours: {
      free: [
        null,
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        15,
        16,
        17,
        18,
        19,
        20,
        21,
        22,
        23,
        24,
        25,
        26,
        27,
        28,
        29,
        30,
        31,
        32,
        33,
        34,
        35,
        36,
        37,
        38,
        39,
        40,
        41,
        42,
        43,
        44,
        45,
        46,
      ],
      premium: [],
    },
  },
  {
    id: "panels-inner",
    label: "Panels (inner)",
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "panels-outer",
    label: "Panels (outer)",
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "bumper-base",
    label: "Bumper (base)",
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "bumper-centre",
    label: "Bumper (centre)",
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "bumper-sides",
    label: "Bumper (sides)",
    viewAngle: { azimuth: 90, elevation: 60 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "wheels",
    label: "Wheels",
    viewAngle: { azimuth: 30, elevation: 30 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
  {
    id: "tyres",
    label: "Tyres",
    viewAngle: { azimuth: 30, elevation: 30 },
    colours: {
      free: [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
        20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37,
        38, 39, 40, 41, 42, 43, 44, 45, 46,
      ],
      premium: [],
    },
  },
];

export type ColorGroupId = (typeof PROPOSED_GROUPS)[number]["id"];
export type ColorSelections = Record<ColorGroupId, number | null>;

export const DEFAULT_SELECTIONS: ColorSelections = {
  body: null,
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

export function isPremiumColour(
  groupId: string,
  colourId: number | null,
): boolean {
  if (colourId === null) {
    return false;
  }
  return (
    PROPOSED_GROUPS.find((v) => v.id === groupId)?.colours?.premium.includes(
      colourId!,
    ) ?? false
  );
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
  const minimumLuminance = 0.3;

  const toLinearRgb = (channel: number) => {
    const normalizedChannel = channel / 255;
    return normalizedChannel <= 0.03928
      ? normalizedChannel / 12.92
      : ((normalizedChannel + 0.055) / 1.055) ** 2.4;
  };

  const luminance =
    0.2126 * toLinearRgb(red) +
    0.7152 * toLinearRgb(green) +
    0.0722 * toLinearRgb(blue);

  return luminance > minimumLuminance ? "#000000" : "#ffffff";
}
