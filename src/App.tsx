import { useState, type CSSProperties } from 'react'
import './App.css'
import {
  COLOUR_LIST,
  DEFAULT_SELECTIONS,
  downloadConfiguration,
  getColour,
  PROPOSED_GROUPS,
  type ColorSelections,
  type GroupViewAngle,
} from './workshop/config'
import KartViewer from './workshop/KartViewer.jsx'

function App() {
  const [selections, setSelections] =
    useState<ColorSelections>(DEFAULT_SELECTIONS)
  const [viewAngle, setViewAngle] = useState<GroupViewAngle | null>(null)
  const [currentViewAngle, setCurrentViewAngle] =
    useState<GroupViewAngle | null>(null)

  const selectColor = (groupId: keyof ColorSelections, colorId: number) => {
    setSelections((current) => ({ ...current, [groupId]: colorId }))
  }

  return (
    <main className="workshop">
      <header className="topbar">
        <a className="brand" href="#" aria-label="MODE Kart Workshop home">
          <span className="brand-mark" aria-hidden="true">M</span>
          <span className="brand-name">MODE<span>KART</span></span>
        </a>
        <div className="topbar-note">
          <span className="status-dot" aria-hidden="true" />
          <span>BUILD YOUR OWN</span>
        </div>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">THE MODE KART CONFIGURATOR</p>
          <h1 id="page-title">Make it yours.</h1>
          <p className="intro-copy">
            Pick your palette. See your kart come to life.
          </p>
        </div>
        <div className="build-number">
          <span>MODEL</span>
          <strong>MK—01</strong>
        </div>
      </section>

      <section className="configurator" aria-label="Kart configurator">
        <div className="preview-column">
          <div className="preview-heading">
            <div>
              <span className="eyebrow">LIVE PREVIEW</span>
              <h2>Your MODE Kart</h2>
            </div>
            <span className="preview-badge">
              <span className="status-dot" aria-hidden="true" />
              INTERACTIVE 3D
            </span>
          </div>
          <KartViewer
            selections={selections}
            viewAngle={viewAngle}
            onViewAngleChange={setCurrentViewAngle}
          />
          <div className="preview-footer">
            <span>Drag to rotate <b>·</b> Scroll to zoom</span>
            <span className="current-view-angle">
              Azimuth {currentViewAngle?.azimuth ?? '—'}° · Elevation{' '}
              {currentViewAngle?.elevation ?? '—'}°
            </span>
            <span className="model-credit">54-PIECE MODEL</span>
          </div>
        </div>

        <aside className="controls" aria-labelledby="controls-title">
          <div className="controls-heading">
            <div>
              <span className="eyebrow">PERSONALIZE</span>
              <h2 id="controls-title">Choose your colors</h2>
            </div>
            <button
              className="reset-button"
              type="button"
              onClick={() => setSelections(DEFAULT_SELECTIONS)}
            >
              Reset
            </button>
          </div>

          <div className="color-groups">
            {PROPOSED_GROUPS.map((group, index) => {
              const selectedColor = COLOUR_LIST.find(
                (v) => v.id === selections[group.id],
              );

              return (
                <fieldset className="color-group" key={group.id}>
                  <legend>
                    <span className="group-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{group.label}</span>
                    <span className="selected-color">{selectedColor?.name}</span>
                    <button
                      className="group-view-button"
                      type="button"
                      aria-label={`View ${group.label} parts in model`}
                      onClick={() => setViewAngle({ ...group.viewAngle })}
                    >
                      View
                    </button>
                  </legend>
                  <div className="swatches">
                    {group.colours?.free.map((id) => {
                      const colour = getColour(id)!;
                      return (
                      <button
                        key={id}
                        aria-label={`${group.label}: ${colour.name}`}
                        aria-pressed={selections[group.id] === colour.id}
                        className="swatch"
                        style={{ '--swatch-color': colour.hex } as CSSProperties}
                        title={colour.name}
                        type="button"
                        onClick={() => selectColor(group.id, colour.id)}
                      >
                        <span className="swatch-check" aria-hidden="true">✓</span>
                      </button>
                    );
            })}
                  </div>
                </fieldset>
              )
            })}
          </div>

          <div className="export-card">
            <div className="export-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 16v4h14v-4" />
              </svg>
            </div>
            <div className="export-copy">
              <strong>Ready to take it further?</strong>
              <span>Save your build as a configuration file.</span>
            </div>
            <button
              className="download-button"
              type="button"
              onClick={() => downloadConfiguration(selections)}
            >
              <span>Save configuration</span>
              <span aria-hidden="true">↗</span>
            </button>
            <p className="export-note">JSON · VERSIONED FOR FUTURE BUILDS</p>
          </div>
        </aside>
      </section>

      <footer className="page-footer">
        <span>MODE KART WORKSHOP</span>
        <span>DESIGNED TO BE BUILT.</span>
      </footer>
    </main>
  )
}

export default App
