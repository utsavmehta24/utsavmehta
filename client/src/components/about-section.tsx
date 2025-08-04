import { Download } from "lucide-react";
import { PERSONAL_INFO, CURRENT_EXPERIENCE } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export default function AboutSection() {
  const handleResumeDownload = () => {
    const resumePath = '/attached_assets/Resume 5a_1754242529136.pdf';
    const link = document.createElement('a');
    link.href = resumePath;
    link.download = 'Utsav_Mehta_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section id="about" className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="section-heading">About Me</h2>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <img 
                src="https://images.unsplash.com/photo-1677442136019-21780ecad995?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Artificial intelligence technology" 
                className="rounded-xl shadow-lg w-full hover:scale-105 transition-transform duration-300"
              />
            </div>
            
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold text-slate-800 mb-4">
                Passionate AI & Data Science Student
              </h3>
              <p className="text-lg text-slate-600 leading-relaxed">
                I'm currently pursuing my B.E. in Artificial Intelligence & Data Science at {PERSONAL_INFO.institution}, 
                maintaining a strong academic record with a CGPA of {PERSONAL_INFO.cgpa}/10.
              </p>
              <p className="text-lg text-slate-600 leading-relaxed">
                Currently gaining hands-on experience as a {CURRENT_EXPERIENCE.title} at {CURRENT_EXPERIENCE.company}, 
                where I'm developing expertise in cloud infrastructure, networking, and IT security.
              </p>
              
              {/* Key Stats */}
              <div className="grid grid-cols-2 gap-6 mt-8">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">{PERSONAL_INFO.cgpa}</div>
                  <div className="text-sm text-slate-500">CGPA / 10</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">6+</div>
                  <div className="text-sm text-slate-500">Projects</div>
                </div>
              </div>
              
              {/* Resume Download */}
              <div className="pt-6">
                <Button 
                  onClick={handleResumeDownload}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Resume
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
