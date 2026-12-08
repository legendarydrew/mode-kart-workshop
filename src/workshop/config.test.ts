// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createConfigurationPayload,
  DEFAULT_SELECTIONS,
  downloadConfiguration,
  getGroupColorHex,
  isPremiumColour,
  isValidColour,
  type ColorSelections,
} from './config'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('configuration payload', () => {
  it('represents default selections as null colour IDs', () => {
    const selections: ColorSelections = {
      ...DEFAULT_SELECTIONS,
      body: null,
    }

    expect(getGroupColorHex('body', selections)).toBeNull()
    expect(createConfigurationPayload(selections).colors.body).toBeNull()
  })

  it('exports selected colour IDs with the schema version and model name', () => {
    const selections: ColorSelections = {
      ...DEFAULT_SELECTIONS,
      body: 0,
      wheels: 6,
    }

    expect(createConfigurationPayload(selections)).toEqual({
      schemaVersion: 1,
      model: 'MODE Kart',
      colors: {
        ...DEFAULT_SELECTIONS,
        body: 0,
        wheels: 6,
      },
    })
  })

  it('identifies valid and premium colours for each group', () => {
    expect(isValidColour('wheels', 4)).toBe(true)
    expect(isValidColour('wheels', 7)).toBe(false)
    expect(isPremiumColour('body', 0)).toBe(true)
    expect(isPremiumColour('wheels', 4)).toBe(false)
    expect(isValidColour('unknown-group', 0)).toBe(false)
  })

  it('rejects unknown colour selections instead of exporting a fallback', () => {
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

  it('downloads the versioned payload as a JSON file and revokes its object URL', () => {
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
