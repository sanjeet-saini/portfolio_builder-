import { Camera, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { readImage } from "../utils/readImage.js";

// Shows the fields of the tab that is open in the editor rail.
export default function Form({ tab, template, portfolio, onPortfolioChange }) {
  const [imageError, setImageError] = useState("");
  // These fields appear only on the showcase page.
  const isShowcase = template === "showcase";

  // Updates any top-level portfolio field like name, bio, education, skills, etc.
  function updateField(field, value) {
    onPortfolioChange({ ...portfolio, [field]: value });
  }

  // Contact is nested inside portfolio, so it needs a separate safe update.
  function updateContact(field, value) {
    onPortfolioChange({
      ...portfolio,
      contact: { ...portfolio.contact, [field]: value },
    });
  }

  // Skills are stored as an array, so this edits only one skill by its index.
  function updateSkill(index, value) {
    const nextSkills = [...portfolio.skills];
    nextSkills[index] = value;
    updateField("skills", nextSkills);
  }

  function addSkill() {
    updateField("skills", [...portfolio.skills, ""]);
  }

  function removeSkill(index) {
    updateField(
      "skills",
      portfolio.skills.filter((_, skillIndex) => skillIndex !== index)
    );
  }

  // Projects are stored as cards. This updates one field inside one project card.
  function updateProject(index, field, value) {
    const nextProjects = [...portfolio.projects];
    nextProjects[index] = { ...nextProjects[index], [field]: value };
    updateField("projects", nextProjects);
  }

  function addProject() {
    updateField("projects", [...portfolio.projects, { title: "", description: "", link: "", code: "", stack: "", image: "" }]);
  }

  function removeProject(index) {
    updateField(
      "projects",
      portfolio.projects.filter((_, projectIndex) => projectIndex !== index)
    );
  }

  function moveProject(fromIndex, toIndex) {
    if (fromIndex === toIndex) return;

    // Drag-and-drop reorder: remove the dragged project and insert it at the drop position.
    const nextProjects = [...portfolio.projects];
    const [draggedProject] = nextProjects.splice(fromIndex, 1);
    nextProjects.splice(toIndex, 0, draggedProject);
    updateField("projects", nextProjects);
  }

  // Experience works like projects, but with role/company/duration fields.
  function updateExperience(index, field, value) {
    const nextExperience = [...portfolio.experience];
    nextExperience[index] = { ...nextExperience[index], [field]: value };
    updateField("experience", nextExperience);
  }

  function addExperience() {
    updateField("experience", [
      ...portfolio.experience,
      { role: "", company: "", duration: "", description: "" },
    ]);
  }

  function removeExperience(index) {
    updateField(
      "experience",
      portfolio.experience.filter((_, itemIndex) => itemIndex !== index)
    );
  }

  // Uploaded images are shrunk and stored as data URLs, so they stay in localStorage and in the exported file.
  async function uploadImage(event, maxSize, save) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;

    try {
      save(await readImage(file, maxSize));
      setImageError("");
    } catch {
      setImageError("This image could not be opened. Try a JPG, PNG or WebP file.");
    }
  }

  return (
    <div className="form-stack">
      {tab === "profile" && (
      <section className="form-card">
        <div className="form-card-heading">
          <div>
            <h2>Your story</h2>
          </div>
          <label className="image-upload" title="Upload profile image">
            <Camera size={18} />
            <input type="file" aria-label="Upload profile image" accept="image/*" onChange={(event) => uploadImage(event, 700, (image) => updateField("profileImage", image))} />
          </label>
        </div>

        <label>
          Name
          <input value={portfolio.name} onChange={(event) => updateField("name", event.target.value)} />
        </label>

        {isShowcase && (
          <>
            <label>
              Headline
              <textarea rows="2" value={portfolio.headline} onChange={(event) => updateField("headline", event.target.value)} />
              <small>Put *stars* around words to color them.</small>
            </label>
            <label>
              Roles, separated by commas
              <input value={portfolio.role} onChange={(event) => updateField("role", event.target.value)} placeholder="Frontend Developer" />
            </label>
          </>
        )}

        <label>
          Bio
          <textarea rows="4" value={portfolio.bio} onChange={(event) => updateField("bio", event.target.value)} />
        </label>

        <label>
          Education
          <input value={portfolio.education} onChange={(event) => updateField("education", event.target.value)} />
        </label>

        {isShowcase && (
          <>
            <label>
              Location
              <input value={portfolio.location} onChange={(event) => updateField("location", event.target.value)} placeholder="City, State" />
            </label>
            <label>
              Status
              <input value={portfolio.status} onChange={(event) => updateField("status", event.target.value)} placeholder="Open for internships" />
            </label>
            <label>
              Resume link
              <input value={portfolio.resume} onChange={(event) => updateField("resume", event.target.value)} placeholder="https://" />
            </label>
          </>
        )}
        {imageError && <p className="form-error" role="alert">{imageError}</p>}
      </section>
      )}


      {tab === "experience" && (
      <section className="form-card">
        <div className="form-card-heading">
          <div>
            <h2>Work history</h2>
          </div>
          <button className="icon-button" aria-label="Add experience" title="Add experience" onClick={addExperience}>
            <Plus size={18} />
          </button>
        </div>

        <div className="project-edit-list">
          {portfolio.experience.map((item, index) => (
            <article className="project-editor" key={`experience-${index}`}>
              <div className="project-editor-heading">
                <span>Experience {index + 1}</span>
                <button className="ghost-icon" aria-label="Remove experience" onClick={() => removeExperience(index)}>
                  <Trash2 size={16} />
                </button>
              </div>
              <input
                aria-label="Role"
                value={item.role}
                onChange={(event) => updateExperience(index, "role", event.target.value)}
                placeholder="Frontend Developer"
              />
              <input
                aria-label="Company"
                value={item.company}
                onChange={(event) => updateExperience(index, "company", event.target.value)}
                placeholder="Company name"
              />
              <input
                aria-label="Duration"
                value={item.duration}
                onChange={(event) => updateExperience(index, "duration", event.target.value)}
                placeholder="2024 - Present"
              />
              <textarea
                rows="3"
                aria-label="Experience description"
                value={item.description}
                onChange={(event) => updateExperience(index, "description", event.target.value)}
                placeholder="What did you do there?"
              />
            </article>
          ))}
        </div>
      </section>
      )}


      {tab === "skills" && (
      <section className="form-card">
        <div className="form-card-heading">
          <div>
            <h2>What you do well</h2>
          </div>
          <button className="icon-button" aria-label="Add skill" title="Add skill" onClick={addSkill}>
            <Plus size={18} />
          </button>
        </div>

        <div className="mini-list">
          {portfolio.skills.map((skill, index) => (
            <div className="inline-editor" key={`skill-${index}`}>
              <input aria-label="Skill" value={skill} onChange={(event) => updateSkill(index, event.target.value)} placeholder="React" />
              <button className="ghost-icon" aria-label="Remove skill" onClick={() => removeSkill(index)}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>
      )}


      {tab === "projects" && (
      <section className="form-card">
        <div className="form-card-heading">
          <div>
            <h2>Proof of work</h2>
          </div>
          <button className="icon-button" aria-label="Add project" title="Add project" onClick={addProject}>
            <Plus size={18} />
          </button>
        </div>

        <div className="project-edit-list">
          {portfolio.projects.map((project, index) => (
            <article
              className="project-editor"
              key={`project-${index}`}
              draggable
              onDragStart={(event) => event.dataTransfer.setData("projectIndex", index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => moveProject(Number(event.dataTransfer.getData("projectIndex")), index)}
            >
              <div className="project-editor-heading">
                <span>Project {index + 1}</span>
                <button className="ghost-icon" aria-label="Remove project" onClick={() => removeProject(index)}>
                  <Trash2 size={16} />
                </button>
              </div>
              <input
                aria-label="Project title"
                value={project.title}
                onChange={(event) => updateProject(index, "title", event.target.value)}
                placeholder="Project title"
              />
              <textarea
                rows="3"
                aria-label="Project description"
                value={project.description}
                onChange={(event) => updateProject(index, "description", event.target.value)}
                placeholder="Short project description"
              />
              <input
                aria-label="Project link"
                value={project.link}
                onChange={(event) => updateProject(index, "link", event.target.value)}
                placeholder="https://example.com"
              />
              {isShowcase && (
                <>
                  <input
                    aria-label="Code link"
                    value={project.code || ""}
                    onChange={(event) => updateProject(index, "code", event.target.value)}
                    placeholder="https://github.com/you/project"
                  />
                  <input
                    aria-label="Tech used, separated by commas"
                    value={project.stack || ""}
                    onChange={(event) => updateProject(index, "stack", event.target.value)}
                    placeholder="React, Vite, CSS"
                  />
                  <div className="shot-row">
                    {project.image && <img src={project.image} alt="" />}
                    <label className="shot-upload">
                      <ImagePlus size={18} />
                      {project.image ? "Change screenshot" : "Add screenshot"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => uploadImage(event, 1100, (image) => updateProject(index, "image", image))}
                      />
                    </label>
                    {project.image && (
                      <button className="ghost-icon" aria-label="Remove screenshot" onClick={() => updateProject(index, "image", "")}>
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      </section>
      )}


      {tab === "contact" && (
      <section className="form-card">
        <h2>Where people find you</h2>
        <label>
          Email
          <input value={portfolio.contact.email} onChange={(event) => updateContact("email", event.target.value)} />
        </label>
        <label>
          Phone
          <input value={portfolio.contact.phone} onChange={(event) => updateContact("phone", event.target.value)} />
        </label>
        <label>
          LinkedIn
          <input
            value={portfolio.contact.linkedin}
            onChange={(event) => updateContact("linkedin", event.target.value)}
          />
        </label>
        <label>
          GitHub
          <input value={portfolio.contact.github} onChange={(event) => updateContact("github", event.target.value)} />
        </label>
      </section>
      )}
    </div>
  );
}
