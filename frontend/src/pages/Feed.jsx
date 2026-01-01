import { useState } from "react";
import "./Feed.css";

export default function Feed() {
  const initialPosts = [
    {
      id: 1,
      title: "Sunset View",
      caption: "Beautiful sunset today 🌅",
      image: "https://images.unsplash.com/photo-1501973801540-537f08ccae7b",
      likes: 0,
      liked: false,
      comments: []
    },
    {
      id: 2,
      title: "Coffee Time",
      caption: "Morning vibes ☕",
      image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93",
      likes: 0,
      liked: false,
      comments: []
    }
  ];

  const [posts, setPosts] = useState(initialPosts);

  // LIKE BUTTON HANDLER
  const handleLike = (id) => {
    setPosts(
      posts.map((post) =>
        post.id === id
          ? {
              ...post,
              likes: post.liked ? post.likes - 1 : post.likes + 1,
              liked: !post.liked,
            }
          : post
      )
    );
  };

  // COMMENT HANDLER
  const handleComment = (id, commentText) => {
    if (!commentText.trim()) return;

    setPosts(
      posts.map((post) =>
        post.id === id
          ? {
              ...post,
              comments: [...post.comments, commentText],
            }
          : post
      )
    );
  };

  return (
    <div className="feed-container">
      <h2 className="feed-title">Explore</h2>

      <div className="feed-grid">
        {posts.map((post) => (
          <FeedCard
            key={post.id}
            post={post}
            onLike={() => handleLike(post.id)}
            onComment={(text) => handleComment(post.id, text)}
          />
        ))}
      </div>
    </div>
  );
}

// FEED CARD COMPONENT
function FeedCard({ post, onLike, onComment }) {
  const [commentInput, setCommentInput] = useState("");

  return (
    <div className="feed-card">
      <img src={post.image} alt={post.title} className="feed-img" />

      <div className="feed-info">
        <h3>{post.title}</h3>
        <p>{post.caption}</p>

        {/* LIKE BUTTON */}
        <button
          className={`like-btn ${post.liked ? "liked" : ""}`}
          onClick={onLike}
        >
          ❤️ {post.likes}
        </button>

        {/* COMMENT SECTION */}
        <div className="comment-section">
          <input
            type="text"
            placeholder="Write a comment..."
            className="comment-input"
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
          />
          <button
            className="comment-btn"
            onClick={() => {
              onComment(commentInput);
              setCommentInput("");
            }}
          >
            Comment
          </button>
        </div>

        {/* SHOW COMMENTS */}
        <div className="comments-list">
          {post.comments.map((c, index) => (
            <p key={index} className="comment">
              💬 {c}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
