import { useState } from "react";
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

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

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
      setMedia(null);
      // (Optional) you can navigate to feed after upload
      // navigate("/feed");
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
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g., Birmingham"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Upload"}
          </button>
        </form>
      </div>
    </div>
  );
}
