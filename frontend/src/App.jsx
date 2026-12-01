import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Bell,
  Settings,
  Plus,
  Search,
  MoreHorizontal,
  Clock,
  CheckCircle2,
  CircleDashed,
  AlertCircle,
  ArrowUpRight,
  X,
  Pencil,
  Trash2,
  LogOut,
  ArrowLeft
} from "lucide-react";

import Auth from "./components/Auth";
import UserStories from "./components/UserStories";
import Notifications from "./components/Notifications";
import TeamMembers from "./components/TeamMembers";

import api from "./services/api";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const [projectData, setProjectData] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");

  const [user, setUser] = useState(null);

  const [unreadNotificationCount, setUnreadNotificationCount] =
    useState(0);

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);

  const [projectForm, setProjectForm] = useState({
    name: "",
    description: ""
  });

  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    status: "ACTIVE"
  });

  const [projectError, setProjectError] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  // ----------------------------------
  // CHECK AUTHENTICATION
  // ----------------------------------

  useEffect(() => {
    const checkAuthentication = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/profile");

        setUser(response.data);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Authentication error:", error);

        localStorage.removeItem("token");
        setIsAuthenticated(false);
      } finally {
        setAuthLoading(false);
      }
    };

    checkAuthentication();
  }, []);

  // ----------------------------------
  // FETCH PROJECTS
  // ----------------------------------

  const fetchProjects = async () => {
    try {
      setDataLoading(true);
      setDataError("");

      const response = await api.get("/projects");

      setProjectData(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      console.error("Project loading error:", error);

      setDataError(
        error.response?.data?.message ||
        "Failed to load projects."
      );
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchProjects();
    }
  }, [isAuthenticated]);

  // ----------------------------------
  // FETCH NOTIFICATION COUNT
  // ----------------------------------

  const fetchUnreadNotificationCount = async () => {
    try {
      const response = await api.get("/notifications");

      const notifications = Array.isArray(response.data)
        ? response.data
        : [];

      setUnreadNotificationCount(
        notifications.filter(item => !item.isRead).length
      );
    } catch (error) {
      console.error("Notification error:", error);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    fetchUnreadNotificationCount();

    const interval = setInterval(
      fetchUnreadNotificationCount,
      30000
    );

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // ----------------------------------
  // LOGIN
  // ----------------------------------

  const handleLogin = async () => {
    try {
      const response = await api.get("/auth/profile");

      setUser(response.data);
      setIsAuthenticated(true);
      setActivePage("dashboard");
    } catch (error) {
      console.error(error);
    }
  };

  // ----------------------------------
  // LOGOUT
  // ----------------------------------

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    localStorage.removeItem("token");

    setUser(null);
    setIsAuthenticated(false);
    setProjectData([]);
    setSelectedProject(null);
    setActivePage("dashboard");
  };

  // ----------------------------------
  // CREATE PROJECT
  // ----------------------------------

  const openProjectModal = () => {
    setProjectForm({
      name: "",
      description: ""
    });

    setProjectError("");
    setShowProjectModal(true);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();

    if (!projectForm.name.trim()) {
      setProjectError("Project name is required");
      return;
    }

    try {
      setCreatingProject(true);
      setProjectError("");

      await api.post("/projects", {
        name: projectForm.name.trim(),
        description: projectForm.description.trim()
      });

      await fetchProjects();

      setShowProjectModal(false);

      setProjectForm({
        name: "",
        description: ""
      });
    } catch (error) {
      setProjectError(
        error.response?.data?.message ||
        "Failed to create project."
      );
    } finally {
      setCreatingProject(false);
    }
  };

  // ----------------------------------
  // EDIT PROJECT
  // ----------------------------------

  const handleEditClick = (project) => {
    setEditingProject(project);

    setEditForm({
      name: project.name,
      description: project.description || "",
      status: project.status || "ACTIVE"
    });

    setActiveMenuId(null);
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();

    if (!editForm.name.trim()) {
      setProjectError("Project name is required");
      return;
    }

    try {
      setSavingEdit(true);
      setProjectError("");

      await api.put(`/projects/${editingProject.id}`, {
        name: editForm.name.trim(),
        description: editForm.description.trim(),
        status: editForm.status
      });

      await fetchProjects();

      setEditingProject(null);
    } catch (error) {
      setProjectError(
        error.response?.data?.message ||
        "Failed to update project."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // ----------------------------------
  // DELETE PROJECT
  // ----------------------------------

  const handleDeleteProject = async (projectId) => {
    const confirmed = window.confirm(
      "Delete this project and its associated stories and tasks?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/projects/${projectId}`);

      setActiveMenuId(null);

      if (selectedProject?.id === projectId) {
        setSelectedProject(null);
      }

      await fetchProjects();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to delete project."
      );
    }
  };

  // ----------------------------------
  // LOADING
  // ----------------------------------

  if (authLoading) {
    return (
      <h2 style={{ textAlign: "center", marginTop: "100px" }}>
        Loading AgileFlow...
      </h2>
    );
  }

  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} />;
  }

  // ----------------------------------
  // PREPARE TASK DATA
  // ----------------------------------

  const allTasks = projectData.flatMap(project =>
    (project.userStories || []).flatMap(story =>
      (story.tasks || []).map(task => ({
        ...task,
        projectName: project.name,
        storyTitle: story.title
      }))
    )
  );

  const completedTasks = allTasks.filter(
    task => task.status === "DONE"
  ).length;

  const pendingTasks = allTasks.length - completedTasks;

  const myTasks = allTasks.filter(
    task => task.assignedTo === user?.id
  );
  // ----------------------------------
  // PREPARE PROJECT DATA
  // ----------------------------------

  const projects = projectData.map((project, index) => {
    const tasks = (project.userStories || []).flatMap(
      story => story.tasks || []
    );

    const completed = tasks.filter(
      task => task.status === "DONE"
    ).length;

    const progress = tasks.length
      ? Math.round((completed / tasks.length) * 100)
      : 0;

    return {
      ...project,
      progress,
      tasks: tasks.length,
      color: ["purple", "blue", "green"][index % 3]
    };
  });

  // GLOBAL SEARCH: projects, task titles, and related story/project names
  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(normalizedSearch) ||
    (project.description || "").toLowerCase().includes(normalizedSearch)
  );

  const filteredTasks = allTasks.filter(task =>
    (task.title || "").toLowerCase().includes(normalizedSearch) ||
    (task.projectName || "").toLowerCase().includes(normalizedSearch) ||
    (task.storyTitle || "").toLowerCase().includes(normalizedSearch)
  );

  // ----------------------------------
  // SIDEBAR NAVIGATION
  // ----------------------------------

  const navigationItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard
    },
    {
      id: "projects",
      label: "Projects",
      icon: FolderKanban
    },
    {
      id: "tasks",
      label: "My Tasks",
      icon: CheckSquare
    },
    {
      id: "team",
      label: "Team Members",
      icon: Users
    }
  ];

  const preferenceItems = [
    {
      id: "notifications",
      label: "Notifications",
      icon: Bell
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings
    }
  ];

  // ----------------------------------
  // MAIN PAGE
  // ----------------------------------

  return (
    <div className="app-container">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div
          className="logo"
          onClick={() => {
            setSelectedProject(null);
            setActivePage("dashboard");
          }}
          style={{ cursor: "pointer" }}
        >
          <div className="logo-icon">
            <FolderKanban size={23} />
          </div>

          <span>AgileFlow</span>
        </div>

        <div className="menu-label">
          WORKSPACE
        </div>

        <nav>
          {navigationItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${
                  activePage === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedProject(null);
                  setActivePage(item.id);
                }}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="menu-label settings-label">
          PREFERENCES
        </div>

        <nav>
          {preferenceItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${
                  activePage === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedProject(null);
                  setActivePage(item.id);
                }}
              >
                <Icon size={19} />

                {item.label}

                {item.id === "notifications" &&
                  unreadNotificationCount > 0 && (
                    <span className="sidebar-notification-count">
                      {unreadNotificationCount}
                    </span>
                  )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <div className="profile">
            <div className="avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <h4>{user?.name || "User"}</h4>
              <p>{user?.email || "AgileFlow Member"}</p>
            </div>
          </div>

          <button
            type="button"
            className="nav-item"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            Logout
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOPBAR */}

        <header className="topbar">

          <div>
            <h2>
              {selectedProject
                ? selectedProject.name
                : navigationItems.find(
                    item => item.id === activePage
                  )?.label ||
                  preferenceItems.find(
                    item => item.id === activePage
                  )?.label}
            </h2>

            <p>
              Welcome back, {user?.name || "User"}!
            </p>
          </div>

          <div className="header-actions">

            <div className="search-box">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search projects and tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search projects and tasks"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  title="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="notification-btn"
              onClick={() => setActivePage("notifications")}
            >
              <Bell size={20} />

              {unreadNotificationCount > 0 && (
                <span className="notification-count-badge">
                  {unreadNotificationCount > 9
                    ? "9+"
                    : unreadNotificationCount}
                </span>
              )}
            </button>

            <div className="header-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

          </div>

        </header>

        {/* DASHBOARD */}

        {activePage === "dashboard" && !selectedProject && (

          <section className="dashboard-content">

            <div className="welcome-row">

              <div>
                <h1>Overview</h1>
                <p>
                  Track your team's progress and productivity.
                </p>
              </div>

              <button
                className="primary-btn"
                onClick={openProjectModal}
              >
                <Plus size={18} />
                Create Project
              </button>

            </div>

            {/* STATISTICS */}

            <div className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Projects</span>
                  <FolderKanban className="stat-purple" />
                </div>

                <h2>{projectData.length}</h2>
                <p>Active projects</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Tasks</span>
                  <CheckSquare className="stat-blue" />
                </div>

                <h2>{allTasks.length}</h2>
                <p>Across all projects</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Completed Tasks</span>
                  <CheckCircle2 className="stat-green" />
                </div>

                <h2>{completedTasks}</h2>
                <p>Tasks completed</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Pending Tasks</span>
                  <Clock className="stat-orange" />
                </div>

                <h2>{pendingTasks}</h2>
                <p>Tasks remaining</p>
              </div>

            </div>

            {/* RECENT PROJECTS */}

            <div className="section-header">

              <div>
                <h2>Recent Projects</h2>
                <p>Monitor your ongoing projects</p>
              </div>

              <button
                className="view-btn"
                onClick={() => setActivePage("projects")}
              >
                View All
                <ArrowUpRight size={16} />
              </button>

            </div>

            {dataLoading && <p>Loading projects...</p>}

            {dataError && (
              <p style={{ color: "red" }}>{dataError}</p>
            )}

            {!dataLoading && !dataError && (

              <div className="projects-grid">

                {filteredProjects.length === 0 ? (
                  <p>{normalizedSearch ? "No matching projects found." : "No projects found. Create your first project!"}</p>
                ) : (
                  filteredProjects.slice(0, 3).map(project => (

                    <ProjectCard
                      key={project.id}
                      project={project}
                      onOpen={() => {
                        setSelectedProject(project);
                        setActivePage("project");
                      }}
                      onEdit={() => handleEditClick(project)}
                      onDelete={() =>
                        handleDeleteProject(project.id)
                      }
                      activeMenuId={activeMenuId}
                      setActiveMenuId={setActiveMenuId}
                    />

                  ))
                )}

              </div>
            )}

            {/* RECENT TASKS */}

            <div className="section-header task-heading">

              <div>
                <h2>Recent Tasks</h2>
                <p>Keep track of your team's latest activities</p>
              </div>

              <button
                className="view-btn"
                onClick={() => setActivePage("tasks")}
              >
                View All
                <ArrowUpRight size={16} />
              </button>

            </div>

            <TaskTable tasks={(normalizedSearch ? filteredTasks : allTasks).slice(0, 4)} />

          </section>
        )}

        {/* PROJECTS PAGE */}

        {activePage === "projects" && !selectedProject && (

          <section className="dashboard-content">

            <div className="welcome-row">
              <div>
                <h1>All Projects</h1>
                <p>Manage all your workspace projects.</p>
              </div>

              <button
                className="primary-btn"
                onClick={openProjectModal}
              >
                <Plus size={18} />
                Create Project
              </button>
            </div>

            {dataLoading ? (
              <p>Loading projects...</p>
            ) : filteredProjects.length === 0 ? (
              <p>{normalizedSearch ? "No matching projects found." : "No projects available."}</p>
            ) : (

              <div className="projects-grid">

                {filteredProjects.map(project => (

                  <ProjectCard
                    key={project.id}
                    project={project}
                    onOpen={() => {
                      setSelectedProject(project);
                      setActivePage("project");
                    }}
                    onEdit={() => handleEditClick(project)}
                    onDelete={() =>
                      handleDeleteProject(project.id)
                    }
                    activeMenuId={activeMenuId}
                    setActiveMenuId={setActiveMenuId}
                  />

                ))}

              </div>
            )}

          </section>
        )}

        {/* SELECTED PROJECT PAGE */}

        {selectedProject && activePage === "project" && (

          <UserStories
            project={selectedProject}
            onBack={() => {
              setSelectedProject(null);
              setActivePage("projects");
            }}
            onManageTeam={() => setActivePage("projectTeam")}
          />

        )}

        {/* PROJECT TEAM PAGE */}

        {selectedProject && activePage === "projectTeam" && (

          <TeamMembers
            project={selectedProject}
            onBack={() => setActivePage("project")}
          />

        )}

        {/* MY TASKS PAGE */}

        {activePage === "tasks" && !selectedProject && (

          <section className="dashboard-content">

            <div className="welcome-row">
              <div>
                <h1>My Tasks</h1>
                <p>Tasks assigned to your account.</p>
              </div>
            </div>

            {myTasks.filter(task =>
              (task.title || "").toLowerCase().includes(normalizedSearch) ||
              (task.projectName || "").toLowerCase().includes(normalizedSearch) ||
              (task.storyTitle || "").toLowerCase().includes(normalizedSearch)
            ).length === 0 ? (
              <p>{normalizedSearch ? "No matching tasks found." : "No tasks are currently assigned to you."}</p>
            ) : (
              <TaskTable tasks={myTasks.filter(task =>
                (task.title || "").toLowerCase().includes(normalizedSearch) ||
                (task.projectName || "").toLowerCase().includes(normalizedSearch) ||
                (task.storyTitle || "").toLowerCase().includes(normalizedSearch)
              )} />
            )}

          </section>
        )}

        {/* TEAM MEMBERS PAGE */}

        {activePage === "team" && !selectedProject && (

          <section className="dashboard-content">

            <div className="welcome-row">
              <div>
                <h1>Team Members</h1>
                <p>Select a project to manage its members.</p>
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <p>{normalizedSearch ? "No matching projects found." : "Create a project before adding team members."}</p>
            ) : (

              <div className="projects-grid">

                {filteredProjects.map(project => (

                  <div className="project-card" key={project.id}>

                    <div className="project-icon purple">
                      <Users size={21} />
                    </div>

                    <h3>{project.name}</h3>

                    <p>
                      Manage the members of this project.
                    </p>

                    <button
                      className="primary-btn"
                      onClick={() => {
                        setSelectedProject(project);
                        setActivePage("projectTeam");
                      }}
                    >
                      Manage Team
                    </button>

                  </div>

                ))}

              </div>
            )}

          </section>
        )}

        {/* NOTIFICATIONS PAGE */}

        {activePage === "notifications" && (

          <Notifications
            onBack={() => {
              setActivePage("dashboard");
              fetchUnreadNotificationCount();
            }}
          />

        )}

        {/* SETTINGS PAGE */}

        {activePage === "settings" && (

          <section className="dashboard-content">

            <div className="welcome-row">
              <div>
                <h1>Settings</h1>
                <p>Manage your account information.</p>
              </div>
            </div>

            <div className="stat-card">

              <h3>Profile Information</h3>

              <p>
                <strong>Name:</strong> {user?.name}
              </p>

              <p>
                <strong>Email:</strong> {user?.email}
              </p>

              <p>
                <strong>Role:</strong> {user?.role}
              </p>

              <button
                className="primary-btn"
                onClick={handleLogout}
                style={{ marginTop: "20px" }}
              >
                <LogOut size={17} />
                Logout
              </button>

            </div>

          </section>

        )}

      </main>

      {/* CREATE PROJECT MODAL */}

      {showProjectModal && (

        <div className="modal-overlay">

          <div className="project-modal">

            <div className="modal-header">

              <div>
                <h2>Create New Project</h2>
                <p>Add a new project to your workspace.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowProjectModal(false)}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleCreateProject}>

              <label>Project Name</label>

              <input
                type="text"
                value={projectForm.name}
                onChange={e =>
                  setProjectForm({
                    ...projectForm,
                    name: e.target.value
                  })
                }
                placeholder="Enter project name"
                required
              />

              <label>Description</label>

              <textarea
                value={projectForm.description}
                onChange={e =>
                  setProjectForm({
                    ...projectForm,
                    description: e.target.value
                  })
                }
                placeholder="Enter project description"
              />

              {projectError && (
                <p className="project-error">{projectError}</p>
              )}

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowProjectModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={creatingProject}
                >
                  {creatingProject ? "Creating..." : "Create Project"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* EDIT PROJECT MODAL */}

      {editingProject && (

        <div className="modal-overlay">

          <div className="project-modal">

            <div className="modal-header">

              <div>
                <h2>Edit Project</h2>
                <p>Update project information.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setEditingProject(null)}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleUpdateProject}>

              <label>Project Name</label>

              <input
                value={editForm.name}
                onChange={e =>
                  setEditForm({
                    ...editForm,
                    name: e.target.value
                  })
                }
                required
              />

              <label>Description</label>

              <textarea
                value={editForm.description}
                onChange={e =>
                  setEditForm({
                    ...editForm,
                    description: e.target.value
                  })
                }
              />

              <label>Status</label>

              <select
                value={editForm.status}
                onChange={e =>
                  setEditForm({
                    ...editForm,
                    status: e.target.value
                  })
                }
              >
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
                <option value="ON_HOLD">On Hold</option>
              </select>

              {projectError && (
                <p className="project-error">{projectError}</p>
              )}

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setEditingProject(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={savingEdit}
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}


