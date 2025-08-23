import { type ContactMessage, type InsertContactMessage } from "@shared/schema";
import { randomUUID } from "crypto";
import { ContactMessageModel } from "./models/ContactMessage";

export interface IStorage {
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  getContactMessages(): Promise<ContactMessage[]>;
}

export class MongoDBStorage implements IStorage {
  async createContactMessage(insertMessage: InsertContactMessage): Promise<ContactMessage> {
    const id = randomUUID();
    const message: ContactMessage = { 
      ...insertMessage, 
      id, 
      createdAt: new Date() 
    };
    
    const newMessage = new ContactMessageModel(message);
    await newMessage.save();
    return message;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    const messages = await ContactMessageModel.find().sort({ createdAt: -1 });
    return messages;
  }
}
