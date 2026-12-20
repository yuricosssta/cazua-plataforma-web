// FrontEnd/src/components/landing/landingConstants.ts
export const WHATSAPP_NUMBER = "5531993533148";

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_PRO_URL = buildWhatsAppUrl(
  "Olá! Gostaria de saber mais sobre o Plano PRO do Sistema Cazuá para minha operação."
);

export const WHATSAPP_ENTERPRISE_URL = buildWhatsAppUrl(
  "Olá! Gostaria de conversar sobre o Plano Enterprise (múltiplas empresas, integrações ou setor público) do Sistema Cazuá."
);

export const WHATSAPP_COMMERCIAL_URL = buildWhatsAppUrl(
  "Olá! Conheci o Sistema Cazuá pelo site e gostaria de falar com o time comercial."
);
