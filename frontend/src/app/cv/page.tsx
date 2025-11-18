"use client";

import { useState } from "react";
import ImageCropper from "../components/ImageCropper";

type Experience = {
  company: string;
  role: string;
  start_date?: string;
  end_date?: string;
  description?: string;
};

type Education = {
  school: string;
  degree?: string;
  start_date?: string;
  end_date?: string;
};

type Personal = {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

export default function CVPage() {
  const [personal, setPersonal] = useState<Personal>({ name: "" });
  const [summary, setSummary] = useState("");
  const [experience, setExperience] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiModel, setAiModel] = useState<string>("google/gemini-2.0-flash");
  const [template, setTemplate] = useState<string>("classic");
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [showCrop, setShowCrop] = useState(false);

  const addExperience = () => setExperience((arr) => [...arr, { company: "", role: "" }]);
  const addEducation = () => setEducation((arr) => [...arr, { school: "" }]);
  const removeExperience = (idx: number) => setExperience((arr) => arr.filter((_, i) => i !== idx));
  const removeEducation = (idx: number) => setEducation((arr) => arr.filter((_, i) => i !== idx));

  const handleUpload = async (file: File) => {
    const form = new FormData();
    form.append("image", file);
    const res = await fetch(`${API_BASE}/api/upload/image`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) {
      alert("Yükleme başarısız: JPEG/PNG ve max 5MB olmalı");
      return;
    }
    const data = await res.json();
    setPhotoUrl(`${API_BASE}${data.url}`.replace(/\/$/, ""));
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (s) setSkills((arr) => [...arr, s]);
    setSkillInput("");
  };
  const removeSkill = (idx: number) => setSkills((arr) => arr.filter((_, i) => i !== idx));
  const clearPhoto = () => setPhotoUrl(null);

  const optimizeSummary = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const prompt = `Aşağıdaki CV bilgilerine göre profesyonel ve net bir Türkçe profil özeti üret. Mevcut özeti varsa düzelt ve daha etkili hale getir.\n\nİsim: ${personal.name}\nE-posta: ${personal.email || ""}\nTelefon: ${personal.phone || ""}\nAdres: ${personal.address || ""}\nYetenekler: ${skills.join(", ")}\nDeneyim: ${experience.map(e => `${e.role} - ${e.company}`).join("; ")}\nEğitim: ${education.map(e => `${e.degree || ""} - ${e.school}`).join("; ")}\nMevcut Özet: ${summary}`;
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model: aiModel }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data?.error || "AI isteği başarısız";
        if (res.status === 401) throw new Error("API anahtarı eksik veya geçersiz. Lütfen .env.local içine OPENROUTER_API_KEY ekleyin.");
        throw new Error(msg);
      }
      const content = data?.choices?.[0]?.message?.content || "";
      if (content) setSummary(content);
    } catch (e: any) {
      setAiError(e.message || "Hata oluştu");
    } finally {
      setAiLoading(false);
    }
  };

  const generateDocx = async () => {
    if (!personal.name.trim()) {
      alert("İsim zorunlu");
      return;
    }
    setDownloading(true);
    try {
      const payload = {
        personal,
        summary,
        experience,
        education,
        skills,
        photo_url: photoUrl ? photoUrl.replace(API_BASE, "") : null,
        template,
      };
      const res = await fetch(`${API_BASE}/api/cv/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.detail || "Üretim hatası");
      }
      const data = await res.json();
      const url = `${API_BASE}${data.url}`;
      window.location.href = url;
    } catch (e: any) {
      alert(e.message || "Bir hata oluştu");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-bold mb-4">CV Oluştur</h1>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Kişisel Bilgiler</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            className="border p-2 rounded"
            placeholder="İsim"
            value={personal.name}
            onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
          />
          <input
            className="border p-2 rounded"
            placeholder="E-posta"
            value={personal.email || ""}
            onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
          />
          <input
            className="border p-2 rounded"
            placeholder="Telefon"
            value={personal.phone || ""}
            onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
          />
          <input
            className="border p-2 rounded"
            placeholder="Adres"
            value={personal.address || ""}
            onChange={(e) => setPersonal({ ...personal, address: e.target.value })}
          />
        </div>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Özet</h2>
        <div className="space-y-2">
          <textarea
            className="border p-2 rounded w-full"
            rows={4}
            placeholder="Kısa profesyonel özet"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
          <div className="flex items-center gap-3">
            <label htmlFor="aiModel" className="text-sm">Model</label>
            <select id="aiModel" className="border p-2 rounded" value={aiModel} onChange={(e) => setAiModel(e.target.value)}>
              <option value="google/gemini-2.0-flash">Gemini 2.0 Flash</option>
              <option value="meta-llama/llama-3.1-8b-instruct">Llama 3.1 8B</option>
              <option value="qwen/qwen2.5-7b-instruct">Qwen 2.5 7B</option>
              <option value="mistralai/mistral-small">Mistral Small</option>
              <option value="openai/gpt-4o-mini">GPT-4o mini</option>
            </select>
            <button
              className="border px-3 py-1 rounded"
              onClick={optimizeSummary}
              disabled={aiLoading}
              aria-label="Özeti yapay zeka ile iyileştir"
            >
              {aiLoading ? "İyileştiriliyor..." : "Özeti AI ile İyileştir"}
            </button>
            {aiError && <span className="text-sm text-red-600">{aiError}</span>}
          </div>
        </div>
      </section>

      <section className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold">Deneyim</h2>
          <button className="border px-3 py-1 rounded" onClick={addExperience}>Ekle</button>
        </div>
        {experience.map((exp, idx) => (
          <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <input
              className="border p-2 rounded"
              placeholder="Şirket"
              value={exp.company}
              onChange={(e) => {
                const arr = [...experience];
                arr[idx] = { ...arr[idx], company: e.target.value };
                setExperience(arr);
              }}
            />
            <input
              className="border p-2 rounded"
              placeholder="Pozisyon"
              value={exp.role}
              onChange={(e) => {
                const arr = [...experience];
                arr[idx] = { ...arr[idx], role: e.target.value };
                setExperience(arr);
              }}
            />
            <input
              className="border p-2 rounded"
              placeholder="Başlangıç Tarihi"
              value={exp.start_date || ""}
              onChange={(e) => {
                const arr = [...experience];
                arr[idx] = { ...arr[idx], start_date: e.target.value };
                setExperience(arr);
              }}
            />
            <input
              className="border p-2 rounded"
              placeholder="Bitiş Tarihi"
              value={exp.end_date || ""}
              onChange={(e) => {
                const arr = [...experience];
                arr[idx] = { ...arr[idx], end_date: e.target.value };
                setExperience(arr);
              }}
            />
            <textarea
              className="border p-2 rounded sm:col-span-2"
              rows={3}
              placeholder="Açıklama"
              value={exp.description || ""}
              onChange={(e) => {
                const arr = [...experience];
                arr[idx] = { ...arr[idx], description: e.target.value };
                setExperience(arr);
              }}
            />
            <div className="sm:col-span-2 flex justify-end">
              <button className="border px-3 py-1 rounded" aria-label="Deneyimi sil" onClick={() => removeExperience(idx)}>Sil</button>
            </div>
          </div>
        ))}
      </section>

      <section className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold">Eğitim</h2>
          <button className="border px-3 py-1 rounded" onClick={addEducation}>Ekle</button>
        </div>
        {education.map((edu, idx) => (
          <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <input
              className="border p-2 rounded"
              placeholder="Okul"
              value={edu.school}
              onChange={(e) => {
                const arr = [...education];
                arr[idx] = { ...arr[idx], school: e.target.value };
                setEducation(arr);
              }}
            />
            <input
              className="border p-2 rounded"
              placeholder="Bölüm/Derece"
              value={edu.degree || ""}
              onChange={(e) => {
                const arr = [...education];
                arr[idx] = { ...arr[idx], degree: e.target.value };
                setEducation(arr);
              }}
            />
            <input
              className="border p-2 rounded"
              placeholder="Başlangıç Tarihi"
              value={edu.start_date || ""}
              onChange={(e) => {
                const arr = [...education];
                arr[idx] = { ...arr[idx], start_date: e.target.value };
                setEducation(arr);
              }}
            />
            <input
              className="border p-2 rounded"
              placeholder="Bitiş Tarihi"
              value={edu.end_date || ""}
              onChange={(e) => {
                const arr = [...education];
                arr[idx] = { ...arr[idx], end_date: e.target.value };
                setEducation(arr);
              }}
            />
            <div className="sm:col-span-2 flex justify-end">
              <button className="border px-3 py-1 rounded" aria-label="Eğitimi sil" onClick={() => removeEducation(idx)}>Sil</button>
            </div>
          </div>
        ))}
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Yetenekler</h2>
        <div className="flex gap-2 mb-2">
          <input
            className="border p-2 rounded flex-1"
            placeholder="Yetenek ekle"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
          />
          <button className="border px-3 py-1 rounded" onClick={addSkill}>Ekle</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {skills.map((s, i) => (
            <span key={i} className="px-2 py-1 rounded-full bg-black/5 dark:bg-white/10 flex items-center gap-2">
              {s}
              <button className="border px-2 py-0.5 rounded" aria-label="Yetenek sil" onClick={() => removeSkill(i)}>x</button>
            </span>
          ))}
        </div>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Fotoğraf</h2>
        <input
          type="file"
          accept="image/jpeg,image/png"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setCropFile(f);
              setShowCrop(true);
            }
          }}
        />
        {photoUrl && (
          <div className="mt-2">
            <img src={photoUrl} alt="Fotoğraf" className="h-24 w-24 object-cover rounded" />
            <div className="mt-2">
              <button className="border px-3 py-1 rounded" aria-label="Fotoğrafı kaldır" onClick={clearPhoto}>Fotoğrafı Kaldır</button>
            </div>
          </div>
        )}
        {showCrop && cropFile && (
          <ImageCropper
            file={cropFile}
            onCancel={() => { setShowCrop(false); setCropFile(null); }}
            onDone={async (blob) => {
              const cf = new File([blob], cropFile.name, { type: blob.type });
              await handleUpload(cf);
              setShowCrop(false);
              setCropFile(null);
            }}
          />
        )}
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Önizleme</h2>
        <div className="border p-4 rounded">
          <h3 className="text-lg font-bold">{personal.name || "İsim"}</h3>
          <p className="text-sm opacity-70">{[personal.email, personal.phone, personal.address].filter(Boolean).join(" | ")}</p>
          {summary && <p className="mt-2">{summary}</p>}
          {!!experience.length && (
            <div className="mt-3">
              <h4 className="font-semibold">Deneyim</h4>
              <ul className="list-disc ml-5">
                {experience.map((exp, i) => (
                  <li key={i}>{exp.role} - {exp.company}</li>
                ))}
              </ul>
            </div>
          )}
          {!!education.length && (
            <div className="mt-3">
              <h4 className="font-semibold">Eğitim</h4>
              <ul className="list-disc ml-5">
                {education.map((edu, i) => (
                  <li key={i}>{edu.degree || ""} - {edu.school}</li>
                ))}
              </ul>
            </div>
          )}
          {!!skills.length && (
            <div className="mt-3">
              <h4 className="font-semibold">Yetenekler</h4>
              <p>{skills.join(", ")}</p>
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <label htmlFor="template" className="text-sm">Şablon</label>
        <select id="template" className="border p-2 rounded" value={template} onChange={(e) => setTemplate(e.target.value)}>
          <option value="classic">Klasik</option>
          <option value="modern">Modern</option>
          <option value="compact">Kompakt</option>
        </select>
        <button
          className="border px-4 py-2 rounded font-medium"
          onClick={generateDocx}
          disabled={downloading}
        >
          {downloading ? "Hazırlanıyor..." : "DOCX İndir"}
        </button>
      </div>
    </div>
  );
}