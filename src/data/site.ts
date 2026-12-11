/** Everything that identifies the site owner lives here, in one place. */
export const site = {
  name: "Praise Adeogun",
  title: "Frontend-Focused Software Engineer",
  intro:
    "I build responsive, pixel-perfect web applications using React, TypeScript and modern web technologies. I enjoy solving complex problems, writing clean and maintainable code, and creating intuitive experiences that make applications easier to use.",
  about: [
    "I'm a Computer Science student at the University of Ibadan and a software developer interested in building practical, user-focused applications. I enjoy working across the development process, from creating intuitive interfaces to understanding the systems and logic that power them.",
    "Through my software engineering internships at Crop2Cash and ShedaHouse, I've gained practical experience building web applications, developing interactive interfaces, integrating APIs, and working with data visualisation. I work with technologies such as React, JavaScript, TypeScript, and Tailwind CSS, while expanding my backend development skills with Python and Django through independent projects.",
    "I value thoughtful problem-solving, attention to detail, and continuously improving how I approach software development. I'm always interested in exploring new ideas and learning through hands-on projects.",
  ],
  location: "Ibadan, Nigeria",
  email: "spraiseadeogun2@gmail.com",
  phone: "+234 916 178 4554",
  phoneHref: "tel:+2349161784554",
  github: "https://github.com/Praise-Tech-Dev",
  linkedin: "https://www.linkedin.com/in/praise-adeogun-a008b72a6/",
  /**
   * RESUME: to update it, replace public/resume/Praise-Adeogun-Resume.pdf
   * (keep the file name) and redeploy. Or set VITE_RESUME_URL to an external link.
   */
  resumeUrl:
    import.meta.env.VITE_RESUME_URL || "/resume/Praise-Adeogun-Resume.pdf",
} as const;

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof navItems)[number]["id"];

/** The five technologies in the slim strip under the hero. */
export const heroStack = ["react", "typescript", "tailwind", "python", "django"] as const;
