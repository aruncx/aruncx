export type CollectionName =
  | 'profile'
  | 'projects'
  | 'fdps'
  | 'resources'
  | 'subjects'
  | 'modules'
  | 'publications'
  | 'achievements'
  | 'blog'
  | 'social'
  | 'settings'
  | 'logs';

export interface ProfileData {
  id: string;
  name: string;
  designation: string;
  department: string;
  institution: string;
  location: string;
  tagline: string;
  alt_tagline: string;
  short_bio: string;
  full_bio: string;
  career_journey: string;
  teaching_experience: string;
  teaching_philosophy: string;
  research_interests: string[];
  technical_interests: string[];
  skills: string[];
  tools: string[];
  academic_contributions: string;
  subjects_handled: string[];
  lab_courses: string[];
  profile_photo_url: string;
  cv_url: string;
  years_experience: number;
  custom_stats_json: Record<string, string | number | boolean>;
  updated_at: string;
}

export const PROJECT_CATEGORIES = [
  'Web Applications',
  'Chrome Extensions',
  'Educational Tools',
  'Engineering Projects',
  'Automation',
  'Other Projects',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory | string;
  short_description: string;
  detailed_description: string;
  screenshot_url: string;
  technologies: string[];
  key_features: string[];
  status: string;
  live_url: string;
  github_url: string;
  project_date: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export const FDP_CATEGORIES = [
  'FDP Attended',
  'FDP Conducted',
  'Workshops',
  'Conferences',
  'Guest Lectures',
  'Training Programmes',
  'Technical Events',
] as const;

export type FdpCategory = (typeof FDP_CATEGORIES)[number];

export interface FdpWorkshop {
  id: string;
  title: string;
  institution: string;
  category: FdpCategory | string;
  role: 'Participant' | 'Organizer' | 'Resource Person' | string;
  start_date: string;
  end_date: string;
  duration: string;
  description: string;
  photo_url: string;
  certificate_url: string;
  external_url: string;
  year: string;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export const RESOURCE_CATEGORIES = [
  'Lecture Notes',
  'Module-wise Notes',
  'Previous Question Papers',
  'Question Banks',
  'Laboratory Manuals',
  'Laboratory Experiments',
  'Presentations',
  'Assignments',
  'Reference Materials',
  'Video Tutorials',
] as const;

export const DEPARTMENTS = ['EEE', 'ECE', 'CSE', 'ME', 'CE', 'AI & ML', 'MCA'] as const;
export const SEMESTERS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'] as const;
export const EXAM_TYPES = ['Regular', 'Supplementary', 'Improvement', 'Internal/Series Examination'] as const;

export interface TeachingResource {
  id: string;
  title: string;
  subject_id: string;
  subject_code: string;
  subject_name: string;
  department: string;
  semester: string;
  scheme: string;
  module_number: string;
  module_name: string;
  category: string;
  description: string;
  drive_url: string;
  file_type: string;
  file_size: string;
  academic_year: string;
  exam_type: string;
  exam_year: string;
  upload_date: string;
  downloads_count: number;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  department: string;
  semester: string;
  scheme: string;
  credits: string;
  description: string;
  syllabus_url: string;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SubjectModule {
  id: string;
  subject_id: string;
  module_number: string;
  title: string;
  description: string;
  topics: string[];
  published: boolean;
  created_at: string;
  updated_at: string;
}

export const PUBLICATION_CATEGORIES = [
  'Journal Publications',
  'Conference Publications',
  'Patents',
  'Research Projects',
  'Collaborations',
  'Technical Presentations',
] as const;

export interface Publication {
  id: string;
  title: string;
  category: string;
  authors: string;
  venue: string;
  year: string;
  doi: string;
  abstract: string;
  publication_url: string;
  pdf_url: string;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  title: string;
  category: string;
  issuer: string;
  date: string;
  description: string;
  certificate_url: string;
  external_url: string;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export const BLOG_CATEGORIES = [
  'Engineering Tutorials',
  'Electrical Engineering Concepts',
  'AI and Technology',
  'Educational Tools',
  'Software Development',
  'Digital Productivity',
  'Teaching Experiences',
] as const;

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  cover_image_url: string;
  published_date: string;
  short_description: string;
  content: string;
  tags: string[];
  seo_title: string;
  seo_description: string;
  reading_time: string;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string;
  is_email: boolean;
  sort_order: number;
  published: boolean;
  updated_at: string;
}

export interface SiteSetting {
  key: string;
  value: string;
  description: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  collection: string;
  record_id: string;
  summary: string;
}

export interface LocalStoreShape {
  profile: ProfileData[];
  projects: Project[];
  fdps: FdpWorkshop[];
  resources: TeachingResource[];
  subjects: Subject[];
  modules: SubjectModule[];
  publications: Publication[];
  achievements: Achievement[];
  blog: BlogPost[];
  social: SocialLink[];
  settings: SiteSetting[];
  logs: ActivityLog[];
}
