  export default function AppContent() {
  const location = useLocation();

  // ✅ ADD THIS: Auto-fix broken image URLs on page load
  useEffect(() => {
    const fixBrokenImageUrls = () => {
      document.querySelectorAll('img').forEach(img => {
        const src = img.src;
        // Fix the concatenated URL issue
        if (src.includes('fncloudmedia1768229424.azurewebsites.net/apihttps://')) {
          const fixedUrl = src.replace('https://fncloudmedia1768229424.azurewebsites.net/api', '');
          img.src = fixedUrl;
          console.log('Auto-fixed image URL:', fixedUrl);
        }
      });
    };

    // Run on initial load
    fixBrokenImageUrls();
    
    // Run every 2 seconds to catch dynamically loaded images
    const interval = setInterval(fixBrokenImageUrls, 2000);
    
    return () => clearInterval(interval);
  }, [location.pathname]); // Re-run when route changes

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
        </Routes>
      </main>
      {!hideNavbar && <Footer />}
    </div>
  );
}