// ======================================
// PROJECT CARD COMPONENT
// ======================================

function ProjectCard({
  project,
  onOpen,
  onEdit,
  onDelete,
  activeMenuId,
  setActiveMenuId
}) {
  return (
    <div
      className="project-card"
      onClick={onOpen}
      style={{ cursor: "pointer" }}
    >

      <div className="project-card-top">

        <div className={`project-icon ${project.color}`}>
          <FolderKanban size={21} />
        </div>

        <div className="project-menu-container">

          <button
            type="button"
            className="project-menu-btn"
            onClick={e => {
              e.stopPropagation();

              setActiveMenuId(
                activeMenuId === project.id ? null : project.id
              );
            }}
          >
            <MoreHorizontal size={21} />
          </button>

          {activeMenuId === project.id && (

            <div className="project-dropdown">

              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onEdit();
                }}
              >
                <Pencil size={15} />
                Edit Project
              </button>

              <button
                type="button"
                className="delete-option"
                onClick={e => {
                  e.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 size={15} />
                Delete Project
              </button>

            </div>

          )}

        </div>

      </div>

      <h3>{project.name}</h3>

      <p>
        {project.description || "No description available"}
      </p>

      <div className="progress-info">
        <span>Progress</span>
        <strong>{project.progress}%</strong>
      </div>

      <div className="progress-bar">
        <div
          className={`progress-fill ${project.color}`}
          style={{ width: `${project.progress}%` }}
        />
      </div>

      <div className="project-footer">
        <span>{project.tasks} tasks</span>

        <span className="project-status">
          {project.status}
        </span>
      </div>

    </div>
  );
}


