
import { FiPlus, FiTrash2 } from "react-icons/fi";

function Input({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div className="flex w-full flex-col gap-1">
      <label className="text-[10px] font-semibold uppercase tracking-wider text-black/70">
        {label}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        value={value || ""}
        className="w-full rounded-lg border-2 border-black/25 bg-white px-2.5 py-2 text-xs text-[#0A0A0A] shadow-[0_2px_8px_rgba(0,0,0,0.04)] outline-none transition-colors placeholder:text-black/30 focus:border-black/60"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  className = "",
}) {
  return (
    <div className="flex w-full flex-col gap-1">
      <label className="text-[10px] font-semibold uppercase tracking-wider text-black/70">
        {label}
      </label>

      <textarea
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        value={value || ""}
        rows={rows}
        className={`w-full min-h-[90px] resize-y rounded-lg border-2 border-black/25 bg-white px-2.5 py-2.5 text-xs text-[#0A0A0A] shadow-[0_2px_8px_rgba(0,0,0,0.04)] outline-none transition-colors placeholder:text-black/40 focus:border-black/60 ${className}`}
      />
    </div>
  );
}

function EntryCard({ children, onRemove }) {
  return (
    <div className="relative w-full rounded-xl border-2 border-black/15 bg-[#F8F9FA] p-3 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
      <button
        type="button"
        onClick={onRemove}
        className="absolute right-2.5 top-2.5 z-10 text-black/35 transition-colors hover:text-red-500"
        aria-label="Remove entry"
      >
        <FiTrash2 size={13} />
      </button>

      <div className="flex w-full flex-col gap-2.5">
        {children}
      </div>
    </div>
  );
}

