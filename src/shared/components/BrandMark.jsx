// Monograma de Prescript: la P con la pata cruzada del símbolo de receta (℞).
// Los colores salen del tema (.brand-mark-svg en index.css), así sigue la paleta de cada organización.
// Por debajo de 24 px se dibuja sin el trazo de acento y con líneas más gruesas para que se lea.
export function BrandMark({ className = "", label, size = 40, style }) {
  const isSmall = size < 24;
  const stroke = isSmall ? 8 : 5.5;
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };

  return (
    <svg
      {...a11y}
      className={`brand-mark-svg ${className}`.trim()}
      focusable="false"
      height={size}
      style={style}
      viewBox="0 0 64 64"
      width={size}
    >
      <rect className="brand-mark-bg" height="64" rx="12" width="64" />
      <path
        className="brand-mark-line"
        d="M22 50V14h11a10 10 0 0 1 0 20H22"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={stroke}
      />
      <path className="brand-mark-line" d="M30 34l16 18" fill="none" strokeLinecap="round" strokeWidth={stroke} />
      {isSmall ? null : (
        <path className="brand-mark-accent" d="M34.5 50l10.5-10" fill="none" strokeLinecap="round" strokeWidth="4" />
      )}
    </svg>
  );
}
