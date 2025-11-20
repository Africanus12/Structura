export enum ViewType {
  EXTERIOR = 'Exterior Perspective',
  INTERIOR = 'Interior Key Space',
  PLAN = 'Architectural Floor Plan'
}

export interface GeneratedImage {
  id: string;
  url: string;
  type: ViewType;
  prompt: string;
  aspectRatio: string;
}

export interface Project {
  id: string;
  timestamp: number;
  originalPrompt: string;
  style: string;
  images: GeneratedImage[];
}

export interface ArchStyle {
  id: string;
  label: string;
  value: string;
  description: string;
}