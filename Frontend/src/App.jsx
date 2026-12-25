import { Route, Routes } from "react-router-dom";
import NotFound from "./pages/NotFound.jsx";

const App = () => (
  <Routes>
    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default App;
