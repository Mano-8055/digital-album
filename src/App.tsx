import { PredictiveArcCanvas } from "@designcodeio/threeui";
import { MengToSketchbookLandingPage } from "./shaders/landing-pages/LandingPages";
import "./shaders/threeui.css";

function App() {
  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative", overflow: "hidden" }}>
      <PredictiveArcCanvas
        mode="dark"
        speed={1}
        spacing={40}
        dotSize={2}
        archHeight={0.5}
        thickness={1}
        brightness={1}
        hue={0}
        saturation={1}
        style={{ width: "100%", height: "100%" }}
      />
      <div className="shader-frame" style={{ width: "100%", height: "100%", position: "absolute", inset: 0, zIndex: 10 }}>
        <MengToSketchbookLandingPage
          headingFont="instrument-serif"
          bodyFont="newsreader"
          headingWeight="400"
          bodyWeight="400"
          primaryColor="#2b2721"
          headingSize={30}
          bodySize={20}
          headingLetterSpacing={0.01}
        />
      </div>
    </div>
  );
}

export default App;