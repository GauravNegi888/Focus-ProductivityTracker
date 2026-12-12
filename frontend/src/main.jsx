import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import { ProductivityProvider } from "./context/ProductivityContext";

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ProductivityProvider>
      <App />
    </ProductivityProvider>
  </React.StrictMode>
);
