export interface EventInfo {
  date: string;
  venue: string;
  openTo: string;
  time: string;
}

export const EVENT_DETAILS: EventInfo = {
  date: "25th July 2026",
  venue: "M105 Science Block",
  openTo: "Physics Students",
  time: "9:00 AM Onwards",
};

export interface PhysicsFormula {
  id: string;
  formula: string;
  label: string;
  top: string;
  left: string;
  scale?: number;
}

export const HERO_FORMULAS: PhysicsFormula[] = [
  {
    id: "lift",
    formula: "L = ½ ρ v² S C_L",
    label: "LIFT EQUATION",
    top: "16%",
    left: "64%",
    scale: 1.1,
  },
  {
    id: "drag",
    formula: "D = ½ ρ v² S C_D",
    label: "DRAG EQUATION",
    top: "42%",
    left: "84%",
    scale: 1.0,
  },
  {
    id: "force",
    formula: "F = m · a",
    label: "NEWTON'S SECOND LAW",
    top: "60%",
    left: "74%",
    scale: 1.15,
  },
  {
    id: "pressure",
    formula: "P = F / A",
    label: "PRESSURE",
    top: "68%",
    left: "54%",
    scale: 1.05,
  },
  {
    id: "bernoulli",
    formula: "P + ½ ρ v² + ρgh = C",
    label: "BERNOULLI'S EQUATION",
    top: "28%",
    left: "40%",
    scale: 0.9,
  },
  {
    id: "reynolds",
    formula: "Re = (ρ · v · L) / μ",
    label: "REYNOLDS NUMBER",
    top: "78%",
    left: "32%",
    scale: 0.85,
  }
];

export const COURSES = [
  "BSc CSPHEL"
];

export const YEARS = ["1st Year", "2nd Year", "3rd Year"];
export const SECTIONS = ["Section A", "Section B"];
