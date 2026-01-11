import { useEffect, useMemo, useState } from "react";
import { API_BASE } from "../utils/api";
import "./Feed.css";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchLocation, setSearchLocation] = useState(""); // ✅ new
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchPosts = async () => {
    try {
      setError("");
      setLoading(true);

      const res = await fetch(`${API_BASE}/api/posts`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to load posts");
        return;
      }

      setPosts(data);
    } catch (e) {
      setError("Failed to load posts. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line
  }, []);

  // ✅ filter posts by location (case-insensitive)
  const filteredPosts = useMemo(() => {
    const q = searchLocation.trim().toLowerCase();
    if (!q) return posts;

    return posts.filter((p) => (p.location || "").toLowerCase().includes(q));
  }, [posts, searchLocation]);

  // ✅ Like toggle
  const handleLike = async (postId) => {
    try {
      const res = await fetch(`${API_BASE}/api/posts/${postId}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) return alert(data.message || "Like failed");

      // update local state likes count
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, likes: Array(data.likesCount).fill("x") } : p
        )
      );
    } catch {
      alert("Like failed");
    }
  };

  // ✅ Comment
  const handleComment = async (postId, text) => {
    try {
      const res = await fetch(`${API_BASE}/api/posts/${postId}/comment`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();
      if (!res.ok) return alert(data.message || "Comment failed");

      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? { ...p, comments: data } : p))
      );
    } catch {
      alert("Comment failed");
    }
  };

  return (
    <div className="feed-wrap">
      <div className="feed-top">
        <h1 className="feed-title">Feed</h1>

        {/* ✅ Search bar by location */}
        <div className="feed-search">
          <input
            type="text"
            placeholder="Search by location "
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
          />
          <button onClick={() => setSearchLocation("")}>Clear</button>
        </div>
      </div>

      {loading && <p className="feed-info">Loading posts...</p>}
      {error && <p className="feed-error">{error}</p>}

      {!loading && !error && (
        <div className="feed-list">
          {filteredPosts.length === 0 ? (
            <p className="feed-info">No posts found for that location.</p>
          ) : (
            filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onLike={handleLike}
                onComment={handleComment}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function PostCard({ post, onLike, onComment }) {
  const [commentText, setCommentText] = useState("");

  const likesCount = Array.isArray(post.likes) ? post.likes.length : (post.likesCount || 0);

  const submitComment = (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    onComment(post._id, text);
    setCommentText("");
  };

  const mediaSrc = `${API_BASE}${post.mediaUrl}`;

  return (
    <div className="post-card">
      <div className="post-head">
        <div>
          <div className="post-title">{post.title || "Untitled"}</div>
          <div className="post-meta">
            by {post.creator?.name || "Unknown"} • {post.location || "No location"}
          </div>
        </div>

        <button className="like-btn" onClick={() => onLike(post._id)}>
          ❤️ Like ({likesCount})
        </button>
      </div>

      {post.mediaType === "video" ? (
        <video className="post-media" controls src={mediaSrc} />
      ) : (
        <img className="post-media" src={mediaSrc} alt={post.title} />
      )}

      {post.caption && <p className="post-caption">{post.caption}</p>}

      <div className="comments">
        <div className="comments-title">Comments</div>

        {post.comments?.length ? (
          post.comments.map((c, idx) => (
            <div className="comment" key={idx}>
              <b>{c.userName}:</b> {c.text}
            </div>
          ))
        ) : (
          <div className="no-comments">No comments yet</div>
        )}

        <form className="comment-box" onSubmit={submitComment}>
          <input
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment..."
          />
          <button type="submit">Post</button>
        </form>
      </div>
    </div>
  );
}
