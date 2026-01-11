import { useEffect, useState } from "react";
import { API_BASE } from "../utils/api";
import "./CreatorDashboard.css";

export default function CreatorDashboard() {
  const [form, setForm] = useState({
    title: "",
    caption: "",
    location: "",
  });

  const [media, setMedia] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // Location search states
  const [locationQuery, setLocationQuery] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Keep input query synced with saved location (optional but nice)
  useEffect(() => {
    setLocationQuery(form.location);
  }, []); // run once on mount

  // Debounced location search (OpenStreetMap Nominatim)
  useEffect(() => {
    const q = locationQuery.trim();

    // If user is editing the saved location manually
    setForm((prev) => ({ ...prev, location: locationQuery }));

    if (!q || q.length < 3) {
      setLocationSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const t = setTimeout(async () => {
      try {
        setIsSearchingLocation(true);

        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(
          q
        )}`;

        const res = await fetch(url, {
          headers: {
            Accept: "application/json",
          },
        });

        const data = await res.json();

        const suggestions = (data || []).map((item) => ({
          label: item.display_name,
          lat: item.lat,
          lon: item.lon,
        }));

        setLocationSuggestions(suggestions);
        setShowSuggestions(true);
      } catch (e) {
        setLocationSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setIsSearchingLocation(false);
      }
    }, 450);

    return () => clearTimeout(t);
  }, [locationQuery]);

  const handleUpload = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!media) return setStatus("Please select an image/video.");

    const token = localStorage.getItem("token");
    if (!token) return setStatus("You are not logged in.");

    const fd = new FormData();
    fd.append("media", media);
    fd.append("title", form.title);
    fd.append("caption", form.caption);
    fd.append("location", form.location);

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/posts`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus(data.message || "Upload failed");
        return;
      }

      setStatus("✅ Uploaded successfully!");
      setForm({ title: "", caption: "", location: "" });
      setLocationQuery("");
      setLocationSuggestions([]);
      setShowSuggestions(false);
      setMedia(null);
    } catch (err) {
      setStatus("Upload failed. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="creator-page">
      <div className="creator-card">
        <h2>Creator Dashboard</h2>
        <p className="sub">Upload your photo/video with metadata.</p>

        {status && <div className="status">{status}</div>}

        <form className="creator-form" onSubmit={handleUpload}>
          <label>Media (Image/Video)</label>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setMedia(e.target.files?.[0] || null)}
          />

          <label>Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Title..."
          />

          <label>Caption</label>
          <textarea
            name="caption"
            value={form.caption}
            onChange={handleChange}
            placeholder="Write a caption..."
            rows={3}
          />

          {/* ✅ Location with autocomplete */}
          <label>Location</label>
          <div className="location-wrap">
            <input
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="Start typing "
              onFocus={() => {
                if (locationSuggestions.length > 0) setShowSuggestions(true);
              }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            />

            {isSearchingLocation && (
              <div className="location-loading">Searching…</div>
            )}

            {showSuggestions && locationSuggestions.length > 0 && (
              <div className="location-dropdown">
                {locationSuggestions.map((s, idx) => (
                  <button
                    type="button"
                    key={idx}
                    className="location-item"
                    onClick={() => {
                      setLocationQuery(s.label);
                      setForm((prev) => ({ ...prev, location: s.label }));
                      setShowSuggestions(false);
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="location-hint">
            Tip: choose a suggestion to save the full location name.
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Upload"}
          </button>
        </form>
      </div>
    </div>
  );
}
