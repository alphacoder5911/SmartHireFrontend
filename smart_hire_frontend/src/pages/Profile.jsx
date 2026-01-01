import { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { getMe, updateMe } from "../api/auth";
import { uploadResume, getJob } from "../api/resume";
import Loader from "../components/Loader";

/* ---------------- NORMALIZER ---------------- */
function normalizeProfile(user) {
  const cp = user?.candidateProfile || {};

  return {
    fullName: cp.fullName || user?.name || "",
    email: cp.email || user?.email || "",
    phone: cp.phone || "",
    summary: cp.summary || "",
    totalYearsExperience: cp.totalYearsExperience || 0,

    skills: Array.isArray(cp.skills) ? cp.skills : [],

    education: Array.isArray(cp.education)
      ? cp.education.map((e) =>
          typeof e === "string" ? { degree: e } : e
        )
      : [],

    experience: Array.isArray(cp.experience)
      ? cp.experience.map((e) =>
          typeof e === "string" ? { title: e } : e
        )
      : [],

    certifications: Array.isArray(cp.certifications)
      ? cp.certifications
      : [],
  };
}

export default function Profile() {
  const [me, setMe] = useState(null);
  const [profile, setProfile] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const pollRef = useRef(null);
  const location = useLocation();

  /* ---------------- LOAD ---------------- */
  useEffect(() => {
    (async () => {
      const data = await getMe();
      const user = data.user || data;
      setMe(user);
      setProfile(normalizeProfile(user));
    })();

    return () => clearInterval(pollRef.current);
  }, [location]);

  function updateField(key, value) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  function updateArrayItem(section, index, key, value) {
    setProfile((p) => {
      const arr = [...p[section]];
      if (!arr[index]) arr[index] = {};
      arr[index] = { ...arr[index], [key]: value };
      return { ...p, [section]: arr };
    });
  }

  async function saveProfile() {
    await updateMe({ candidateProfile: profile });
    alert("Profile saved");
  }

  /* ---------------- UPLOAD ---------------- */
  async function handleUpload() {
    if (!file) return alert("Select a resume first");

    setUploading(true);
    const res = await uploadResume(file);
    const jobId = res.jobId || res._id;

    pollRef.current = setInterval(async () => {
      const job = await getJob(jobId);
      if (job.status === "done") {
        clearInterval(pollRef.current);
        setUploading(false);

        const data = await getMe();
        const user = data.user || data;
        setMe(user);
        setProfile(normalizeProfile(user));

        alert("Resume parsed successfully");
      }
    }, 3000);
  }

  if (!profile) return <Loader />;

  const p = profile;

  /* ---------------- UI ---------------- */
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT */}
        <div className="lg:col-span-2 space-y-6">

          <div className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-xl font-bold mb-4">👤 Personal Details</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <input value={p.fullName} onChange={(e)=>updateField("fullName",e.target.value)} className="border p-2 rounded" placeholder="Full Name"/>
              <input value={p.email} onChange={(e)=>updateField("email",e.target.value)} className="border p-2 rounded" placeholder="Email"/>
              <input value={p.phone} onChange={(e)=>updateField("phone",e.target.value)} className="border p-2 rounded" placeholder="Phone"/>
              <input type="number" value={p.totalYearsExperience} onChange={(e)=>updateField("totalYearsExperience",Number(e.target.value))} className="border p-2 rounded" placeholder="Experience"/>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-xl font-bold mb-4">📝 Summary</h2>
            <textarea value={p.summary} onChange={(e)=>updateField("summary",e.target.value)} className="w-full border p-3 rounded" />
          </div>

          <div className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-xl font-bold mb-4">💼 Experience</h2>
            {p.experience.length === 0 && <p className="text-gray-400">No experience parsed.</p>}
            {p.experience.map((exp,i)=>(
              <div key={i} className="border p-3 rounded mb-3">
                <input value={exp.title||""} onChange={(e)=>updateArrayItem("experience",i,"title",e.target.value)} className="border p-2 rounded w-full mb-2" placeholder="Title"/>
                <input value={exp.company||""} onChange={(e)=>updateArrayItem("experience",i,"company",e.target.value)} className="border p-2 rounded w-full" placeholder="Company"/>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-xl font-bold mb-4">🎓 Education</h2>
            {p.education.map((edu,i)=>(
              <div key={i} className="border p-3 rounded mb-3">
                <input value={edu.degree||""} onChange={(e)=>updateArrayItem("education",i,"degree",e.target.value)} className="border p-2 rounded w-full" placeholder="Degree"/>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-6">
          <div className="bg-purple-600 p-6 rounded-2xl text-white">
            <h3 className="font-bold mb-2">Auto-Fill with AI</h3>
            <input type="file" accept="application/pdf" onChange={(e)=>setFile(e.target.files[0])} />
            <button onClick={handleUpload} disabled={uploading} className="bg-white text-purple-700 w-full py-2 mt-3 rounded">
              {uploading ? "Parsing..." : "Upload & Parse"}
            </button>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow">
            <h3 className="font-bold mb-2">🛠 Skills</h3>
            <div className="flex flex-wrap gap-2">
              {p.skills.map((s,i)=>(
                <span key={i} className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs">{s}</span>
              ))}
            </div>
          </div>

          <button onClick={saveProfile} className="w-full bg-green-600 text-white py-3 rounded-xl font-bold">
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
}
