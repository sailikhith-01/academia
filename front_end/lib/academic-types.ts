export type ExamType = 'CAT1' | 'CAT2'
export type Tier = 'Excellent' | 'Good' | 'Average' | 'Below Average'
export interface StudentProfile { name: string; rollId: string; cgpa: number; department: string; semester: string }
export interface SubjectMark { id: string; name: string; marks: number }
export interface ExamSubmission { id: string; examType: ExamType; date: string; cgpa: number; subjects: SubjectMark[] }
export interface SyllabusTopic { id: string; subject: string; unit: string; title: string; completed: boolean }
export interface StudyBlock { time: string; subject: string; duration: string; kind: 'study' | 'break' }
export interface ScoredVideoRecommendation { title: string; channel: string; subject: string; score: number; topics: string[]; description: string; url: string }
