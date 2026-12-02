// O'QUV BO'LIMI — API javoblarining klient turlari (/api/edu-program, /api/edu-journal; server tomoni
// lib/courseProgram.ts va lib/eduJournal.ts).

export interface ProgramCatalogLevel {
  /** "" — bosqichsiz (umumiy). */
  level: string;
  program: { id: number; topics: number } | null;
  groups: number;
}
export interface ProgramCatalogCourse {
  id: number;
  name: string;
  levels: ProgramCatalogLevel[];
}

export interface ProgramTopicT {
  id: number;
  title: string;
  lessons: number;
}

export interface CourseProgramT {
  id: number;
  courseId: number;
  course: string;
  level: string;
  topics: ProgramTopicT[];
  updatedAt: string;
  by: string;
}

export interface ProgramGroupT {
  id: number;
  label: string;
  teacher: string;
  teacherShort: string;
  course: string;
  perWeek: number;
  passed: Record<string, string>;
  position: number;
  nextTopicId: number | null;
  nextDate: string | null;
}

export interface ProgramDetail {
  course: { id: number; name: string };
  level: string;
  program: CourseProgramT | null;
  groups: ProgramGroupT[];
}
