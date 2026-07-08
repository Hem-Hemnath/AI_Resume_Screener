import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import * as _pdf from "pdf-parse";
const pdf = (_pdf as any).default || _pdf;
import mammoth from "mammoth";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up JSON body parser with increased limit for base64 file uploads
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// Database directory & path
const DB_DIR = path.join(process.cwd(), "database");
const DB_FILE = path.join(DB_DIR, "resumes.json");

// Create database folder if it doesn't exist
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initialise DB file if it doesn't exist
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ candidates: [], jds: [] }, null, 2));
}

// Helper to read database
function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database:", err);
    return { candidates: [], jds: [] };
  }
}

// Helper to write database
function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing database:", err);
  }
}

// Initialize Gemini SDK lazily to prevent crashing if key is missing on startup
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
      console.log("ENV KEY:", process.env.GEMINI_API_KEY);
      console.log("ENV FILE LOADED");
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// REST APIs

// 1. Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    databasePath: DB_FILE,
  });
});

// 2. Get All Candidates
app.get("/api/candidates", (req, res) => {
  const db = readDB();
  res.json(db.candidates || []);
});

// 3. Delete Candidate
app.delete("/api/candidates/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const initialCount = db.candidates.length;
  db.candidates = db.candidates.filter((c: any) => c.id !== id);
  
  if (db.candidates.length === initialCount) {
    res.status(404).json({ error: "Candidate not found" });
    return;
  }
  
  writeDB(db);
  res.json({ success: true, message: "Candidate deleted successfully" });
});

// 4. Get All Job Descriptions
app.get("/api/jds", (req, res) => {
  const db = readDB();
  res.json(db.jds || []);
});

// 5. Create Job Description
app.post("/api/jds", async (req, res) => {
  const { title, text } = req.body;
  if (!text) {
    res.status(400).json({ error: "Job description text is required" });
    return;
  }

  try {
    const client = getGeminiClient();
    
    // Call Gemini to parse and structure the Job Description
    const prompt = `Analyze this Job Description and extract structured information.
    Job Description text:
    ${text}`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert technical recruiter. Extract the requested fields in clean JSON matching the response schema exactly. Do not add any conversational text or markdown wrappers.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "The official job title. If not explicitly found, deduce a descriptive title based on the role responsibilities."
            },
            extractedSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of technical and soft skills required or preferred for this role."
            },
            experienceRequired: {
              type: Type.STRING,
              description: "Summary of the required experience, e.g., '3+ years', 'Senior', 'Entry level'."
            },
            educationRequired: {
              type: Type.STRING,
              description: "Required education level or degree, e.g., 'Bachelor's in Computer Science'."
            },
            responsibilities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Key responsibilities or duties listed for the job."
            }
          },
          required: ["title", "extractedSkills"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");

    const newJd = {
      id: "jd_" + Date.now().toString(36),
      title: title || parsedData.title || "Job Description",
      text,
      extractedSkills: parsedData.extractedSkills || [],
      experienceRequired: parsedData.experienceRequired || "Not specified",
      educationRequired: parsedData.educationRequired || "Not specified",
      responsibilities: parsedData.responsibilities || [],
      createdAt: new Date().toISOString(),
    };

    const db = readDB();
    db.jds = db.jds || [];
    db.jds.push(newJd);
    writeDB(db);

    res.json(newJd);
  } catch (error: any) {
    console.error("Error creating job description:", error);
    res.status(500).json({ error: error.message || "Failed to parse job description" });
  }
});

// 6. Delete Job Description
app.delete("/api/jds/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.jds = (db.jds || []).filter((j: any) => j.id !== id);
  writeDB(db);
  res.json({ success: true, message: "Job description deleted successfully" });
});