function ResumeFrom({ step, data, setData }) {
  // Step 1: Personal Information
  if (step === 1) {
    return (
      <div className="flex flex-col gap-3">
        <Input
          label="Full Name"
          placeholder="John Doe"
          value={data.name}
          onChange={(v) => setData({ ...data, name: v })}
        />

        <Input
          label="Email"
          placeholder="johndoe@email.com"
          type="email"
          value={data.email}
          onChange={(v) => setData({ ...data, email: v })}
        />

        <Input
          label="Phone"
          placeholder="+91 9000000000"
          value={data.phone}
          onChange={(v) => setData({ ...data, phone: v })}
        />

        <Input
          label="Location"
          placeholder="Hyderabad, Telangana"
          value={data.location}
          onChange={(v) => setData({ ...data, location: v })}
        />

        <Input
          label="LinkedIn URL"
          placeholder="linkedin.com/in/johndoe"
          value={data.linkedin}
          onChange={(v) => setData({ ...data, linkedin: v })}
        />

        <Input
          label="GitHub URL"
          placeholder="github.com/johndoe"
          value={data.github}
          onChange={(v) => setData({ ...data, github: v })}
        />
      </div>
    );
  }

  // Step 2: Professional Summary
  if (step === 2) {
    return (
      <div className="flex flex-col gap-3">
        <TextArea
          label="Professional Summary"
          placeholder="Backend Developer with experience building scalable applications..."
          rows={5}
          value={data.summary}
          onChange={(v) => setData({ ...data, summary: v })}
        />

        <p className="text-[10px] text-black/40">
          Leave empty to skip this section.
        </p>
      </div>
    );
  }

  // Step 3: Skills
  if (step === 3) {
    return (
      <div className="flex flex-col gap-3">
        <TextArea
          label="Skills (comma separated)"
          placeholder="JavaScript, TypeScript, React, Node.js, MongoDB..."
          rows={4}
          value={data.skills}
          onChange={(v) => setData({ ...data, skills: v })}
        />

        <p className="text-[10px] text-black/40">
          Separate each skill with a comma.
        </p>
      </div>
    );
  }

  // Step 4: Work Experience
  if (step === 4) {
    const experience = data.experience || [];

    const addExp = () => {
      setData({
        ...data,
        experience: [
          ...experience,
          {
            company: "",
            role: "",
            duration: "",
            description: "",
          },
        ],
      });
    };

    const removeExp = (index) => {
      setData({
        ...data,
        experience: experience.filter((_, i) => i !== index),
      });
    };

    const updateExp = (index, field, value) => {
      const updated = experience.map((exp, i) =>
        i === index ? { ...exp, [field]: value } : exp
      );

      setData({ ...data, experience: updated });
    };

    return (
      <div className="flex flex-col gap-3">
        {experience.length === 0 && (
          <p className="py-3 text-center text-xs text-black/40">
            No experience added yet. Click below to add.
          </p>
        )}

        {experience.map((exp, index) => (
          <EntryCard
            key={index}
            onRemove={() => removeExp(index)}
          >
            <Input
              label="Company"
              placeholder="Demo Tech"
              value={exp.company}
              onChange={(v) => updateExp(index, "company", v)}
            />

            <Input
              label="Role"
              placeholder="Backend Developer"
              value={exp.role}
              onChange={(v) => updateExp(index, "role", v)}
            />

            <Input
              label="Duration"
              placeholder="Jan 2023 - Dec 2024"
              value={exp.duration}
              onChange={(v) => updateExp(index, "duration", v)}
            />

            <TextArea
              label="Description"
              rows={3}
              placeholder={`• Built REST APIs
• Improved performance by 40%`}
              value={exp.description}
              onChange={(v) => updateExp(index, "description", v)}
            />
          </EntryCard>
        ))}

        <button
          type="button"
          onClick={addExp}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-black/20 py-2.5 text-xs text-black/45 transition-all hover:border-black/40 hover:text-[#0A0A0A]"
        >
          <FiPlus size={13} />
          Add Experience
        </button>
      </div>
    );
  }

  // Step 5: Projects
  if (step === 5) {
    const projects = data.projects || [];

    const addPro = () => {
      setData({
        ...data,
        projects: [
          ...projects,
          {
            name: "",
            techStack: "",
            github: "",
            description: "",
          },
        ],
      });
    };

    const removePro = (index) => {
      setData({
        ...data,
        projects: projects.filter((_, i) => i !== index),
      });
    };

    const updatePro = (index, field, value) => {
      const updated = projects.map((pro, i) =>
        i === index ? { ...pro, [field]: value } : pro
      );

      setData({ ...data, projects: updated });
    };

    return (
      <div className="flex flex-col gap-3">
        {projects.length === 0 && (
          <p className="py-3 text-center text-xs text-black/40">
            No projects added yet. Click below to add.
          </p>
        )}

        {projects.map((pro, index) => (
          <EntryCard
            key={index}
            onRemove={() => removePro(index)}
          >
            <Input
              label="Project Name"
              placeholder="Buy-Pilot"
              value={pro.name}
              onChange={(v) => updatePro(index, "name", v)}
            />

            <Input
              label="Tech Stack"
              placeholder="React, Node.js, MongoDB"
              value={pro.techStack}
              onChange={(v) => updatePro(index, "techStack", v)}
            />

            <Input
              label="GitHub Link"
              placeholder="github.com/username/project"
              value={pro.github}
              onChange={(v) => updatePro(index, "github", v)}
            />

            <TextArea
              label="Description"
              rows={3}
              placeholder={`• Built a full-stack application
• Implemented authentication and APIs`}
              value={pro.description}
              onChange={(v) => updatePro(index, "description", v)}
            />
          </EntryCard>
        ))}

        <button
          type="button"
          onClick={addPro}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-black/20 py-2.5 text-xs text-black/45 transition-all hover:border-black/40 hover:text-[#0A0A0A]"
        >
          <FiPlus size={13} />
          Add Project
        </button>
      </div>
    );
  }

  // Step 6: Education
  if (step === 6) {
    const education = data.education || [];

    const addEdu = () => {
      setData({
        ...data,
        education: [
          ...education,
          {
            college: "",
            degree: "",
            branch: "",
            cgpa: "",
            year: "",
          },
        ],
      });
    };

    const removeEdu = (index) => {
      setData({
        ...data,
        education: education.filter((_, i) => i !== index),
      });
    };

    const updateEdu = (index, field, value) => {
      const updated = education.map((edu, i) =>
        i === index ? { ...edu, [field]: value } : edu
      );

      setData({ ...data, education: updated });
    };

    return (
      <div className="flex flex-col gap-3">
        {education.length === 0 && (
          <p className="py-3 text-center text-xs text-black/40">
            No education added yet. Click below to add.
          </p>
        )}

        {education.map((edu, index) => (
          <EntryCard
            key={index}
            onRemove={() => removeEdu(index)}
          >
            <Input
              label="College Name"
              placeholder="ABC College"
              value={edu.college}
              onChange={(v) => updateEdu(index, "college", v)}
            />

            <Input
              label="Degree"
              placeholder="B.Tech"
              value={edu.degree}
              onChange={(v) => updateEdu(index, "degree", v)}
            />

            <Input
              label="Branch"
              placeholder="Data Science and Engineering"
              value={edu.branch}
              onChange={(v) => updateEdu(index, "branch", v)}
            />

            <Input
              label="CGPA"
              placeholder="8.7"
              value={edu.cgpa}
              onChange={(v) => updateEdu(index, "cgpa", v)}
            />

            <Input
              label="Year"
              placeholder="2025 - 2029"
              value={edu.year}
              onChange={(v) => updateEdu(index, "year", v)}
            />
          </EntryCard>
        ))}

        <button
          type="button"
          onClick={addEdu}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-black/20 py-2.5 text-xs text-black/45 transition-all hover:border-black/40 hover:text-[#0A0A0A]"
        >
          <FiPlus size={13} />
          Add Education
        </button>
      </div>
    );
  }

  return null;
}

export default ResumeFrom;
