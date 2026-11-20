// React Bits–style "Shiny Text": a light sweep moves across the text.
export default function ShinyText({ text, children, className = "", speed = 3 }) {
  return (
    <span className={`shiny-text ${className}`} style={{ animationDuration: `${speed}s` }}>
      {children ?? text}
    </span>
  );
}
