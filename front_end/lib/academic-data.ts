import type { ExamSubmission, ScoredVideoRecommendation, StudentProfile, SyllabusTopic } from './academic-types'
export const student: StudentProfile = { name: 'Aarav Mehta', rollId: 'CS-2024-084', cgpa: 8.4, department: 'Computer Science & Engineering', semester: 'Semester 4' }
export const initialSubmissions: ExamSubmission[] = [
  { id: 's1', examType: 'CAT1', date: 'Feb 12, 2025', cgpa: 8.1, subjects: [{id:'a',name:'Data Structures',marks:36},{id:'b',name:'Operating Systems',marks:32},{id:'c',name:'Database Management',marks:41},{id:'d',name:'Linear Algebra',marks:38}] },
  { id: 's2', examType: 'CAT2', date: 'Apr 08, 2025', cgpa: 8.4, subjects: [{id:'a',name:'Data Structures',marks:42},{id:'b',name:'Operating Systems',marks:35},{id:'c',name:'Database Management',marks:44},{id:'d',name:'Linear Algebra',marks:40}] },
]
export const topics: SyllabusTopic[] = [
  ...[['Data Structures','Trees & traversals'],['Data Structures','Hashing and collision resolution'],['Data Structures','Graph algorithms'],['Operating Systems','Process scheduling'],['Operating Systems','Virtual memory'],['Operating Systems','Deadlocks'],['Database Management','Relational algebra'],['Database Management','Normalization'],['Database Management','Transaction processing'],['Linear Algebra','Eigenvalues & eigenvectors'],['Linear Algebra','Vector spaces'],['Linear Algebra','Linear transformations']].map(([subject,title],i)=>({id:`topic-${i}`,subject,unit:`Unit ${Math.floor(i/3)+1}`,title,completed:[0,3,6,9].includes(i)} as SyllabusTopic))
]
export const videoRecommendations: ScoredVideoRecommendation[] = [
 {title:'Operating Systems: Complete Course',channel:'Neso Academy',subject:'Operating Systems',score:96,topics:['Process scheduling','Virtual memory','Deadlocks'],description:'A structured walkthrough that maps closely to your course units and reinforces the topics to revisit.',url:'https://www.youtube.com/results?search_query=operating+systems+neso+academy'},
 {title:'Graph Algorithms & Data Structures',channel:'Abdul Bari',subject:'Data Structures',score:93,topics:['Graph algorithms','Trees & traversals'],description:'Clear visual explanations for core graph and tree concepts in your syllabus.',url:'https://www.youtube.com/results?search_query=graph+algorithms+abdul+bari'},
 {title:'Database Systems Full Course',channel:'freeCodeCamp.org',subject:'Database Management',score:89,topics:['Normalization','Transaction processing'],description:'Connects relational theory to practical database design and transaction workflows.',url:'https://www.youtube.com/results?search_query=database+systems+full+course'},
 {title:'Linear Algebra — Essence of Eigenvectors',channel:'3Blue1Brown',subject:'Linear Algebra',score:87,topics:['Eigenvalues & eigenvectors','Vector spaces'],description:'Intuitive visual lessons to make abstract linear algebra topics easier to retain.',url:'https://www.youtube.com/results?search_query=3blue1brown+linear+algebra'}
]
export const coursePdfs = [
 {name:'Data Structures',file:'CS204_Data_Structures_Syllabus.pdf',units:5,topics:12,updated:'Oct 14, 2025',color:'violet'},
 {name:'Operating Systems',file:'CS206_Operating_Systems_Syllabus.pdf',units:5,topics:14,updated:'Oct 12, 2025',color:'sky'},
 {name:'Database Management',file:'CS208_Database_Management.pdf',units:4,topics:10,updated:'Oct 10, 2025',color:'emerald'},
 {name:'Linear Algebra',file:'MA202_Linear_Algebra_Syllabus.pdf',units:4,topics:9,updated:'Oct 08, 2025',color:'amber'},
]
