import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Users,
  UserPlus,
  Trash2,
  RefreshCw
} from "lucide-react";

import api from "../services/api";

function TeamMembers({ project, onBack }) {

  const [members, setMembers] = useState([]);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // GET PROJECT MEMBERS

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/projects/${project.id}/members`
      );

      setMembers(
        Array.isArray(response.data) ? response.data : []
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to fetch team members."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [project.id]);

  // ADD MEMBER

  const handleAddMember = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Please enter an email address.");
      return;
    }

    try {
      setAdding(true);
      setError("");
      setSuccess("");

      await api.post(
        `/projects/${project.id}/members`,
        {
          email: email.trim(),
          role
        }
      );

      setEmail("");
      setRole("MEMBER");

      setSuccess("Team member added successfully.");

      await fetchMembers();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to add team member."
      );
    } finally {
      setAdding(false);
    }
  };

  // UPDATE ROLE

  const handleRoleChange = async (userId, newRole) => {
    try {
      setError("");
      setSuccess("");

      await api.put(
        `/projects/${project.id}/members/${userId}`,
        {
          role: newRole
        }
      );

      setSuccess("Member role updated successfully.");

      await fetchMembers();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update member role."
      );
    }
  };

  // REMOVE MEMBER

  const handleRemoveMember = async (userId) => {

    const confirmed = window.confirm(
      "Are you sure you want to remove this member?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(
        `/projects/${project.id}/members/${userId}`
      );

      setSuccess("Member removed successfully.");

      await fetchMembers();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to remove member."
      );
    }
  };

  return (

    <section className="dashboard-content">

      {/* HEADER */}

      <button
        className="view-btn"
        onClick={onBack}
      >
        <ArrowLeft size={17} />
        Back to Project
      </button>

      <div className="welcome-row" style={{ marginTop: "25px" }}>

        <div>
          <h1>Team Members</h1>

          <p>
            Manage the team working on {project.name}.
          </p>
        </div>

        <div className="project-icon purple">
          <Users size={24} />
        </div>

      </div>

      {/* ADD MEMBER */}

      <div className="stat-card" style={{ marginBottom: "25px" }}>

        <h2>Add Team Member</h2>

        <p>
          The user must already have an AgileFlow account.
        </p>

        <form
          onSubmit={handleAddMember}
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginTop: "20px"
          }}
        >

          <input
            type="email"
            placeholder="Enter registered email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{
              flex: "1",
              minWidth: "220px",
              padding: "12px",
              border: "1px solid #ddd",
              borderRadius: "8px"
            }}
          />

          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            style={{
              padding: "12px",
              border: "1px solid #ddd",
              borderRadius: "8px"
            }}
          >
            <option value="MEMBER">Member</option>
            <option value="ADMIN">Admin</option>
          </select>

          <button
            type="submit"
            className="primary-btn"
            disabled={adding}
          >
            <UserPlus size={17} />

            {adding ? "Adding..." : "Add Member"}
          </button>

        </form>

      </div>

      {/* MESSAGES */}

      {error && (
        <p style={{ color: "red", marginBottom: "15px" }}>
          {error}
        </p>
      )}

      {success && (
        <p style={{ color: "green", marginBottom: "15px" }}>
          {success}
        </p>
      )}

      {/* MEMBERS LIST */}

      <div className="section-header">

        <div>
          <h2>Project Team</h2>

          <p>
            {members.length} team members
          </p>
        </div>

        <button
          className="view-btn"
          onClick={fetchMembers}
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

      {loading ? (

        <p>Loading team members...</p>

      ) : members.length === 0 ? (

        <div className="stat-card">
          <Users size={35} />

          <h3>No team members yet</h3>

          <p>
            Add your first member using their registered email address.
          </p>
        </div>

      ) : (

        <div className="projects-grid">

          {members.map(member => (

            <div className="project-card" key={member.id}>

              <div className="project-card-top">

                <div className="project-icon purple">
                  <Users size={21} />
                </div>

                <span className="project-status">
                  {member.role}
                </span>

              </div>

              <h3>{member.user?.name}</h3>

              <p>{member.user?.email}</p>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "20px",
                  flexWrap: "wrap"
                }}
              >

                <select
                  value={member.role}
                  onChange={e =>
                    handleRoleChange(
                      member.userId,
                      e.target.value
                    )
                  }
                  style={{
                    flex: 1,
                    padding: "9px",
                    borderRadius: "7px",
                    border: "1px solid #ddd"
                  }}
                >
                  <option value="MEMBER">Member</option>
                  <option value="ADMIN">Admin</option>
                </select>

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() =>
                    handleRemoveMember(member.userId)
                  }
                  title="Remove member"
                >
                  <Trash2 size={16} />
                </button>

              </div>

            </div>

          ))}

        </div>

      )}

    </section>

  );
}

export default TeamMembers;