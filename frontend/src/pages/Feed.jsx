import { useEffect, useMemo, useState } from "react";
import { API_BASE, fetchPosts } from "../utils/api"; // ✅ Use our new fetchPosts
import "./Feed.css";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLocation, setSearchLocation] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const loadPosts = async () => {
    try {
      setError("");
      setLoading(true);
      
      // ✅ Use the new fetchPosts function that fixes URLs
      const data = await fetchPosts(token);
      setPosts(data);
      
    } catch (e) {
      console.error('Error loading posts:', e);
      setError("Failed to load posts. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // ✅ Image error handler for extra safety
  const handleImageError = (e, post) => {
    console.log('Image failed to load:', e.target.src);
    
    // Try to fix the URL on the fly
    const blobName = post.blobName;
    if (blobName) {
      const sasToken = '?sp=rcwdl&st=2026-01-12T16:18:14Z&se=2026-01-15T00:33:14Z&spr=https&sv=2024-11-04&sr=c&sig=hUVW8lvnr3c5PCjEfKhCPMBCkrlwJULNBhqlCG%2Brad0%3D';
      const fixedUrl = `https://sameer1768228960.blob.core.windows.net/media/${blobName}${sasToken}`;
      e.target.src = fixedUrl;
      console.log('Retrying with fixed URL:', fixedUrl);
    }
  };

  const filteredPosts = useMemo(() => {
    const q = searchLocation.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) => (p.location || "").toLowerCase().includes(q));
  }, [posts, searchLocation]);

  const handleLike = async (postId) => {
    try {
      const res = await fetch(`${API_BASE}/posts/${postId}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) return alert(data.message || "Like failed");

      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, likes: Array(data.likesCount).fill("x") } : p
        )
      );
    } catch {
      alert("Like failed");
    }
  };

  const handleComment = async (postId, text) => {
    try {
      const res = await fetch(`${API_BASE}/posts/${postId}/comment`, {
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
        <div className="feed-search">
          <input
            type="text"
            placeholder="Search by location"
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
            <p className="feed-info">
              {searchLocation ? "No posts found for that location." : "No posts available."}
            </p>
          ) : (
            filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onLike={handleLike}
                onComment={handleComment}
                onImageError={handleImageError}
              />
            ))
          )}
        </div>
      )}
      
      {/* ✅ Debug info (remove in production) */}
      {posts.length > 0 && (
        <div style={{marginTop: '20px', fontSize: '12px', color: '#666'}}>
          Loaded {posts.length} posts. First image URL: {posts[0]?.mediaUrl?.substring(0, 80)}...
        </div>
      )}
    </div>
  );
}

function PostCard({ post, onLike, onComment, onImageError }) {
  const [commentText, setCommentText] = useState("");
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const likesCount = Array.isArray(post.likes) ? post.likes.length : (post.likesCount || 0);

  const submitComment = (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    onComment(post._id, text);
    setCommentText("");
  };

  const handleImgLoad = () => {
    setImgLoaded(true);
    setImgError(false);
  };

  const handleImgErr = (e) => {
    setImgError(true);
    if (onImageError) onImageError(e, post);
  };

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

      {/* ✅ Improved image loading with error handling */}
      {post.mediaType === "video" ? (
        <video className="post-media" controls src={post.mediaUrl} />
      ) : (
        <div className="post-media-container">
          {!imgLoaded && !imgError && <div className="image-loading">Loading image...</div>}
          {imgError && <div className="image-error">⚠️ Failed to load image</div>}
          <img 
            className="post-media" 
            src={post.mediaUrl} 
            alt={post.title}
            onLoad={handleImgLoad}
            onError={handleImgErr}
            style={{ display: imgLoaded && !imgError ? 'block' : 'none' }}
          />
        </div>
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