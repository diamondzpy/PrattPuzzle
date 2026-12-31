import { Navigate, Route, Routes } from "react-router-dom";
import { ThemeSwitch } from "./components/ThemeSwitch";
import { HomeScreen } from "./screens/HomeScreen";
import { HowToPlayScreen } from "./screens/HowToPlayScreen";
import { PuzzleScreen } from "./screens/PuzzleScreen";

export function App() {
  return (
    <>
      <ThemeSwitch />
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/how-to-play" element={<HowToPlayScreen />} />
        <Route path="/play" element={<PuzzleScreen />} />
        <Route path="/puzzles/*" element={<Navigate to="/play" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
