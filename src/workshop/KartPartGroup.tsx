import type { CSSProperties } from "react";
import {
  isPremiumColour,
  COLOUR_LIST,
  getContrastTextColor,
  type PartGroup,
  type GroupViewAngle,
} from "./config";

interface Props {
  index: number;
  group: PartGroup;
  selectedColourId: number | null;
  showPremium: boolean;
  onView: (view: GroupViewAngle) => void;
  onSelect: (colourId: number | null) => void;
}

export const KartPartGroup: React.FC<Props> = ({
  index,
  group,
  showPremium,
  selectedColourId,
  onSelect,
  onView,
}) => {
  const colour = COLOUR_LIST.find((v) => v.id === selectedColourId);

  const isSelected = (colourId: number | null): boolean => {
    return selectedColourId === colourId;
  };

  const shouldShowSwatch = (colourId: number | null): boolean => {
    return (
      [
        ...(group.colours?.free ?? []),
        ...(group.colours?.premium ?? []),
      ].includes(colourId) &&
      (isPremiumColour(group.id, colourId)
        ? showPremium || isSelected(colourId)
        : true || isSelected(colourId))
    );
  };

  return (
    <fieldset className="colour-group" key={group.id}>
      <legend>
        <span className="group-number">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="brand-text">{group.label}</span>
        <span className="selected-colour">
          {colour && (
            <>
              {isPremiumColour(group.id, colour?.id) && (
                <span className="inline-block bg-green-700 text-white font-semibold px-1.5 mr-1">
                  $
                </span>
              )}
              {colour?.name}
            </>
          )}
        </span>
        <button
          className="button small border"
          type="button"
          aria-label={`View ${group.label} parts in model`}
          onClick={() => onView({ ...group.viewAngle })}
        >
          View
        </button>
      </legend>
      <div className="swatches">
        {COLOUR_LIST.filter(({ id }) => shouldShowSwatch(id)).map((colour) => (
            <button
              key={colour.id}
              aria-label={`${group.label}: ${colour.name}`}
              aria-pressed={isSelected(colour.id)}
            className={colour.id === null ? "swatch swatch--default" : "swatch"}
              style={
                colour.hex
                  ? ({
                      "--swatch-color": colour.hex,
                      "--swatch-check-colour": getContrastTextColor(colour.hex),
                    } as CSSProperties)
                  : undefined
              }
              title={
                colour.name +
                (isPremiumColour(group.id, colour.id) ? " [Premium]" : "")
              }
              type="button"
              onClick={() => onSelect(colour.id)}
            >
              {isSelected(colour.id) ? (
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
};
