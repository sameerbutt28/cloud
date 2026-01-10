import { useEffect, useState } from "react";
import { API_BASE } from "../utils/api";
import "./Feed.css";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState({}); // {postId: "text"}

  const token = localStorage.getItem("token");

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/posts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setPosts(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line
  }, []);

  const likePost = async (id) => {
    await fetch(`${API_BASE}/api/posts/${id}/like`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchPosts();
  };

  const addComment = async (id) => {
    const text = (commentText[id] || "").trim();
    if (!text) return;

    await fetch(`${API_BASE}/api/posts/${id}/comment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text }),
    });

    setCommentText((p) => ({ ...p, [id]: "" }));
    fetchPosts();
  };

  if (loading) return <div className="feed-wrap">Loading feed...</div>;

  return (
    <div className="feed-wrap">
      <h2 className="feed-title">Feed</h2>

      <div className="feed-list">
        {posts.map((p) => (
          <div className="post-card" key={p._id}>
            <div className="post-head">
              <div>
                <div className="post-title">{p.title || "Untitled"}</div>
                <div className="post-meta">
                  by <b>{p.creator?.name || "Creator"}</b>
                  {p.location ? ` • ${p.location}` : ""}
                </div>
              </div>
              <button className="like-btn" onClick={() => likePost(p._id)}>
                ❤️ Like ({p.likes?.length || 0})
              </button>
            </div>

            {p.mediaType === "image" ? (
              <img className="post-media" src={`${API_BASE}${p.mediaUrl}`} alt={p.title} />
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
                <div className="no-comments">No comments yet</div>
              )}

              <div className="comment-box">
                <input
                  value={commentText[p._id] || ""}
                  onChange={(e) => setCommentText((prev) => ({ ...prev, [p._id]: e.target.value }))}
                  placeholder="Write a comment..."
                />
                <button onClick={() => addComment(p._id)}>Post</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
