import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { useTweak } from "react-tweaker";

function Card() {
  const [radius] = useTweak("radius", 12, { min: 0, max: 48, unit: "px", group: "Card" });
  const [padding] = useTweak("padding", 24, { group: "Card" });
  const [bg, setBg] = useTweak("background", "#fef3c7", { group: "Card" });
  const [shadow] = useTweak("shadow", true, { group: "Card" });
  const [opacity] = useTweak("opacity", 0.9, { group: "Card" });
  const [align] = useTweak("align", "left", { options: ["left", "center", "right"], group: "Text" });
  const [title] = useTweak("title", "Hello, tweaker", { group: "Text" });
  return (
    <div style={{ borderRadius: radius, padding, background: bg, opacity, textAlign: align, width: 320,
      boxShadow: shadow ? "0 8px 24px rgba(0,0,0,.15)" : "none", fontFamily: "system-ui" }}>
      <h2 style={{ margin: 0 }}>{title}</h2>
      <p>Drag the panel by its header. Use ↺ to reset a changed row.</p>
      <button onClick={() => setBg("#dbeafe")}>setBg from code</button>
    </div>
  );
}

function App() {
  const [show, setShow] = useState(true);
  return (
    <div style={{ padding: 40 }}>
      <button onClick={() => setShow((s) => !s)}>{show ? "Unmount" : "Mount"} card</button>
      <div style={{ marginTop: 20 }}>{show && <Card />}</div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
