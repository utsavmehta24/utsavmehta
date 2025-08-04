import mongoose from 'mongoose';
import { type ContactMessage } from '@shared/schema';

const contactMessageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  id: {
    type: String,
    required: true,
    unique: true,
  },
});

export const ContactMessageModel = mongoose.model<ContactMessage>('ContactMessage', contactMessageSchema);
