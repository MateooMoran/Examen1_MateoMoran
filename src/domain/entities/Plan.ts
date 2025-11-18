export interface Plan {
  id: string;
  nombre_comercial: string;
  segmento: string;
  publico_objetivo?: string;
  precio: number;
  datos_moviles: string;
  minutos_voz: string;
  sms: string;
  velocidad_4g?: string;
  velocidad_5g?: string;
  redes_sociales?: string;
  whatsapp: string;
  llamadas_internacionales?: string;
  roaming?: string;
  activo: boolean;
  imagen_url?: string;
  created_at: string;
  updated_at: string;
}
