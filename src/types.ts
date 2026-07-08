export interface Education {
  degree: string;
  institution: string;
  year?: string;
}

export interface Experience {
  role: string;
  company: string;
  duration: string;
  description: string;
}

export interface Project {
  name: string;
  description: string;
}

export interface CandidateLinks {
  linkedin?: string;
  github?: string;
  portfolio?: string;
}

export interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  links: CandidateLinks;
  skills: string[];
  education: Education[];
  experience: Experience[];
  certifications: string[];
  projects: Project[];
  languages: string[];
  fileName?: string;
}

export interface Recommendations {
  tips: string[];
  missingKeywords: string[];
  betterSummary: string;
  suggestedProjects: string[];
  recommendedCertifications: string[];
  interviewPrep: string[];
}

export interface AnalysisResult {
  jobTitle: string;
  overallScore: number;
  skillsMatchScore: number;
  experienceMatchScore: number;
  educationMatchScore: number;
  keywordMatchScore: number;
  formattingScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  additionalSkills: string[];
  suggestedSkillsToLearn: string[];
  recommendations: Recommendations;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  links: CandidateLinks;
  skills: string[];
  education: Education[];
  experience: Experience[];
  certifications: string[];
  projects: Project[];
  languages: string[];
  fileName: string;
  fileType: string;
  uploadedAt: string;
  resumeText: string;
  analysis?: AnalysisResult | null;
}

export interface JobDescription {
  id: string;
  title: string;
  text: string;
  extractedSkills: string[];
  experienceRequired?: string;
  educationRequired?: string;
  responsibilities?: string[];
  createdAt: string;
}

export interface SystemStats {
  totalResumes: number;
  averageAtsScore: number;
  highestScore: number;
  lowestScore: number;
}
