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
  it('represents default selections without a shared colour value', () => {
    const selections: ColorSelections = {
      ...DEFAULT_SELECTIONS,
      wheels: null,
    }

    expect(getGroupColorHex('wheels', selections)).toBeNull()
    expect(createConfigurationPayload(selections).colors.wheels).toEqual({
      name: 'Default',
      hex: null,
    })
  })

  it('exports the selected colours with a schema version and model name', () => {
    const selections: ColorSelections = {
      ...DEFAULT_SELECTIONS,
      body: 3,
      wheels: 7,
    }

    expect(createConfigurationPayload(selections)).toEqual({
      schemaVersion: 1,
      model: 'MODE Kart',
      colors: {
        wheels: { name: 'Coral', hex: '#FE6868' },
        tyres: { name: 'Black', hex: '#323232' },
        seat: { name: 'Black', hex: '#323232' },
      },
    })
  })

  it('rejects unknown color selections instead of exporting a fallback', () => {
    const invalidSelections = {
      ...DEFAULT_SELECTIONS,
      wheels: -99,
    } as ColorSelections

    expect(() => createConfigurationPayload(invalidSelections)).toThrow(
      'Unknown colour selection for "wheels".',
    )
    expect(() => getGroupColorHex('wheels', invalidSelections)).toThrow(
      'Unknown colour selection for "wheels".',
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
