import "./Feed.css";

export default function Feed() {
  const posts = [
    { id: 1, title: "Sunset View", caption: "Beautiful sunset today 🌅" },
    { id: 2, title: "Coffee Time", caption: "Morning vibes ☕" },
  ];

  return (
    <div className="feed-container">
      <h2>Photo Feed</h2>
      <div className="feed-grid">
        {posts.map((post) => (
          <div key={post.id} className="feed-item">
            <img src="https://via.placeholder.com/300" alt={post.title} />
            <h3>{post.title}</h3>
            <p>{post.caption}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
