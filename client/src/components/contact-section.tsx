import { useState } from "react";
import { Mail, Phone, MapPin, Send, MessageCircle, User, FileText } from "lucide-react";
import { SiGithub, SiLinkedin, SiWhatsapp } from "react-icons/si";
import { PERSONAL_INFO } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export default function ContactSection() {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const [form, setForm] = useState<ContactForm>({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  
  const { toast } = useToast();

  const contactMutation = useMutation({
    mutationFn: async (data: ContactForm) => {
      // Using Formspree for static site form handling
      const response = await fetch("https://formspree.io/f/xandwwwl", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error("Failed to send message");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Message sent successfully!",
        description: "Thank you for reaching out. I'll get back to you soon.",
      });
      setForm({ name: "", email: "", subject: "", message: "" });
    },
    onError: () => {
      toast({
        title: "Failed to send message",
        description: "Please try again or contact me directly via email.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    contactMutation.mutate(form);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const contactInfo = [
    {
      icon: Mail,
      title: "Email",
      value: PERSONAL_INFO.email,
      href: `mailto:${PERSONAL_INFO.email}`,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/30"
    },
    {
      icon: Phone,
      title: "Phone",
      value: PERSONAL_INFO.phone,
      href: `tel:${PERSONAL_INFO.phone.replace(/[^0-9+]/g, '')}`,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/30"
    },
    {
      icon: MapPin,
      title: "Location",
      value: PERSONAL_INFO.location,
      href: null,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-100 dark:bg-purple-900/30"
    }
  ];

  const socialLinks = [
    {
      icon: SiGithub,
      href: PERSONAL_INFO.github,
      label: "GitHub",
      bgColor: "bg-gray-800 hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600"
    },
    {
      icon: SiLinkedin,
      href: PERSONAL_INFO.linkedin,
      label: "LinkedIn",
      bgColor: "bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600"
    },
    {
      icon: SiWhatsapp,
      href: PERSONAL_INFO.whatsapp,
      label: "WhatsApp",
      bgColor: "bg-green-500 hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-500"
    }
  ];

  return (
    <section id="contact" className="py-20 bg-white dark:bg-gray-900 relative overflow-hidden">
      {/* Background decorative elements */}
      <motion.div 
        className="absolute top-10 left-10 w-24 h-24 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-full opacity-30"
        animate={{ 
          scale: [1, 1.3, 1],
          rotate: [0, 180, 360]
        }}
        transition={{ 
          duration: 10, 
          repeat: Infinity, 
          ease: "linear" 
        }}
      />
      <motion.div 
        className="absolute bottom-10 right-10 w-20 h-20 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-full opacity-30"
        animate={{ 
          scale: [1, 1.2, 1],
          y: [0, -20, 0]
        }}
        transition={{ 
          duration: 6, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      />

      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="section-heading text-slate-800 dark:text-white"
          >
            Get In Touch
          </motion.h2>
          
          <div ref={ref} className="grid md:grid-cols-2 gap-12">
            {/* Contact Information */}
          <motion.div 
              initial={{ opacity: 0, x: -50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="space-y-8"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <h3 className="text-2xl font-semibold text-slate-800 dark:text-white mb-6">Let's Connect</h3>
                <p className="text-lg text-slate-600 dark:text-gray-300 leading-relaxed mb-8">
                  I'm always open to discussing new opportunities, collaborating on exciting projects, 
                  or simply having a conversation about technology and innovation. Feel free to reach out!
                </p>
              </motion.div>
              
              {/* Enhanced Contact Details */}
              <motion.div 
                className="space-y-6"
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                {contactInfo.map((info, index) => {
                  const Icon = info.icon;
                  const CardComponent = info.href ? motion.a : motion.div;
                  const cardProps = info.href ? {
                    href: info.href,
                    target: info.title === "Email" ? "_self" : "_blank",
                    rel: info.title === "Email" ? undefined : "noopener noreferrer"
                  } : {};
                  
                  return (
                    <CardComponent 
                      key={info.title}
                      {...cardProps}
                      className="flex items-center space-x-4 group enhanced-card p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 cursor-pointer"
                      initial={{ opacity: 0, x: -20 }}
                      animate={inView ? { opacity: 1, x: 0 } : {}}
                      transition={{ duration: 0.5, delay: 0.5 + (index * 0.1) }}
                      whileHover={{ 
                        x: 10,
                        scale: 1.02,
                        transition: { duration: 0.2 }
                      }}
                    >
                      <motion.div 
                        className={`w-12 h-12 ${info.bgColor} rounded-lg flex items-center justify-center`}
                        whileHover={{ 
                          rotate: 12,
                          scale: 1.1,
                          transition: { duration: 0.2 }
                        }}
                      >
                        <Icon className={`h-6 w-6 ${info.color} transition-transform duration-300 group-hover:scale-110`} />
                      </motion.div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-800 dark:text-white">{info.title}</h4>
                        <p className={`text-slate-600 dark:text-gray-300 ${info.href ? 'hover:text-blue-600 dark:hover:text-blue-400 transition-colors underline decoration-dotted underline-offset-4 hover:decoration-solid' : ''}`}>
                          {info.value}
                          {info.href && (
                            <span className="ml-2 text-blue-500 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              →
                            </span>
                          )}
                        </p>
                      </div>
                    </CardComponent>
                  );
                })}
              </motion.div>
              
              {/* Enhanced Social Links */}
              <motion.div 
                className="pt-8"
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.8 }}
              >
                <h4 className="font-semibold text-slate-800 dark:text-white mb-4">Follow Me</h4>
                <div className="flex space-x-4">
                  {socialLinks.map((social, index) => {
                    const Icon = social.icon;
                    return (
                  <motion.a 
                        key={social.label}
                        href={social.href} 
                    target="_blank" 
                    rel="noopener noreferrer"
                        className={`w-12 h-12 ${social.bgColor} text-white rounded-lg flex items-center justify-center transition-all duration-300 relative overflow-hidden`}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={inView ? { opacity: 1, scale: 1 } : {}}
                        transition={{ duration: 0.5, delay: 0.9 + (index * 0.1) }}
                        whileHover={{ 
                          scale: 1.15, 
                          rotate: 8,
                          transition: { duration: 0.2 }
                        }}
                    whileTap={{ scale: 0.95 }}
                  >
                        <Icon className="h-6 w-6 relative z-10" />
                        <motion.div
                          className="absolute inset-0 bg-white/20"
                          initial={{ x: "-100%" }}
                          whileHover={{ x: "100%" }}
                          transition={{ duration: 0.3 }}
                        />
                  </motion.a>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
            
            {/* Enhanced Contact Form */}
            <motion.div 
              className="bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-800 dark:to-gray-700 p-8 rounded-xl shadow-lg relative overflow-hidden border border-gray-100 dark:border-gray-600"
              initial={{ opacity: 0, x: 50 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.3 }}
              whileHover={{ 
                scale: 1.02,
                transition: { duration: 0.3 }
              }}
            >
              {/* Form background decoration */}
              <motion.div
                className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200/20 to-cyan-200/20 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-full"
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 180, 360]
                }}
                transition={{ 
                  duration: 8, 
                  repeat: Infinity, 
                  ease: "linear" 
                }}
              />

              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                {[
                  { name: "name", label: "Name", icon: User, placeholder: "Your full name" },
                  { name: "email", label: "Email", icon: Mail, placeholder: "your.email@example.com" },
                  { name: "subject", label: "Subject", icon: FileText, placeholder: "What's this about?" }
                ].map((field, index) => {
                  const Icon = field.icon;
                  return (
                    <motion.div
                      key={field.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={inView ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.5, delay: 0.4 + (index * 0.1) }}
                      className="relative"
                    >
                      <Label htmlFor={field.name} className="flex items-center space-x-2 text-gray-700 dark:text-gray-300">
                        <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span>{field.label}</span>
                      </Label>
                      <Input
                        id={field.name}
                        name={field.name}
                        type={field.name === "email" ? "email" : "text"}
                        required
                        value={form[field.name as keyof ContactForm]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        className="mt-1 transition-all duration-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
                      />
                    </motion.div>
                  );
                })}
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.7 }}
                  className="relative"
                >
                  <Label htmlFor="message" className="flex items-center space-x-2 text-gray-700 dark:text-gray-300">
                    <MessageCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span>Message</span>
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    className="mt-1 resize-none transition-all duration-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
                  />
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.8 }}
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                <Button 
                  type="submit" 
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white magnetic"
                  disabled={contactMutation.isPending}
                >
                  <Send className="mr-2 h-4 w-4" />
                  {contactMutation.isPending ? "Sending..." : "Send Message"}
                </Button>
                  </motion.div>
                </motion.div>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