// 7. Parse and Extract Candidate Info from Uploaded Resume File
app.post("/api/upload-resume", async (req, res) => {
  const { fileName, fileType, fileData } = req.body; // fileData is base64
  
  if (!fileName || !fileType || !fileData) {
    res.status(400).json({ error: "Missing file information or data" });
    return;
  }

  try {
    const buffer = Buffer.from(fileData, "base64");
    let extractedText = "";

    // 1. Parse File Content based on Type
    if (fileType === "application/pdf" || fileName.endsWith(".pdf")) {
      const parsedPdf = await pdf(buffer);
      extractedText = parsedPdf.text;
    } else if (fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || fileName.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value;
    } else {
      // Treat as plain text
      extractedText = buffer.toString("utf-8");
    }

    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error("Could not extract any text from the uploaded file. Ensure it is not empty or an image-only scan.");
    }

    // 2. Call Gemini to Parse and Extract Candidate details
    const client = getGeminiClient();
    const prompt = `Analyze this resume plain text and extract full details into a structured candidate JSON structure.
    Resume Text:
    ${extractedText}`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an AI resume parser. Extract every detail from the resume text into the requested structured response schema. Ensure you extract links, separate skills into single string items, format education details, and extract experience items fully. Do not add any conversational text or markdown wrappers.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Full name of the candidate. If not found, output 'Unknown Candidate'." },
            email: { type: Type.STRING, description: "Email address. If not found, output empty string." },
            phone: { type: Type.STRING, description: "Phone number. If not found, output empty string." },
            links: {
              type: Type.OBJECT,
              properties: {
                linkedin: { type: Type.STRING },
                github: { type: Type.STRING },
                portfolio: { type: Type.STRING }
              }
            },
            skills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of technical and soft skills extracted."
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  degree: { type: Type.STRING, description: "Degree or certification earned, e.g., B.S. in Computer Science" },
                  institution: { type: Type.STRING, description: "University or school name" },
                  year: { type: Type.STRING, description: "Graduation year or duration" }
                },
                required: ["degree", "institution"]
              }
            },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING, description: "Job title or role" },
                  company: { type: Type.STRING, description: "Company name" },
                  duration: { type: Type.STRING, description: "Date range or duration" },
                  description: { type: Type.STRING, description: "Key duties, responsibilities, and achievements" }
                },
                required: ["role", "company"]
              }
            },
            certifications: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Certifications, e.g. AWS Certified Solutions Architect, Scrum Master"
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Project title" },
                  description: { type: Type.STRING, description: "Summary of the project purpose, technologies used, and outcomes" }
                },
                required: ["name"]
              }
            },
            languages: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Languages spoken"
            }
          },
          required: ["name", "email", "skills", "education", "experience"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");

    // Create Candidate object
    const candidateId = "cand_" + Date.now().toString(36) + "_" + Math.random().toString(36).substring(2, 6);
    const newCandidate = {
      id: candidateId,
      name: parsedData.name || "Unknown Candidate",
      email: parsedData.email || "",
      phone: parsedData.phone || "",
      links: parsedData.links || {},
      skills: parsedData.skills || [],
      education: parsedData.education || [],
      experience: parsedData.experience || [],
      certifications: parsedData.certifications || [],
      projects: parsedData.projects || [],
      languages: parsedData.languages || [],
      fileName,
      fileType,
      uploadedAt: new Date().toISOString(),
      resumeText: extractedText,
      analysis: null,
    };

    const db = readDB();
    db.candidates.push(newCandidate);
    writeDB(db);

    res.json(newCandidate);
  } catch (error: any) {
    console.error("Error uploading/parsing resume:", error);
    res.status(500).json({ error: error.message || "Failed to parse resume" });
  }
});

