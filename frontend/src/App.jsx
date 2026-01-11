
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RoleSelect from "./pages/RoleSelect";
import Feed from "./pages/Feed";
import CreatorDashboard from "./pages/CreatorDashboard";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";

// import Upload from "./pages/Upload";
import "./App.css";

function AppContent() {
  const location = useLocation();

  // Routes where navbar/footer should NOT appear
  const noNavbarRoutes = ["/", "/login", "/register"];

  const hideNavbar = noNavbarRoutes.includes(location.pathname);

  return (
    <div className="app-container">
      {!hideNavbar && <Navbar />}
      <main className="content">
        <Routes>
          <Route path="/" element={<RoleSelect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/creator" element={<CreatorDashboard />} />
         <Route
  path="/profile"
  element={
    <ProtectedRoute role="creator">
      <Profile />
    </ProtectedRoute>
  }
/>


          {/* <Route path="/upload" element={<Upload />} /> */}
        </Routes>
      </main>
      {!hideNavbar && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;












// SIGNUP LOGIN WORKING CODE


// import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
// import Navbar from "./components/Navbar";
// import Footer from "./components/Footer";
// import Login from "./pages/Login";
// import Register from "./pages/Register";
// import RoleSelect from "./pages/RoleSelect";
// import Feed from "./pages/Feed";
// import CreatorDashboard from "./pages/CreatorDashboard";
// import Upload from "./pages/Upload";
// import "./App.css";

// function AppContent() {
//   const location = useLocation();

//   // Routes where navbar/footer should NOT appear
//   const noNavbarRoutes = ["/", "/login", "/register"];

//   const hideNavbar = noNavbarRoutes.includes(location.pathname);

//   return (
//     <div className="app-container">
//       {!hideNavbar && <Navbar />}
//       <main className="content">
//         <Routes>
          
//           <Route path="/" element={<RoleSelect />} />
//           <Route path="/login" element={<Login />} />
//           <Route path="/register" element={<Register />} />
//           <Route path="/feed" element={<Feed />} />
//           <Route path="/creator" element={<CreatorDashboard />} />
//           <Route path="/upload" element={<Upload />} />
//         </Routes>
//       </main>
//       {!hideNavbar && <Footer />}
//     </div>
//   );
// }

// function App() {
//   return (
//     <Router>
//       <AppContent />
//     </Router>
//   );
// }

// export default App;
  