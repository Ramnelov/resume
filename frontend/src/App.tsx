import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";

import { ThemeProvider } from "./components/theme-provider";
import { Home } from "./pages/Home";
import { Edit } from "./pages/Edit";

export function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/edit" element={<Edit />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
