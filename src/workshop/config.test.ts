// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createConfigurationPayload,
  DEFAULT_SELECTIONS,
  downloadConfiguration,
  getGroupColorHex,
  type ColorSelections,
} from './config'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('configuration payload', () => {
  it('exports the selected colours with a schema version and model name', () => {
    const selections: ColorSelections = {
      ...DEFAULT_SELECTIONS,
      bodywork: 'blue',
      wheels: 'silver',
    }

    expect(createConfigurationPayload(selections)).toEqual({
      schemaVersion: 1,
      model: 'MODE Kart',
      colors: {
        bodywork: { name: 'Electric blue', hex: '#3478D4' },
        wheels: { name: 'Brushed silver', hex: '#B9C1C9' },
        seat: { name: 'Charcoal', hex: '#343A40' },
        steering: { name: 'Graphite', hex: '#3E454B' },
        frame: { name: 'Graphite', hex: '#42494F' },
      },
    })
  })

  it('rejects unknown color selections instead of exporting a fallback', () => {
    const invalidSelections = {
      ...DEFAULT_SELECTIONS,
      bodywork: 'not-a-color',
    } as ColorSelections

    expect(() => createConfigurationPayload(invalidSelections)).toThrow(
      'Unknown colour selection for "bodywork".',
    )
    expect(() => getGroupColorHex('bodywork', invalidSelections)).toThrow(
      'Unknown colour selection for "bodywork".',
    )
  })

  it('downloads the versioned payload as a JSON file', async () => {
    const createObjectURL = vi.fn((_blob: Blob) => 'blob:mode-kart')
    const revokeObjectURL = vi.fn()
    let downloadName = ''
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
      function (this: HTMLAnchorElement) {
        downloadName = this.download
      },
    )

    downloadConfiguration(DEFAULT_SELECTIONS)

    expect(downloadName).toBe('mode-kart-configuration.json')
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mode-kart')
    expect(createObjectURL.mock.calls[0][0].type).toBe('application/json')
    expect(createObjectURL.mock.calls[0][0].size).toBeGreaterThan(0)
  })
})
