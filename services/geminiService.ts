
import { GoogleGenAI } from "@google/genai";
import { Vehicle, Transaction } from "../types";

export const getFleetInsights = async (vehicle: Vehicle, transactions: Transaction[], periodLabel: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const totalVersement = transactions
    .filter(t => t.type === 'VERSEMENT')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalDepense = transactions
    .filter(t => t.type === 'DEPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const prompt = `
    En tant qu'expert en gestion de flotte de transport, analyse les données de la période "${periodLabel}" pour le chauffeur ${vehicle.driverName} (Véhicule: ${vehicle.plateNumber}):
    
    - Chiffre d'affaires (Versements): ${totalVersement.toLocaleString()} CFA
    - Dépenses: ${totalDepense.toLocaleString()} CFA
    - Solde sur la période: ${(totalVersement - totalDepense).toLocaleString()} CFA
    - Nombre de transactions: ${transactions.length}
    
    Fournis une analyse concise en français sur la performance de cette période spécifique, identifie si les dépenses sont proportionnelles aux revenus et donne un conseil pour optimiser la rentabilité.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Désolé, je ne peux pas générer d'analyses pour le moment.";
  }
};
