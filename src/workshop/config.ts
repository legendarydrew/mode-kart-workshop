export const COLOR_GROUPS = [
  {
    id: 'bodywork',
    label: 'Body panels',
    partFiles: [
      '11477.dat',
      '29119.dat',
      '29120.dat',
      '3070b.dat',
      '63864.dat',
      '85861.dat',
    ],
    colors: [
      { id: 'red', name: 'Racing red', hex: '#D74B45' },
      { id: 'blue', name: 'Electric blue', hex: '#3478D4' },
      { id: 'yellow', name: 'Sunburst', hex: '#F2C94C' },
      { id: 'green', name: 'Lime green', hex: '#79A94A' },
      { id: 'white', name: 'Ice white', hex: '#E8E8DF' },
    ],
  },
  {
    id: 'wheels',
    label: 'Wheels',
    partFiles: ['30027b.dat', '30028.dat'],
    colors: [
      { id: 'charcoal', name: 'Carbon', hex: '#272B30' },
      { id: 'silver', name: 'Brushed silver', hex: '#B9C1C9' },
      { id: 'red', name: 'Racing red', hex: '#D74B45' },
      { id: 'blue', name: 'Electric blue', hex: '#3478D4' },
    ],
  },
  {
    id: 'seat',
    label: 'Seat',
    partFiles: ['23950.dat'],
    colors: [
      { id: 'charcoal', name: 'Charcoal', hex: '#343A40' },
      { id: 'cognac', name: 'Cognac', hex: '#A96842' },
      { id: 'red', name: 'Racing red', hex: '#D74B45' },
      { id: 'navy', name: 'Deep navy', hex: '#314A70' },
    ],
  },
  {
    id: 'steering',
    label: 'Steering & handle',
    partFiles: ['handle', '30031.dat', '15712.dat'],
    colors: [
      { id: 'graphite', name: 'Graphite', hex: '#3E454B' },
      { id: 'silver', name: 'Brushed silver', hex: '#B9C1C9' },
      { id: 'red', name: 'Racing red', hex: '#D74B45' },
      { id: 'blue', name: 'Electric blue', hex: '#3478D4' },
    ],
  },
  {
    id: 'frame',
    label: 'Frame & details',
    partFiles: [],
    colors: [
      { id: 'graphite', name: 'Graphite', hex: '#42494F' },
      { id: 'slate', name: 'Cool slate', hex: '#76838E' },
      { id: 'yellow', name: 'Sunburst', hex: '#F2C94C' },
      { id: 'white', name: 'Ice white', hex: '#E8E8DF' },
    ],
  },
] as const

export type ColorGroupId = (typeof COLOR_GROUPS)[number]['id']
export type ColorSelections = Record<ColorGroupId, string>

export const DEFAULT_SELECTIONS: ColorSelections = {
  bodywork: 'red',
  wheels: 'charcoal',
  seat: 'charcoal',
  steering: 'graphite',
  frame: 'graphite',
}

export interface ColorConfigurationPayload {
  schemaVersion: 1
  model: 'MODE Kart'
  colors: Record<ColorGroupId, { name: string; hex: string }>
}

export function getGroupColorHex(
  groupId: ColorGroupId,
  selections: ColorSelections,
): string {
  const group = COLOR_GROUPS.find((candidate) => candidate.id === groupId)
  const color = group?.colors.find(
    (candidate) => candidate.id === selections[groupId],
  )
  if (!color) {
    throw new Error(`Unknown colour selection for "${groupId}".`)
  }
  return color.hex
}

export function createConfigurationPayload(
  selections: ColorSelections,
): ColorConfigurationPayload {
  const getSelectedColor = (groupId: ColorGroupId) => {
    const group = COLOR_GROUPS.find((candidate) => candidate.id === groupId)
    const color = group?.colors.find(
      (candidate) => candidate.id === selections[groupId],
    )
    if (!color) {
      throw new Error(`Unknown colour selection for "${groupId}".`)
    }
    return { name: color.name, hex: color.hex }
  }

  return {
    schemaVersion: 1,
    model: 'MODE Kart',
    colors: {
      bodywork: getSelectedColor('bodywork'),
      wheels: getSelectedColor('wheels'),
      seat: getSelectedColor('seat'),
      steering: getSelectedColor('steering'),
      frame: getSelectedColor('frame'),
    },
  }
}

export function downloadConfiguration(selections: ColorSelections): void {
  const payload = createConfigurationPayload(selections)
  const content = JSON.stringify(payload, null, 2)
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  try {
    const link = document.createElement('a')
    link.href = url
    link.download = 'mode-kart-configuration.json'
    link.click()
  } finally {
    URL.revokeObjectURL(url)
  }
}
