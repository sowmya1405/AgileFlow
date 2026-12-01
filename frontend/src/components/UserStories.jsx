import { useEffect, useState } from "react";
import {
  Plus,
  ArrowLeft,
  Pencil,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  Calendar,
  Users
} from "lucide-react";

import api from "../services/api";
function UserStories({ project, onBack, onManageTeam }) {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showStoryModal, setShowStoryModal] = useState(false);
  const [editingStory, setEditingStory] = useState(null);

  const [expandedStory, setExpandedStory] = useState(null);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedStory, setSelectedStory] = useState(null);

  const [storyForm, setStoryForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    status: "TODO"
  });

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    status: "TODO",
    dueDate: ""
  });

  // Fetch user stories
  const fetchStories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/stories/${project.id}`);
      setStories(response.data);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load user stories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStories();
  }, [project.id]);

  // Story functions
  const openCreateStory = () => {
    setEditingStory(null);

    setStoryForm({
      title: "",
      description: "",
      priority: "MEDIUM",
      status: "TODO"
    });

    setShowStoryModal(true);
  };

  const openEditStory = (story) => {
    setEditingStory(story);

    setStoryForm({
      title: story.title,
      description: story.description || "",
      priority: story.priority,
      status: story.status
    });

    setShowStoryModal(true);
  };

  const handleStorySubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...storyForm,
        title: storyForm.title.trim(),
        description: storyForm.description.trim()
      };

      if (editingStory) {
        await api.put(
          `/stories/${project.id}/${editingStory.id}`,
          data
        );
      } else {
        await api.post(`/stories/${project.id}`, data);
      }

      setShowStoryModal(false);
      await fetchStories();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save user story."
      );
    }
  };

  const handleDeleteStory = async (storyId) => {
    const confirmed = window.confirm(
      "Delete this user story and all its tasks?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/stories/${project.id}/${storyId}`);
      await fetchStories();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete user story."
      );
    }
  };

  // Task functions
  const openCreateTask = (story) => {
    setSelectedStory(story);
    setEditingTask(null);

    setTaskForm({
      title: "",
      description: "",
      priority: "MEDIUM",
      status: "TODO",
      dueDate: ""
    });

    setShowTaskModal(true);
  };

  const openEditTask = (story, task) => {
    setSelectedStory(story);
    setEditingTask(task);

    setTaskForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate
        ? task.dueDate.substring(0, 10)
        : ""
    });

    setShowTaskModal(true);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        priority: taskForm.priority,
        status: taskForm.status,
        dueDate: taskForm.dueDate
          ? new Date(
              `${taskForm.dueDate}T00:00:00`
            ).toISOString()
          : null
      };

      if (editingTask) {
        await api.put(
          `/tasks/${selectedStory.id}/${editingTask.id}`,
          data
        );
      } else {
        await api.post(
          `/tasks/${selectedStory.id}`,
          data
        );
      }

      setShowTaskModal(false);
      setEditingTask(null);

      await fetchStories();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save task."
      );
    }
  };

  const handleDeleteTask = async (storyId, taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/tasks/${storyId}/${taskId}`);
      await fetchStories();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete task."
      );
    }
  };

  return (
    <section className="dashboard-content">

  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "12px"
    }}
  >

    <button className="view-btn" onClick={onBack}>
      <ArrowLeft size={17} />
      Back to Projects
    </button>

    <button
      className="primary-btn"
      onClick={onManageTeam}
    >
      <Users size={17} />
      Manage Team
    </button>

  </div>

      <div className="welcome-row" style={{ marginTop: "25px" }}>
  <div>
    <h1>{project.name}</h1>
    <p>Manage user stories and tasks for this project.</p>
  </div>

  <button className="primary-btn" onClick={openCreateStory}>
    <Plus size={18} />
    Create User Story
  </button>
</div>

      {error && (
        <p className="project-error">{error}</p>
      )}

      {loading ? (
        <p>Loading user stories...</p>
      ) : stories.length === 0 ? (
        <p>No user stories found. Create your first story!</p>
      ) : (

        <div className="projects-grid">

          {stories.map((story) => (

            <div className="project-card" key={story.id}>

              <div className="project-card-top">

                <span className="project-status">
                  {story.status}
                </span>

                <div className="story-actions">

                  <button
                    type="button"
                    onClick={() => openEditStory(story)}
                    title="Edit story"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    className="story-delete"
                    onClick={() => handleDeleteStory(story.id)}
                    title="Delete story"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

              </div>

              <h3>{story.title}</h3>

              <p>
                {story.description || "No description available"}
              </p>

              <div className="project-footer">
                <span>Priority: {story.priority}</span>
                <span>{(story.tasks || []).length} Tasks</span>
              </div>

              <button
                className="view-btn"
                style={{ marginTop: "15px" }}
                onClick={() =>
                  setExpandedStory(
                    expandedStory === story.id ? null : story.id
                  )
                }
              >
                {expandedStory === story.id
                  ? "Hide Tasks"
                  : "View Tasks"}

                {expandedStory === story.id
                  ? <ChevronUp size={16} />
                  : <ChevronDown size={16} />}
              </button>

              {expandedStory === story.id && (

                <div className="task-management">

                  <button
                    className="primary-btn"
                    style={{ margin: "15px 0" }}
                    onClick={() => openCreateTask(story)}
                  >
                    <Plus size={16} />
                    Add Task
                  </button>

                  {(story.tasks || []).length === 0 ? (

                    <p>No tasks added yet.</p>

                  ) : (

                    story.tasks.map((task) => (

                      <div
                        className="task-item"
                        key={task.id}
                      >

                        <div>
                          <h4>{task.title}</h4>

                          <p>
                            {task.description || "No description"}
                          </p>

                          <span>
                            {task.status} | {task.priority}
                          </span>

                          {task.dueDate && (
                            <p>
                              <Calendar size={13} />
                              {" "}
                              {new Date(
                                task.dueDate
                              ).toLocaleDateString()}
                            </p>
                          )}
                        </div>

                        <div className="story-actions">

                          <button
                            type="button"
                            onClick={() =>
                              openEditTask(story, task)
                            }
                            title="Edit task"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className="story-delete"
                            onClick={() =>
                              handleDeleteTask(story.id, task.id)
                            }
                            title="Delete task"
                          >
                            <Trash2 size={15} />
                          </button>

                        </div>

                      </div>

                    ))

                  )}

                </div>

              )}

            </div>

          ))}

        </div>

      )}

      {/* Story Modal */}
      {showStoryModal && (

        <div className="modal-overlay">

          <div className="project-modal">

            <div className="modal-header">
              <h2>
                {editingStory
                  ? "Edit User Story"
                  : "Create User Story"}
              </h2>

              <button
                className="modal-close"
                onClick={() => setShowStoryModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleStorySubmit}>

              <label>Story Title</label>

              <input
                value={storyForm.title}
                onChange={(e) =>
                  setStoryForm({
                    ...storyForm,
                    title: e.target.value
                  })
                }
                required
              />

              <label>Description</label>

              <textarea
                value={storyForm.description}
                onChange={(e) =>
                  setStoryForm({
                    ...storyForm,
                    description: e.target.value
                  })
                }
              />

              <label>Priority</label>

              <select
                value={storyForm.priority}
                onChange={(e) =>
                  setStoryForm({
                    ...storyForm,
                    priority: e.target.value
                  })
                }
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>

              <label>Status</label>

              <select
                value={storyForm.status}
                onChange={(e) =>
                  setStoryForm({
                    ...storyForm,
                    status: e.target.value
                  })
                }
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowStoryModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-btn">
                  Save Story
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* Task Modal */}
      {showTaskModal && (

        <div className="modal-overlay">

          <div className="project-modal">

            <div className="modal-header">

              <div>
                <h2>
                  {editingTask ? "Edit Task" : "Create Task"}
                </h2>

                <p>
                  User Story: {selectedStory?.title}
                </p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowTaskModal(false)}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleTaskSubmit}>

              <label>Task Title</label>

              <input
                type="text"
                placeholder="Enter task title"
                value={taskForm.title}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    title: e.target.value
                  })
                }
                required
              />

              <label>Description</label>

              <textarea
                placeholder="Enter task description"
                value={taskForm.description}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    description: e.target.value
                  })
                }
              />

              <label>Priority</label>

              <select
                value={taskForm.priority}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    priority: e.target.value
                  })
                }
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>

              <label>Status</label>

              <select
                value={taskForm.status}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    status: e.target.value
                  })
                }
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>

              <label>Due Date</label>

              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    dueDate: e.target.value
                  })
                }
              />

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowTaskModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-btn">
                  {editingTask ? "Save Changes" : "Create Task"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </section>
  );
}

export default UserStories;