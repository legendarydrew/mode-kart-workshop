// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { downloadConfiguration } from './workshop/config'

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

describe('MODE Kart configurator', () => {
  beforeEach(() => {
    vi.mocked(downloadConfiguration).mockClear()
  })

  it('updates the chosen palette, resets it, and exports current selections', () => {
    render(<App />)

    expect(screen.getByTestId('kart-viewer')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Body panels: Racing red' }),
    ).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(
      screen.getByRole('button', { name: 'Body panels: Electric blue' }),
    )
    expect(
      screen.getByRole('button', { name: 'Body panels: Electric blue' }),
    ).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Save configuration' }))
    expect(downloadConfiguration).toHaveBeenCalledWith({
      bodywork: 'blue',
      wheels: 'charcoal',
      seat: 'charcoal',
      steering: 'graphite',
      frame: 'graphite',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(
      screen.getByRole('button', { name: 'Body panels: Racing red' }),
    ).toHaveAttribute('aria-pressed', 'true')
  })
})
