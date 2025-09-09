import { useState } from "react";
import pdfjsLib from "./pdf-worker"; // Worker setup from earlier

function App() {
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setAnalysis(null);
  };

  const handleAnalyze = async () => {
    if (!file) {
      alert("Please upload a resume!");
      return;
    }

    if (file.type === "application/pdf") {
      try {
        const text = await extractTextFromPDF(file);
        const structuredData = parseResume(text);
        setAnalysis(structuredData);
      } catch (err) {
        console.error("Error extracting PDF:", err);
        alert("Could not read PDF file.");
      }
    } else {
      alert("Only PDF resumes supported right now!");
    }
  };

  // --- Extract PDF Text ---
  const extractTextFromPDF = async (pdfFile) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const typedarray = new Uint8Array(reader.result);
          const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;

          let text = "";
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            text += content.items.map((s) => s.str).join(" ") + "\n";
          }
          resolve(text);
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(pdfFile);
    });
  };

  // --- Parse Resume (structured like AI output) ---
  // --- Parse Resume (structured like AI output) ---
  const parseResume = (text) => {
    // Split into lines
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    // Regex for details
    const emailMatch = text.match(
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/
    );
    const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\d{10}/);
    const linkedInMatch = text.match(
      /https?:\/\/(www\.)?linkedin\.com\/[^\s]+/i
    );
    const urlMatch = text.match(/https?:\/\/[^\s]+/);

    // --- Improved Name Extraction ---
    // --- Improved Name Extraction ---
    // --- Improved Name Extraction ---
    let name = "Not Found";

    // 1. Look for first two consecutive capitalized words (likely the name)
    const nameRegex = /\b([A-Z][a-z]+)\s+([A-Z][a-z]+)\b/;
    const nameMatch = text.match(nameRegex);

    if (nameMatch) {
      const candidate = `${nameMatch[1]} ${nameMatch[2]}`;

      // Exclude false matches (like "Bachelor Technology")
      if (
        !candidate.toLowerCase().includes("bachelor") &&
        !candidate.toLowerCase().includes("engineer") &&
        !candidate.toLowerCase().includes("college") &&
        !candidate.toLowerCase().includes("resume")
      ) {
        name = candidate;
      }
    }

    // 2. Fallback: first non-empty top line
    if (name === "Not Found") {
      const candidate = lines.find(
        (l) =>
          l && !l.match(/@|http|www|linkedin|\d/i) && l.split(" ").length <= 4
      );
      if (candidate) name = candidate.trim();
    }

    // Skills dictionary
    const techSkills = [
      "Java",
      "C++",
      "C",
      "Python",
      "ReactJS",
      "Node.js",
      "Spring",
      "Flask",
      "SQL",
      "NoSQL",
      "HTML",
      "CSS",
      "JavaScript",
      "TypeScript",
    ];
    const softSkills = [
      "Leadership",
      "Communication",
      "Teamwork",
      "Problem Solving",
      "Adaptability",
    ];

    const foundTech = techSkills.filter((s) =>
      text.toLowerCase().includes(s.toLowerCase())
    );
    const foundSoft = softSkills.filter((s) =>
      text.toLowerCase().includes(s.toLowerCase())
    );

    // Sections
    const education = text.match(/education([\s\S]{0,600})/i);
    const experience = text.match(/experience([\s\S]{0,800})/i);
    const projects = text.match(/projects([\s\S]{0,600})/i);
    const certifications = text.match(/certifications([\s\S]{0,600})/i);
    const summary = text.match(/(summary|objective)[:\-]?\s([\s\S]{0,400})/i);

    // Feedback
    const score = Math.min(
      10,
      Math.floor((foundTech.length + foundSoft.length) / 2) + 5
    );
    const improvements = [];
    if (!foundSoft.length)
      improvements.push(
        "Add more soft skills (communication, teamwork, leadership)."
      );
    if (!experience) improvements.push("Add work experience section.");
    if (!projects)
      improvements.push(
        "Include a projects section to showcase practical work."
      );
    if (!certifications)
      improvements.push("Add certifications to strengthen your profile.");

    const upskillSuggestions = [
      "Docker & Kubernetes",
      "System Design",
      "Cloud Certifications (AWS/Azure)",
      "Advanced Data Structures",
    ];

    return {
      personalDetails: {
        name,
        email: emailMatch ? emailMatch[0] : "Not Found",
        phone: phoneMatch ? phoneMatch[0] : "Not Found",
        linkedin: linkedInMatch
          ? linkedInMatch[0]
          : urlMatch
          ? urlMatch[0]
          : "Not Found",
      },
      resumeContent: {
        summary: summary ? summary[2].trim() : "Not Found",
        education: education ? education[0].trim() : "Not Found",
        workExperience: experience ? experience[0].trim() : "Not Found",
        projects: projects ? projects[0].trim() : "Not Found",
        certifications: certifications ? certifications[0].trim() : "Not Found",
      },
      skills: {
        technical: foundTech.length ? foundTech : ["None Found"],
        soft: foundSoft.length ? foundSoft : ["None Found"],
      },
      feedback: {
        rating: score,
        improvementAreas: improvements,
        suggestedSkills: upskillSuggestions,
      },
    };
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6">📄 Resume Analyzer</h1>

      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="mb-4"
      />

      <button
        onClick={handleAnalyze}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Analyze Resume
      </button>

      {analysis && (
        <div className="mt-6 w-full max-w-2xl p-4 bg-white rounded shadow text-left">
          <h2 className="text-xl font-semibold mb-2">📌 Personal Details</h2>
          <p>
            <b>Name:</b> {analysis.personalDetails.name}
          </p>
          <p>
            <b>Email:</b> {analysis.personalDetails.email}
          </p>
          <p>
            <b>Phone:</b> {analysis.personalDetails.phone}
          </p>
          <p>
            <b>LinkedIn/Portfolio:</b> {analysis.personalDetails.linkedin}
          </p>

          <h2 className="text-xl font-semibold mt-4">📌 Resume Content</h2>
          <p>
            <b>Summary:</b> {analysis.resumeContent.summary}
          </p>
          <p>
            <b>Education:</b> {analysis.resumeContent.education}
          </p>
          <p>
            <b>Work Experience:</b> {analysis.resumeContent.workExperience}
          </p>
          <p>
            <b>Projects:</b> {analysis.resumeContent.projects}
          </p>
          <p>
            <b>Certifications:</b> {analysis.resumeContent.certifications}
          </p>

          <h2 className="text-xl font-semibold mt-4">📌 Skills</h2>
          <p>
            <b>Technical:</b> {analysis.skills.technical.join(", ")}
          </p>
          <p>
            <b>Soft:</b> {analysis.skills.soft.join(", ")}
          </p>

          <h2 className="text-xl font-semibold mt-4">
            📌 AI-Generated Feedback
          </h2>
          <p>
            <b>Rating:</b> {analysis.feedback.rating}/10
          </p>
          <p>
            <b>Improvement Areas:</b>{" "}
            {analysis.feedback.improvementAreas.join(" | ")}
          </p>
          <p>
            <b>Suggested Skills:</b>{" "}
            {analysis.feedback.suggestedSkills.join(", ")}
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
