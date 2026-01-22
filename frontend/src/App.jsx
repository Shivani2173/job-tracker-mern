import { useState, useEffect } from "react";
import "./App.css";

function App() {
  // =========================
  // AUTH STATE
  // =========================
  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  // =========================
  // APPLICATION STATE
  // =========================
  const [applications, setApplications] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    company: "",
    role: "",
    status: "",
    date: "",
  });

  // =========================
  // LOGIN STATE (SEPARATE)
  // =========================
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // =========================
  // UI STATE
  // =========================
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // FETCH APPLICATIONS (ONLY WHEN LOGGED IN)
  // =========================
  useEffect(() => {
    if (!token) return;

    setLoading(true);
    setError("");

    fetch("http://localhost:5000/api/applications", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch applications");
        }
        return res.json();
      })
      .then((data) => {
        setApplications(data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token]);

  // =========================
  // LOGIN
  // =========================
  async function handleLogin(e) {
    e.preventDefault();

    try {
      const res = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(loginData),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.token);
      setToken(data.token);
      setLoginData({ email: "", password: "" });
    } catch (err) {
      alert(err.message);
    }
  }

  // =========================
  // LOGOUT
  // =========================
  function handleLogout() {
    localStorage.removeItem("token");
    setToken("");
    setApplications([]);
  }

  // =========================
  // CREATE / UPDATE APPLICATION
  // =========================
  function handleSubmit(e) {
    e.preventDefault();

    if (
      !formData.company ||
      !formData.role ||
      !formData.status ||
      !formData.date
    ) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true);
    setError("");

    const url = editingId
      ? `http://localhost:5000/api/applications/${editingId}`
      : "http://localhost:5000/api/applications";

    const method = editingId ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(formData),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to save application");
        }
        return res.json();
      })
      .then((savedApplication) => {
        if (editingId) {
          setApplications(
            applications.map((app) =>
              app._id === savedApplication._id
                ? savedApplication
                : app
            )
          );
          setEditingId(null);
        } else {
          setApplications([...applications, savedApplication]);
        }

        setFormData({
          company: "",
          role: "",
          status: "",
          date: "",
        });
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }

  // =========================
  // DELETE APPLICATION
  // =========================
  function handleDelete(id) {
    if (!window.confirm("Delete this application?")) return;

    setLoading(true);
    setError("");

    fetch(`http://localhost:5000/api/applications/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to delete application");
        }
        return res.json();
      })
      .then(() => {
        setApplications(
          applications.filter((app) => app._id !== id)
        );
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }

  // =========================
  // EDIT MODE
  // =========================
  function handleEdit(app) {
    setFormData({
      company: app.company,
      role: app.role,
      status: app.status,
      date: app.date,
    });

    setEditingId(app._id);
  }

  // =========================
  // UI
  // =========================
  return (
    <div className="container">
      <h1>Job Application Tracker</h1>
      <p>Manage and track all your job applications.</p>

      {/* LOGIN */}
      {!token && (
        <section>
          <h2>Login</h2>

          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              value={loginData.email}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  email: e.target.value,
                })
              }
            />

            <input
              type="password"
              placeholder="Password"
              value={loginData.password}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  password: e.target.value,
                })
              }
            />

            <button>Login</button>
          </form>
        </section>
      )}

      {/* LOGGED IN UI */}
      {token && (
        <>
          <button onClick={handleLogout}>Logout</button>

          <section>
            <h2>
              {editingId
                ? "Edit Application"
                : "Add Application"}
            </h2>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Company"
                value={formData.company}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    company: e.target.value,
                  })
                }
              />

              <input
                type="text"
                placeholder="Role"
                value={formData.role}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    role: e.target.value,
                  })
                }
              />

              <input
                type="text"
                placeholder="Status"
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value,
                  })
                }
              />

              <input
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    date: e.target.value,
                  })
                }
              />

              <button type="submit" disabled={loading}>
                {loading
                  ? "Saving..."
                  : editingId
                  ? "Update Application"
                  : "Add Application"}
              </button>
            </form>
          </section>

          <section>
            <h2>My Applications</h2>

            {loading && <p>Loading...</p>}
            {error && (
              <p style={{ color: "red" }}>{error}</p>
            )}

            {!loading && applications.length === 0 && (
              <p>No applications added yet.</p>
            )}

            {applications.map((app) => (
              <div
                key={app._id}
                className="application-card"
              >
                <h3>{app.company}</h3>
                <p>
                  <strong>Role:</strong> {app.role}
                </p>
                <p>
                  <strong>Status:</strong> {app.status}
                </p>
                <p>
                  <strong>Date:</strong> {app.date}
                </p>

                <button onClick={() => handleEdit(app)}>
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(app._id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}

export default App;
