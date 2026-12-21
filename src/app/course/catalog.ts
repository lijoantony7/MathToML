import type { Term } from './glossary';
export type Activity = {
  label: string;
  start: number;
  min: number;
  max: number;
  result: (n: number) => string;
  explanation: (n: number) => string;
};
export type Story = {
  id: string;
  title: string;
  topic: string;
  scene: string;
  question: string;
  answer: string;
  activity: Activity;
  idea: string;
  another: string;
  reason: string;
  math: (n: number) => string;
  python: (n: number) => string;
  codeHelp: string;
  terms: Term[];
  lab?: string;
};
import { foundations } from './foundations';
import { practice } from './practice';
export const stories: Story[] = [...foundations, ...practice];
