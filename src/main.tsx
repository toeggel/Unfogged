import React from "react";
import ReactDOM from "react-dom/client";
import { MapScreen } from "./map/MapScreen";
import "./styles.css";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(
  <React.StrictMode>
    <MapScreen />
  </React.StrictMode>,
);
