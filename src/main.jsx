import * as React from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import MotionLayer from "./motion-layer.jsx";
import "./styles.css";
import "./japan-stories.css";
import "./legacy.js";

const motionRoot = document.getElementById("motion-root");

if (motionRoot) {
  createRoot(motionRoot).render(
    <StrictMode>
      <MotionConfig transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}>
        <MotionLayer />
      </MotionConfig>
    </StrictMode>,
  );
}
