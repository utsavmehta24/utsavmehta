import { Award, Cloud, Brain, Bot } from "lucide-react";
import { SiAmazon } from "react-icons/si";
import { CERTIFICATIONS, CURRENT_EXPERIENCE } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";

const iconMap = {
  aws: SiAmazon,
  brain: Brain,
  cloud: Cloud,
  robot: Bot
};

export default function CertificationsSection() {
  return (
    <section className="py-20 bg-slate-50">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="section-heading">Certifications & Achievements</h2>
          
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {CERTIFICATIONS.map((cert, index) => {
              const IconComponent = iconMap[cert.icon as keyof typeof iconMap] || Award;
              
              return (
                <div key={index} className="bg-white p-6 rounded-xl shadow-lg hover-lift">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <IconComponent className="h-8 w-8 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-800 mb-2">{cert.title}</h3>
                      <p className="text-slate-600 text-sm mb-3 leading-relaxed">
                        {cert.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {cert.technologies.map((tech, techIndex) => (
                          <Badge key={techIndex} variant="outline" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Current Experience */}
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-8 rounded-xl">
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-4">Current Experience</h3>
              <div className="max-w-3xl mx-auto">
                <h4 className="text-xl font-semibold mb-2">{CURRENT_EXPERIENCE.title}</h4>
                <p className="text-lg mb-2">{CURRENT_EXPERIENCE.company}</p>
                <p className="text-blue-200 mb-4">{CURRENT_EXPERIENCE.duration}</p>
                <p className="text-blue-100 leading-relaxed">
                  {CURRENT_EXPERIENCE.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
