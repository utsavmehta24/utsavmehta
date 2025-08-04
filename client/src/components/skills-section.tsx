import { Code, Layers, Cloud, Brain, Globe, Smartphone } from "lucide-react";
import { SKILLS } from "@/lib/constants";

const skillCategories = [
  {
    title: "Programming",
    icon: Code,
    color: "text-blue-500",
    bgColor: "bg-blue-100",
    skills: SKILLS.programming
  },
  {
    title: "Frameworks",
    icon: Layers,
    color: "text-cyan-500",
    bgColor: "bg-cyan-100",
    skills: SKILLS.frameworks
  },
  {
    title: "Cloud & DevOps",
    icon: Cloud,
    color: "text-green-500",
    bgColor: "bg-green-100",
    skills: SKILLS.cloud
  },
  {
    title: "AI & Data Science",
    icon: Brain,
    color: "text-purple-500",
    bgColor: "bg-purple-100",
    skills: SKILLS.ai
  },
  {
    title: "Web Development",
    icon: Globe,
    color: "text-orange-500",
    bgColor: "bg-orange-100",
    skills: SKILLS.web
  },
  {
    title: "Mobile Development",
    icon: Smartphone,
    color: "text-indigo-500",
    bgColor: "bg-indigo-100",
    skills: SKILLS.mobile
  }
];

export default function SkillsSection() {
  return (
    <section id="skills" className="py-20 bg-slate-50">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="section-heading">Skills & Technologies</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {skillCategories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <div key={index} className="bg-white p-6 rounded-xl shadow-lg hover-lift">
                  <div className="flex items-center mb-4">
                    <div className={`p-2 rounded-lg ${category.bgColor} mr-3`}>
                      <IconComponent className={`h-6 w-6 ${category.color}`} />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-800">{category.title}</h3>
                  </div>
                  <div className="space-y-3">
                    {category.skills.map((skill, skillIndex) => (
                      <div key={skillIndex} className="flex items-center justify-between">
                        <span className="text-slate-600 font-medium">{skill.name}</span>
                        <div className="w-20 skill-bar">
                          <div 
                            className="skill-fill"
                            style={{ width: `${skill.level}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
