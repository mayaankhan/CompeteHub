import { Routes, Route } from "react-router-dom";
import Stage1Check from "./pages/Stage1Check.jsx";
import NotFound from "./pages/NotFound.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Stage1Check />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
