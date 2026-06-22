import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Overview from "./pages/Overview";
import Resources from "./pages/Resources";
import Features from "./pages/Features";
import FeatureDrilldown from "./pages/FeatureDrilldown";
import Stakeholders from "./pages/Stakeholders";
import Jira from "./pages/Jira";
import Timeline from "./pages/Timeline";
import Explorer from "./pages/Explorer";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Overview />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/features" element={<Features />} />
            <Route path="/features/:featureId" element={<FeatureDrilldown />} />
            <Route path="/stakeholders" element={<Stakeholders />} />
            <Route path="/jira" element={<Jira />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/explorer" element={<Explorer />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