// 8. Analyze Candidate Resume against a Job Description (ATS & Skill Match)
app.post("/api/analyze", async (req, res) => {
  const { candidateId, jdId } = req.body;

  if (!candidateId || !jdId) {
    res.status(400).json({ error: "Both candidateId and jdId are required" });
    return;
  }

  try {
    const db = readDB();
    const candidate = db.candidates.find((c: any) => c.id === candidateId);
    const jd = db.jds.find((j: any) => j.id === jdId);

    if (!candidate) {
      res.status(404).json({ error: "Candidate not found" });
      return;
    }
    if (!jd) {
      res.status(404).json({ error: "Job description not found" });
      return;
    }

    const client = getGeminiClient();

    // Prompts Gemini for deep comparison and returns detailed feedback
    const prompt = `Perform a comprehensive Applicant Tracking System (ATS) screening and semantic skill-matching analysis.
    Compare this Candidate Resume details against the Job Description.

    Candidate Resume:
    - Name: ${candidate.name}
    - Skills: ${candidate.skills.join(", ")}
    - Education: ${JSON.stringify(candidate.education)}
    - Experience: ${JSON.stringify(candidate.experience)}
    - Certifications: ${candidate.certifications.join(", ")}
    - Projects: ${JSON.stringify(candidate.projects)}

    Job Description:
    - Title: ${jd.title}
    - Required Skills: ${jd.extractedSkills.join(", ")}
    - Experience Required: ${jd.experienceRequired}
    - Education Required: ${jd.educationRequired}
    - Key Responsibilities: ${jd.responsibilities?.join("; ") || "Not specified"}

    Analyze compatibility and return a structured JSON conforming to the requested response schema. Make sure your scoring is realistic, rigorous, and grounded in the actual skills/experience overlap.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an advanced AI Applicant Tracking System (ATS) matching engine. Carefully evaluate and grade the resume against the job description. Be rigorous in scoring: perfect 100 is extremely rare, only given for exact alignment in skills, experience, and certifications. Return only valid structured JSON conforming to the response schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER, description: "Weighted overall ATS compatibility score from 0 to 100." },
            skillsMatchScore: { type: Type.INTEGER, description: "0-100 score based on requested skills overlap and synonym matching." },
            experienceMatchScore: { type: Type.INTEGER, description: "0-100 score based on seniority and relevance of responsibilities." },
            educationMatchScore: { type: Type.INTEGER, description: "0-100 score based on degrees, major field alignment, and level." },
            keywordMatchScore: { type: Type.INTEGER, description: "0-100 score based on occurrence of essential keywords in the resume text." },
            formattingScore: { type: Type.INTEGER, description: "0-100 formatting score, analyzing sections, structural clarity, and contact info presence." },
            matchingSkills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Skills present in both Job Description and Resume." },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Important skills in Job Description that are missing from Resume." },
            additionalSkills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Extra valuable skills found in Resume not explicitly requested." },
            suggestedSkillsToLearn: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Highest priority skills the candidate should learn to increase compatibility." },
            recommendations: {
              type: Type.OBJECT,
              properties: {
                tips: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Actionable, customized recommendations to improve the resume." },
                missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific terms or keywords to incorporate." },
                betterSummary: { type: Type.STRING, description: "A beautifully written, tailored professional summary paragraph the candidate can use." },
                suggestedProjects: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific project ideas or scopes to add to fill skill gaps." },
                recommendedCertifications: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Relevant professional certifications to pursue." },
                interviewPrep: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Top 3-4 interview questions tailored to the gaps between their resume and this JD, with brief coaching tips." }
              },
              required: ["tips", "missingKeywords", "betterSummary", "interviewPrep"]
            }
          },
          required: [
            "overallScore",
            "skillsMatchScore",
            "experienceMatchScore",
            "educationMatchScore",
            "keywordMatchScore",
            "formattingScore",
            "matchingSkills",
            "missingSkills",
            "additionalSkills",
            "suggestedSkillsToLearn",
            "recommendations"
          ]
        }
      }
    });

    const analysisData = JSON.parse(response.text?.trim() || "{}");

    const analysisResult = {
      jobTitle: jd.title,
      overallScore: analysisData.overallScore || 0,
      skillsMatchScore: analysisData.skillsMatchScore || 0,
      experienceMatchScore: analysisData.experienceMatchScore || 0,
      educationMatchScore: analysisData.educationMatchScore || 0,
      keywordMatchScore: analysisData.keywordMatchScore || 0,
      formattingScore: analysisData.formattingScore || 0,
      matchingSkills: analysisData.matchingSkills || [],
      missingSkills: analysisData.missingSkills || [],
      additionalSkills: analysisData.additionalSkills || [],
      suggestedSkillsToLearn: analysisData.suggestedSkillsToLearn || [],
      recommendations: analysisData.recommendations || {
        tips: [],
        missingKeywords: [],
        betterSummary: "",
        suggestedProjects: [],
        recommendedCertifications: [],
        interviewPrep: [],
      }
    };

    // Update candidate record in DB
    candidate.analysis = analysisResult;
    writeDB(db);

    res.json(candidate);
  } catch (error: any) {
    console.error("Error analyzing candidate:", error);
    res.status(500).json({ error: error.message || "Failed to analyze candidate" });
  }
});

// Start server using Vite middleware in development or direct static serving in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
