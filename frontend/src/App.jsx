import { Routes, Route } from "react-router-dom";
import Stage1Check from "./pages/Stage1Check.jsx";
import Stage2Preview, { AuthPreview } from "./pages/Stage2Preview.jsx";
import NotFound from "./pages/NotFound.jsx";
import StudentLayout from "./layouts/StudentLayout.jsx";
import OrganizerLayout from "./layouts/OrganizerLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Stage1Check />} />

      {/* TEMPORARY preview routes - removed in Stage 3 */}
      <Route path="/preview/student" element={<StudentLayout />}>
        <Route index element={<Stage2Preview />} />
      </Route>
      <Route path="/preview/organizer" element={<OrganizerLayout />}>
        <Route index element={<Stage2Preview />} />
      </Route>
      <Route path="/preview/admin" element={<AdminLayout />}>
        <Route index element={<Stage2Preview />} />
      </Route>
      <Route path="/preview/auth" element={<AuthLayout />}>
        <Route index element={<AuthPreview />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
