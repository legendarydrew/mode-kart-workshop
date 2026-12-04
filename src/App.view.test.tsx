// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { PROPOSED_GROUPS } from './workshop/config'

const { recordViewAngle } = vi.hoisted(() => ({
  recordViewAngle: vi.fn(),
}))

afterEach(() => {
  cleanup()
})

vi.mock('./workshop/KartViewer.jsx', () => ({
  default: ({
    viewAngle,
    onViewAngleChange,
  }: {
    viewAngle: { azimuth: number; elevation: number } | null
    onViewAngleChange(viewAngle: { azimuth: number; elevation: number }): void
  }) => {
    recordViewAngle(viewAngle)
    return (
      <>
        <div
          data-testid="kart-viewer"
          data-azimuth={viewAngle?.azimuth}
          data-elevation={viewAngle?.elevation}
        />
        <button
          type="button"
          onClick={() => onViewAngleChange({ azimuth: 42, elevation: 18 })}
        >
          Report current angle
        </button>
      </>
    )
  },
}))

describe('group viewer controls', () => {
  it('offers a default colour option for every group', () => {
    render(<App />)

    expect(
      screen.getAllByRole('button', { name: /: Default$/ }),
    ).toHaveLength(PROPOSED_GROUPS.length)

    const bodyDefault = screen.getByRole('button', { name: 'Body: Default' })
    fireEvent.click(bodyDefault)

    expect(bodyDefault).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Default')).toBeInTheDocument()
  })

  it('provides a view button for each group and applies its configured angle', () => {
    render(<App />)

    expect(
      screen.getAllByRole('button', { name: /^View / }),
    ).toHaveLength(PROPOSED_GROUPS.length)

    const group = PROPOSED_GROUPS.find(({ id }) => id === 'engine')!
    fireEvent.click(
      screen.getByRole('button', {
        name: `View ${group.label} parts in model`,
      }),
    )

    expect(screen.getByTestId('kart-viewer')).toHaveAttribute(
      'data-azimuth',
      String(group.viewAngle.azimuth),
    )
    expect(screen.getByTestId('kart-viewer')).toHaveAttribute(
      'data-elevation',
      String(group.viewAngle.elevation),
    )
  })

  it('reapplies the selected group angle when clicked again', () => {
    render(<App />)

    const group = PROPOSED_GROUPS[0]
    const viewButton = screen.getByRole('button', {
      name: `View ${group.label} parts in model`,
    })

    recordViewAngle.mockClear()
    fireEvent.click(viewButton)
    fireEvent.click(viewButton)

    expect(recordViewAngle).toHaveBeenCalledTimes(2)
    expect(recordViewAngle).toHaveBeenLastCalledWith(group.viewAngle)
  })

  it('displays the viewer’s current azimuth and elevation', () => {
    render(<App />)

    fireEvent.click(
      screen.getByRole('button', { name: 'Report current angle' }),
    )

    expect(screen.getByText('Azimuth 42° · Elevation 18°')).toBeInTheDocument()
  })
})
