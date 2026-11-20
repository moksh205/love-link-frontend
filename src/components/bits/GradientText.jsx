// React Bits–style "Gradient Text": slowly moving pink → fuchsia → lavender gradient fill.
export default function GradientText({ children, className = "", speed = 6 }) {
  return (
    <span className={`gradient-text ${className}`} style={{ animationDuration: `${speed}s` }}>
      {children}
    </span>
  );
}
