import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div className="min-h-screen bg-background flex items-center justify-center"><h1 className="text-4xl font-display text-primary">USAP</h1></div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
