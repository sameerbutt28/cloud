import { useState } from "react";
import CreatorPostCard from "../components/CreatorPostCard";
import "./CreatorDashboard.css";

export default function CreatorDashboard() {
  const [posts, setPosts] = useState([]); // Later fetch from backend
  const [formData, setFormData] = useState({
    title: "",
    caption: "",
    location: "",
    people: "",
    file: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "file") {
      setFormData({ ...formData, file: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleUpload = (e) => {
    e.preventDefault();
    // Here you will call backend API to upload post
    console.log("Uploading post:", formData);
    // For demo, add locally
    setPosts([...posts, { ...formData, id: posts.length + 1 }]);
    setFormData({ title: "", caption: "", location: "", people: "", file: null });
  };

  return (
    <div className="creator-dashboard">
      <h2>Creator Dashboard</h2>
      
      <div className="upload-section">
        <h3>Upload New Post</h3>
        <form onSubmit={handleUpload}>
          <input type="text" name="title" placeholder="Title" value={formData.title} onChange={handleChange} required />
          <input type="text" name="caption" placeholder="Caption" value={formData.caption} onChange={handleChange} />
          <input type="text" name="location" placeholder="Location" value={formData.location} onChange={handleChange} />
          {/* <input type="text" name="people" placeholder="People" value={formData.people} onChange={handleChange} />n */}
          <input type="file" name="file" onChange={handleChange} required />
          <button type="submit">Upload</button>
        </form>
      </div>

      <div className="my-posts">
        <h3>My Posts</h3>
        {posts.length === 0 ? (
          <p>No posts uploaded yet</p>
        ) : (
          posts.map((post) => <CreatorPostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
