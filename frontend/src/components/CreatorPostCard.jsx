import "./CreatorPostCard.css";

export default function CreatorPostCard({ post }) {
  return (
    <div className="creator-post-card">
      {post.file && <img src={URL.createObjectURL(post.file)} alt={post.title} />}
      <h4>{post.title}</h4>
      <p>{post.caption}</p>
      <p><b>Location:</b> {post.location}</p>
      <p><b>People:</b> {post.people}</p>
      <p><b>Likes:</b> 0 | <b>Comments:</b> 0</p>
    </div>
  );
}
