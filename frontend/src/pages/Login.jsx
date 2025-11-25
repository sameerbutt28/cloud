import "./Login.css";

export default function Login() {
  return (
    <div className="login-container">
      <h2>Login</h2>
      <form>
        <input type="email" placeholder="Email" required />
        <input type="password" placeholder="Password" required />
        <select>
          <option value="creator">Creator</option>
          <option value="consumer">Consumer</option>
        </select>
        <button type="submit">Login</button>
      </form>
    </div>
  );
}
