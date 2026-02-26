import axios from "axios";
import { useState } from "react";

const AdminCreateFaculty = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/admin/create-faculty",
        form,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      alert("Faculty account created");
      setForm({ name: "", email: "", password: "" });

    } catch {
      alert("Failed to create faculty");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Create Faculty</h3>

      <input
        name="name"
        placeholder="Faculty Name"
        onChange={handleChange}
        value={form.name}
        required
      />

      <input
        name="email"
        placeholder="Email"
        onChange={handleChange}
        value={form.email}
        required
      />

      <input
        type="password"
        name="password"
        placeholder="Password"
        onChange={handleChange}
        value={form.password}
        required
      />

      <button type="submit">Create Faculty</button>
    </form>
  );
};

export default AdminCreateFaculty;
