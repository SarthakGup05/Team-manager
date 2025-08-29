import "./App.css";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Layout from "./Layout/Layout"; // adjust path

function App() {
  return (
    <Routes>
      {/* Wrap all pages inside Layout */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        {/* add more pages later */}
        {/* <Route path="/about" element={<About />} /> */}
      </Route>
    </Routes>
  );
}

export default App;