// ======================================
// TASK TABLE COMPONENT
// ======================================

function TaskTable({ tasks }) {
  return (
    <div className="task-table">

      <div className="task-table-header">
        <span>TASK NAME</span>
        <span>PROJECT</span>
        <span>PRIORITY</span>
        <span>STATUS</span>
      </div>

      {tasks.length === 0 ? (

        <div className="task-row">
          No tasks available.
        </div>

      ) : (

        tasks.map(task => (

          <div className="task-row" key={task.id}>

            <div className="task-name">

              {task.status === "DONE" ? (
                <CheckCircle2 size={18} />
              ) : (
                <CircleDashed size={18} />
              )}

              {task.title}

            </div>

            <span>{task.projectName}</span>

            <span className={`priority ${(task.priority || "medium").toLowerCase()}`}>

              {task.priority === "URGENT" && (
                <AlertCircle size={14} />
              )}

              {task.priority}

            </span>

            <span
              className={`task-status ${
                task.status === "DONE"
                  ? "completed"
                  : task.status === "IN_PROGRESS"
                    ? "in-progress"
                    : "to-do"
              }`}
            >
              {task.status === "DONE"
                ? "Completed"
                : task.status === "IN_PROGRESS"
                  ? "In Progress"
                  : "To Do"}
            </span>

          </div>

        ))

      )}

    </div>
  );
}

export default App;