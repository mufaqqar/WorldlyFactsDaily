import { CHAMPION } from "./data";
import { displayFamily, palette } from "./theme";

export const PriceBar: React.FC<{ value: number }> = ({ value }) => {
  // Square-root scale keeps the smaller records readable next to Salvator Mundi.
  const fraction = Math.max(0.04, Math.sqrt(value / CHAMPION.price));

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 8,
          fontFamily: displayFamily,
          fontSize: 11,
          letterSpacing: 3.2,
          textTransform: "uppercase",
          color: palette.mutedDeep,
        }}
      >
        <span>Price scale vs #1</span>
        <span>{Math.round(fraction * 100)}%</span>
      </div>
      <div
        style={{
          height: 12,
          borderRadius: 999,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.14)",
          background: "rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            width: `${fraction * 100}%`,
            height: "100%",
            borderRadius: 999,
            background:
              "linear-gradient(90deg, #FFF3C4 0%, #F5C86A 52%, #C08B2C 100%)",
            boxShadow: "0 0 24px rgba(245,200,106,0.45)",
          }}
        />
      </div>
    </div>
  );
};
