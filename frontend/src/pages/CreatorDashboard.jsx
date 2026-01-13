import { useEffect, useState } from "react";
import { API_BASE } from "../utils/api";
import "./CreatorDashboard.css";

export default function CreatorDashboard() {
  const [form, setForm] = useState({ title: "", caption: "", location: "" });
  const [media, setMedia] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const [locationQuery, setLocationQuery] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  useEffect(() => {
    setLocationQuery(form.location || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const q = locationQuery.trim();
    setForm((prev) => ({ ...prev, location: locationQuery }));

    if (!q || q.length < 3) {
      setLocationSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const t = setTimeout(async () => {
      try {
        setIsSearchingLocation(true);
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(q)}`;
        const res = await fetch(url, { headers: { Accept: "application/json" } });
        const data = await res.json();

        const suggestions = (data || []).map((item) => ({
          label: item.display_name,
          lat: item.lat,
          lon: item.lon,
        }));

        setLocationSuggestions(suggestions);
        setShowSuggestions(true);
      } catch {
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
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token) return setStatus("You are not logged in.");
    if (user.role !== "creator") return setStatus("Only creators can upload.");

    try {
      setLoading(true);

      // 1) Get upload SAS URL
      const sasRes = await fetch(`${API_BASE}/upload-url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: media.name,
          contentType: media.type || "application/octet-stream",
        }),
      });

      const sasData = await sasRes.json().catch(() => ({}));
      if (!sasRes.ok) return setStatus(sasData.message || "Failed to get upload URL");

      const { uploadUrl, blobName } = sasData;
      if (!uploadUrl || !blobName) return setStatus("upload-url missing uploadUrl/blobName");

      // 2) Upload directly to Azure Blob using PUT
      // IMPORTANT: Use x-ms-blob-content-type to store correct type, and avoid SAS mismatch
      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "x-ms-blob-type": "BlockBlob",
          "x-ms-blob-content-type": media.type || "application/octet-stream",
        },
        body: media,
      });

      if (!putRes.ok) {
        const txt = await putRes.text().catch(() => "");
        return setStatus(`Blob upload failed (PUT) ${putRes.status}: ${txt}`);
      }

      // 3) Commit metadata to MongoDB
      const commitRes = await fetch(`${API_BASE}/posts/commit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          blobName,
          title: form.title,
          caption: form.caption,
          location: form.location,
          mediaType: media.type || "application/octet-stream",
        }),
      });

      const commitData = await commitRes.json().catch(() => ({}));
      if (!commitRes.ok) return setStatus(commitData.message || "Failed to save post");

      setStatus("✅ Uploaded successfully!");
      setForm({ title: "", caption: "", location: "" });
      setLocationQuery("");
      setMedia(null);
    } catch (err) {
      setStatus("Upload failed. Check backend + Storage CORS.");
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
          <input name="title" value={form.title} onChange={handleChange} placeholder="Title..." />

          <label>Caption</label>
          <textarea
            name="caption"
            value={form.caption}
            onChange={handleChange}
            placeholder="Write a caption..."
            rows={3}
          />

          <label>Location</label>
          <div className="location-wrap">
            <input
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="Start typing..."
              onFocus={() => locationSuggestions.length > 0 && setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            />

            {isSearchingLocation && <div className="location-loading">Searching…</div>}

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

          <div className="location-hint">Tip: choose a suggestion to save the full location name.</div>

          <button type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Upload"}
          </button>
        </form>
      </div>
    </div>
  );
}
