import { emptyResume, type ResumeContent } from "./resume";

/** Realistic sample content used to preview templates on the public templates page. */
export function sampleResume(): ResumeContent {
  const base = emptyResume("Amelia Hart", "amelia.hart@email.com");
  return {
    ...base,
    personal: {
      ...base.personal,
      fullName: "Amelia Hart",
      headline: "Senior Marketing Manager",
      email: "amelia.hart@email.com",
      phone: "+44 7700 900321",
      location: "Manchester, UK",
      website: "ameliahart.com",
      linkedin: "linkedin.com/in/ameliahart",
      github: "",
      photoUrl: "",
    },
    summary:
      "Marketing manager with 8 years of experience leading demand-generation and brand programmes for B2B software companies. Built and mentored a five-person team, owned a £1.2M annual budget and consistently exceeded pipeline targets through data-led campaign planning.",
    experience: [
      {
        id: "exp-1",
        role: "Senior Marketing Manager",
        company: "Northlight Software",
        location: "Manchester, UK",
        employmentType: "Full-time",
        startDate: "2021-03",
        endDate: "",
        current: true,
        bullets: [
          "Own the full demand-generation programme across paid, email, events and organic search.",
          "Manage a team of five marketers and a £1.2M annual budget.",
          "Partner with sales leadership on quarterly pipeline and revenue planning.",
        ],
        achievements: [
          "Grew marketing-sourced pipeline 63% year over year while holding cost per lead flat.",
          "Launched a lifecycle email programme that lifted trial-to-paid conversion from 9% to 14%.",
        ],
      },
      {
        id: "exp-2",
        role: "Marketing Manager",
        company: "Beacon Analytics",
        location: "Leeds, UK",
        employmentType: "Full-time",
        startDate: "2018-01",
        endDate: "2021-02",
        current: false,
        bullets: [
          "Ran integrated product launches across web, content and partner channels.",
          "Rebuilt the website information architecture and content strategy.",
        ],
        achievements: [
          "Increased organic traffic 145% in 18 months through a technical SEO and content overhaul.",
        ],
      },
    ],
    education: [
      {
        id: "edu-1",
        degree: "BA (Hons) Business and Marketing",
        school: "University of Leeds",
        location: "Leeds, UK",
        startDate: "2013-09",
        endDate: "2016-06",
        grade: "First Class Honours",
        details: "Dissertation on attribution modelling in multi-channel B2B campaigns.",
      },
    ],
    skills: [
      { id: "sk-1", name: "Demand generation", category: "Technical" },
      { id: "sk-2", name: "SEO & content strategy", category: "Technical" },
      { id: "sk-3", name: "Marketing analytics", category: "Technical" },
      { id: "sk-4", name: "Team leadership", category: "Soft Skills" },
      { id: "sk-5", name: "Stakeholder communication", category: "Soft Skills" },
      { id: "sk-6", name: "HubSpot", category: "Tools" },
      { id: "sk-7", name: "Google Analytics 4", category: "Tools" },
      { id: "sk-8", name: "Looker Studio", category: "Tools" },
    ],
    projects: [
      {
        id: "pr-1",
        name: "Pipeline Intelligence Dashboard",
        description:
          "Built a self-serve reporting dashboard that gave sales and marketing a shared view of campaign-to-revenue performance.",
        technologies: "Looker Studio, BigQuery, HubSpot API",
        link: "ameliahart.com/work/pipeline-dashboard",
        github: "",
      },
    ],
    certifications: [
      {
        id: "ce-1",
        name: "Google Analytics 4 Certification",
        issuer: "Google",
        year: "2024",
        credentialId: "",
      },
      {
        id: "ce-2",
        name: "Professional Diploma in Digital Marketing",
        issuer: "CIM",
        year: "2019",
        credentialId: "",
      },
    ],
    languages: [
      { id: "lg-1", name: "English", level: "Native" },
      { id: "lg-2", name: "Spanish", level: "Professional working" },
    ],
    awards: [
      { id: "aw-1", title: "Campaign of the Year", issuer: "Northlight Software", year: "2023" },
    ],
    interests: ["Long-distance running", "Community mentoring", "Design podcasts"],
    references: [{ id: "rf-1", name: "Available on request", relation: "", contact: "" }],
  };
}
