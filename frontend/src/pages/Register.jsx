import "./Register.css";

export default function Register() {
  return (
    <div className="register-container">
      <h2>Register</h2>
      <form>
        <input type="text" placeholder="Name" required />
        <input type="email" placeholder="Email" required />
        <input type="password" placeholder="Password" required />
        <select>
          <option value="creator">Creator</option>
          <option value="consumer">Consumer</option>
        </select>
        <button type="submit">Sign Up</button>
      </form>
    </div>
  );
}
