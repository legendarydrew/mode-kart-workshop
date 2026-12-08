// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import {
  DEFAULT_SELECTIONS,
  downloadConfiguration,
  PROPOSED_GROUPS,
  type ColorSelections,
} from './workshop/config'

vi.mock('./workshop/KartViewer.jsx', () => ({
  default: () => <div data-testid="kart-viewer" />,
}))
vi.mock('./workshop/config', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('./workshop/config')>()

  return {
    ...actual,
    downloadConfiguration: vi.fn(),
  }
})

afterEach(() => {
  cleanup()
})

describe('MODE Kart configurator', () => {
  beforeEach(() => {
    vi.mocked(downloadConfiguration).mockClear()
  })

  it('updates, resets, and exports the selected colours', () => {
    render(<App />)

    expect(screen.getByTestId('kart-viewer')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Body: Default' }),
    ).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Body: Black' }))
    expect(
      screen.getByRole('button', { name: 'Body: Black' }),
    ).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Save configuration' }))
    expect(downloadConfiguration).toHaveBeenCalledWith({
      ...DEFAULT_SELECTIONS,
      body: 0,
    })

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(
      screen.getByRole('button', { name: 'Body: Default' }),
    ).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Save configuration' }))
    expect(downloadConfiguration).toHaveBeenLastCalledWith(DEFAULT_SELECTIONS)
  })

  it('hides unselected premium swatches when premium colours are turned off', () => {
    render(<App />)

    expect(
      screen.getByRole('button', { name: 'Body: Black' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Premium ON' }))

    expect(
      screen.queryByRole('button', { name: 'Body: Black' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Body: Default' }),
    ).toBeInTheDocument()
  })

  it('randomizes to an available free colour for each group', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Random' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save configuration' }))

    const expectedSelections = Object.fromEntries(
      PROPOSED_GROUPS.map(({ id, colours }) => [id, colours?.free[0]]),
    ) as ColorSelections
    expect(downloadConfiguration).toHaveBeenCalledWith(expectedSelections)
  })
})
