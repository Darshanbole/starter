import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ResuscitationTracker from "./pages/ResuscitationTracker";
import { Toaster } from "@/components/ui/toaster";

function App() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <>
        <Routes>
          <Route path="/" element={<ResuscitationTracker />} />
        </Routes>
        <Toaster />
      </>
    </Suspense>
  );
}

export default App;
