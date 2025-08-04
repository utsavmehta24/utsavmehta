import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactMessageSchema } from "@shared/schema";
import { z } from "zod";
import path from "path";
import fs from "fs";

export async function registerRoutes(app: Express): Promise<Server> {
  // Contact form submission
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(validatedData);
      res.json({ success: true, message: "Message sent successfully!" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          success: false, 
          message: "Validation error", 
          errors: error.errors 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to send message" 
        });
      }
    }
  });

  // Get contact messages (for admin use)
  app.get("/api/contact", async (req, res) => {
    try {
      const messages = await storage.getContactMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch messages" 
      });
    }
  });

  // Resume download endpoint
  app.get("/api/resume", (req, res) => {
    try {
      // In a real application, you would store the resume file in a public directory
      // For now, we'll create a simple text response
      const resumeContent = `
UTSAV SUNILKUMAR MEHTA
B.E. - Artificial Intelligence & Data Science
Ph: +91-9913816941
Email: utsavmehta24072003@gmail.com
Pune, Maharashtra, India - 411033

EDUCATION
Dr. D. Y. Patil Institute of Technology - 2026
B.E. - Artificial Intelligence & Data Science | CGPA: 8.81 / 10

PROJECTS
1. Eco Raddi - React-based scrap management platform
2. Casual Todos - Full-stack Todo application with authentication
3. Time Table - Android app for college lecture schedules
4. Data Encryption Centre - Flask cryptography web application
5. FundFlow - Python tool for mutual fund analysis

INTERNSHIPS
Vardhman Info. Services Pvt. Ltd. | Network Executive
25 Dec, 2024 - 24 May, 2025

For complete resume, please contact: utsavmehta24072003@gmail.com
      `;

      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', 'attachment; filename="Utsav_Mehta_Resume.txt"');
      res.send(resumeContent);
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: "Failed to download resume" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
