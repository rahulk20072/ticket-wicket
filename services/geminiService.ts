import { GoogleGenAI } from "@google/genai";
import { Ticket } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateTicketReply = async (ticket: Ticket): Promise<string> => {
  if (!apiKey) {
    console.warn("API_KEY is missing. Returning mock response.");
    return "This is a simulated AI response because the API Key is missing. Please check your environment configuration.";
  }

  const historyText = ticket.messages.map(m => 
    `${m.senderId === 'agent' ? 'Agent' : 'Customer'}: ${m.content}`
  ).join('\n');

  const prompt = `
    You are a professional, empathetic, and efficient customer support agent for a company called TicketWicket.
    
    Context:
    Ticket Subject: ${ticket.subject}
    Customer Name: ${ticket.customerName}
    Status: ${ticket.status}

    Conversation History:
    ${historyText}

    Task:
    Draft a helpful response to the customer. 
    - If the customer is reporting an issue, acknowledge it and offer a solution or next steps.
    - If the ticket is being resolved, thank them.
    - Keep it concise (under 150 words) but friendly.
    - Do not include "Subject:" or placeholders like "[Your Name]".
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "I'm having trouble generating a response right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I couldn't generate a suggestion at this time.";
  }
};
