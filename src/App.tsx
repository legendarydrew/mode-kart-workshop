import { useState, type CSSProperties } from "react";
import "./App.css";
import {
  COLOUR_LIST,
  DEFAULT_SELECTIONS,
  downloadConfiguration,
  getContrastTextColor,
  isPremiumColour,
  PROPOSED_GROUPS,
  type ColorSelections,
  type GroupViewAngle,
} from "./workshop/config";
import KartViewer from "./workshop/KartViewer.jsx";

function App() {
  const [selections, setSelections] =
    useState<ColorSelections>(DEFAULT_SELECTIONS);
  const [viewAngle, setViewAngle] = useState<GroupViewAngle | null>(null);
  const [currentViewAngle, setCurrentViewAngle] =
    useState<GroupViewAngle | null>(null);
  const [showPremium, setShowPremium] = useState<boolean>(true);

  const selectColor = (
    groupId: keyof ColorSelections,
    colorId: number | null,
  ) => {
    setSelections((current) => ({ ...current, [groupId]: colorId }));
  };

  const isSelected = (groupId: string, colourId: number | null): boolean => {
    return selections[groupId] === colourId;
  };

  const randomizeSelections = (): void => {
    let randomSelection: ColorSelections = {};
    PROPOSED_GROUPS.forEach((group) => {
      if (group.colours?.free) {
        const randomIndex = Math.floor(
          Math.random() * group.colours?.free.length,
        );
        randomSelection[group.id] = group.colours?.free[randomIndex];
      }
    });
    setSelections(randomSelection);
  };

  const togglePremium = (): void => {
    setShowPremium(!showPremium);
  };

  return (
    <main className="workshop">
      <header className="topbar">
        <a className="brand" href="#" aria-label="MODE Kart Workshop home">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          <span className="brand-name">MODE KART</span>
        </a>
      </header>

      <section className="configurator" aria-label="Kart configurator">
        <div className="preview-column">
          <KartViewer
            selections={selections}
            viewAngle={viewAngle}
            onViewAngleChange={setCurrentViewAngle}
          />
          <div className="preview-footer">
            <span>
              Drag to rotate <b>·</b> Scroll to zoom
            </span>
            <span className="current-view-angle">
              Azimuth {currentViewAngle?.azimuth ?? "—"}° · Elevation{" "}
              {currentViewAngle?.elevation ?? "—"}°
            </span>
          </div>
        </div>

        <aside className="controls" aria-labelledby="controls-title">
          <div className="controls-inner">
            <div className="controls-heading">
              <h2 id="controls-title">Choose your colours</h2>

              <button
                className="button small"
                type="button"
                onClick={() => togglePremium()}
              >
                Premium {showPremium ? "ON" : " OFF"}
              </button>

              <button
                className="button small"
                type="button"
                onClick={() => randomizeSelections()}
              >
                Random
              </button>

              <button
                className="button small"
                type="button"
                onClick={() => setSelections(DEFAULT_SELECTIONS)}
              >
                Reset
              </button>
            </div>

            <div className="colour-groups">
              {PROPOSED_GROUPS.map((group, index) => {
                const selectedColor = COLOUR_LIST.find(
                  (v) => v.id === selections[group.id],
                );

                return (
                  <fieldset className="colour-group" key={group.id}>
                    <legend>
                      <span className="group-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="brand-text">{group.label}</span>
                      <span className="selected-color">
                        {selectedColor && (
                          <>
                            {isPremiumColour(group.id, selectedColor?.id) && (
                              <span className="inline-block bg-green-700 text-white font-semibold px-1.5 mr-1">$</span>
                            )}
                            {selectedColor?.name}
                          </>
                        )}
                      </span>
                      <button
                        className="button small border"
                        type="button"
                        aria-label={`View ${group.label} parts in model`}
                        onClick={() => setViewAngle({ ...group.viewAngle })}
                      >
                        View
                      </button>
                    </legend>
                    <div className="swatches">
                      {COLOUR_LIST.filter(
                        ({ id }) =>
                          [
                            ...(group.colours?.free ?? []),
                            ...(group.colours?.premium ?? []),
                          ].includes(id) &&
                          (isPremiumColour(group.id, id) ? showPremium || isSelected(group.id, id) : true ||
                            isSelected(group.id, id)),
                      ).map((colour) => (
                        <button
                          key={colour.id}
                          aria-label={`${group.label}: ${colour.name}`}
                          aria-pressed={isSelected(group.id, colour.id)}
                          className={
                            colour.id === null
                              ? "swatch swatch--default"
                              : "swatch"
                          }
                          style={
                            colour.hex
                              ? ({
                                  "--swatch-color": colour.hex,
                                  "--swatch-check-colour": getContrastTextColor(
                                    colour.hex,
                                  ),
                                } as CSSProperties)
                              : undefined
                          }
                          title={
                            colour.name +
                            (isPremiumColour(group.id, colour.id)
                              ? " [Premium]"
                              : "")
                          }
                          type="button"
                          onClick={() => selectColor(group.id, colour.id)}
                        >
                          {isSelected(group.id, colour.id) ? (
                            <span className="swatch-check" aria-hidden="true">
                              ✓
                            </span>
                          ) : (
                            isPremiumColour(group.id, colour.id) && (
                              <span className="swatch-premium">$</span>
                            )
                          )}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>

            <div className="controls-footer">
              <button
                className="button"
                type="button"
                onClick={() => downloadConfiguration(selections)}
              >
                <span>Save configuration</span>
              </button>
            </div>
          </div>
        </aside>
      </section>

      <footer className="page-footer">
        Copyright &copy; Drew Maughan (SilentMode).
        <br />
        Developed by Perfect Zero Labs, built with the help of Copilot.
      </footer>
    </main>
  );
}

export default App;
