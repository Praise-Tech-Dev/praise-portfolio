import type { TechId } from "@/lib/tech";

export interface ExpertiseGroup {
  id: "frontend" | "backend" | "ai";
  title: string;
  /** Honest level label, shown with the group. */
  level: string;
  note: string;
  items: TechId[];
}

export const expertise: ExpertiseGroup[] = [
  {
    id: "frontend",
    title: "Frontend Development",
    level: "Primary focus",
    note: "Building responsive interfaces and interactive web experiences, with attention to usability, maintainability, and clean component structure.",
    items: [
      "react",
      "javascript",
      "typescript",
      "html5",
      "css3",
      "tailwind",
      "vite",
      "reactRouter",
      "tanstackQuery",
      "tanstackStore",
      "recharts",
    ],
  },
  {
    id: "backend",
    title: "Backend Development",
    level: "Developing",
    note: "Developing application logic, working with databases, and building the server-side functionality that powers web applications with Django.",
    items: [
      "python",
      "django",
      "drf",
      "sqlite",
      "postgresql",
      "restApi",
      "postman",
    ],
  },
  {
    id: "ai",
    title: "AI & Computer Vision",
    level: "Exploring",
    note: "Exploring machine learning and computer vision through practical projects and continued learning.",
    items: ["python", "tensorflow", "yolo", "colab"],
  },
];
