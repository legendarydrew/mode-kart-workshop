import { useState } from "react";
import "./App.css";
import {
  DEFAULT_SELECTIONS,
  downloadConfiguration,
  PROPOSED_GROUPS,
  type ColorSelections,
  type GroupViewAngle,
} from "./workshop/config";
import KartViewer from "./workshop/KartViewer.jsx";
import { KartPartGroup } from "./workshop/KartPartGroup.js";

function App() {
  const [selections, setSelections] =
    useState<ColorSelections>(DEFAULT_SELECTIONS);
  const [viewAngle, setViewAngle] = useState<GroupViewAngle | null>(null);
  const [currentViewAngle, setCurrentViewAngle] =
    useState<GroupViewAngle | null>(null);
  const [showPremium, setShowPremium] = useState<boolean>(true);

  const selectColor = (
    groupId: keyof ColorSelections,
    colorId: number | null
  ) => {
    setSelections((current) => ({ ...current, [groupId]: colorId }));
  };

  const randomizeSelections = (): void => {
    let randomSelection: ColorSelections = {};
    PROPOSED_GROUPS.forEach((group) => {
      if (group.colours?.free) {
        const randomIndex = Math.floor(
          Math.random() * group.colours?.free.length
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
          <img
            className="brand-mark"
            src="../src/assets/flag-slant.svg"
            alt=""
          />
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
              {PROPOSED_GROUPS.map((group, index) => (
                <KartPartGroup
                  key={group.id}
                  group={group}
                  index={index}
                  showPremium={showPremium}
                  selectedColourId={selections[group.id]}
                  onSelect={(id) => selectColor(group.id, id)}
                  onView={setViewAngle}
                />
              ))}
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
