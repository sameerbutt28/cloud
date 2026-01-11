import { useEffect, useState } from "react";
import { API_BASE } from "../utils/api";
import "./Profile.css";

export default function Profile() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        // only creator should call this endpoint
        const res = await fetch(`${API_BASE}/api/posts/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setPosts(data);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  if (!user) {
    return <div className="profile-page">Not logged in.</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-title">
          <h2>Creator Profile</h2>
          <p>Manage your uploads and see engagement.</p>
        </div>

        <div className="profile-box">
          <div className="profile-row">
            <span>Name</span>
            <b>{user.name}</b>
          </div>
          <div className="profile-row">
            <span>Email</span>
            <b>{user.email}</b>
          </div>
          <div className="profile-row">
            <span>Role</span>
            <b className="badge">{user.role}</b>
          </div>
        </div>
      </div>

      <div className="profile-section">
        <h3>My Uploaded Posts</h3>

        {loading ? (
          <div className="muted">Loading your posts...</div>
        ) : posts.length === 0 ? (
          <div className="muted">No uploads yet. Upload something from Creator Dashboard.</div>
        ) : (
          <div className="post-grid">
            {posts.map((p) => (
              <div className="post-card" key={p._id}>
                <div className="post-top">
                  <div>
                    <div className="post-title">{p.title || "Untitled"}</div>
                    <div className="post-meta">
                      {p.location ? p.location : "No location"} •{" "}
                      {new Date(p.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <div className="post-stats">
                    <span>❤️ {p.likes?.length || 0}</span>
                    <span>💬 {p.comments?.length || 0}</span>
                  </div>
                </div>

                {p.mediaType === "image" ? (
                  <img
                    className="post-media"
                    src={`${API_BASE}${p.mediaUrl}`}
                    alt={p.title}
                  />
                ) : (
                  <video className="post-media" controls src={`${API_BASE}${p.mediaUrl}`} />
                )}

                {p.caption && <p className="post-caption">{p.caption}</p>}

                <div className="comments">
                  <div className="comments-title">Comments</div>

                  {p.comments?.length ? (
                    p.comments.map((c) => (
                      <div className="comment" key={c._id}>
                        <b>{c.userName}:</b> {c.text}
                      </div>
                    ))
                  ) : (
                    <div className="muted small">No comments yet.</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
