// ============================================================================
// ProUp 2.0 — TypeScript Interfaces
// Matches backend Pydantic schemas exactly.
// ============================================================================

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export interface UserSummary {
  user_id: number;
  email: string;
  role: string;
  verification_status?: string;
  organization_id?: number;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: UserSummary;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SkillProficiencyInput {
  skill_id: number;
  proficiency: string;
}

export interface StudentRegisterRequest {
  email: string;
  password: string;
  name: string;
  college_id?: number;
  github_url?: string;
  linkedin_url?: string;
  bio?: string;
  skills?: SkillProficiencyInput[];
}

export interface OrganizationInput {
  name: string;
  cin: string;
  email: string;
  website?: string;
}

export interface OrganizerRegisterRequest {
  email: string;
  password: string;
  organization: OrganizationInput;
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

export interface OrganizationBrief {
  organization_id: number;
  name: string;
  website?: string;
}

export interface EventResponse {
  event_id: number;
  organization_id: number;
  created_by: number;
  title: string;
  description: string;
  event_type: string;
  event_mode: string;
  event_date: string;
  registration_deadline: string;
  location?: string;
  max_participants?: number;
  status: string;
  created_at: string;
  organization?: OrganizationBrief;
  rounds_count?: number;
}

export interface EventCreate {
  title: string;
  description: string;
  event_type: string;
  event_mode: string;
  event_date: string;
  registration_deadline: string;
  location?: string;
  max_participants?: number;
}

export interface EventUpdate {
  title?: string;
  description?: string;
  event_type?: string;
  event_mode?: string;
  event_date?: string;
  registration_deadline?: string;
  location?: string;
  max_participants?: number;
}

// ---------------------------------------------------------------------------
// Rounds
// ---------------------------------------------------------------------------

export interface RoundResponse {
  round_id: number;
  event_id: number;
  round_number: number;
  name: string;
  round_type: string;
  description?: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  total_marks: number;
  passing_marks: number;
  status: string;
}

// ---------------------------------------------------------------------------
// Student
// ---------------------------------------------------------------------------

export interface SkillResponse {
  skill_id: number;
  name: string;
}

export interface StudentSkillResponse {
  skill_id: number;
  name: string;
  proficiency: string;
}

export interface CollegeResponse {
  college_id: number;
  name: string;
  location?: string;
}

export interface StudentProfileResponse {
  user_id: number;
  name: string;
  email: string;
  college?: CollegeResponse;
  github_url?: string;
  coding_platform_url?: string;
  linkedin_url?: string;
  resume_url?: string;
  bio?: string;
  skills: StudentSkillResponse[];
}

export interface StudentProfileUpdate {
  name?: string;
  college_id?: number;
  github_url?: string;
  coding_platform_url?: string;
  linkedin_url?: string;
  resume_url?: string;
  bio?: string;
}

export interface AddSkillRequest {
  skill_id: number;
  proficiency: string;
}

// ---------------------------------------------------------------------------
// Achievements
// ---------------------------------------------------------------------------

export interface StudentAchievementResponse {
  id: number;
  achievement_id: number;
  name: string;
  description?: string;
  event_id?: number;
  event_title?: string;
  certificate_url?: string;
  awarded_at?: string;
}

export interface PointsBreakdownResponse {
  attendance_points: number;
  podium_points: number;
  rank_1_count: number;
  rank_2_count: number;
  rank_3_count: number;
}

export interface StudentAchievementsOverviewResponse {
  events_attended: number;
  events_won: number;
  points_earned: number;
  achievements_count: number;
  breakdown?: PointsBreakdownResponse;
  achievements: StudentAchievementResponse[];
}

export interface StudentRegistrationResponse {
  registration_id: number;
  event_id: number;
  event_title: string;
  event_date?: string;
  status: string;
  registered_at?: string;
}

// ---------------------------------------------------------------------------
// Assessment
// ---------------------------------------------------------------------------

export interface OptionResponse {
  option_id: number;
  option_text: string;
  is_correct?: boolean;
}

export interface QuestionResponse {
  question_id: number;
  assessment_id: number;
  question_text: string;
  question_type: string;
  marks: number;
  negative_marks: number;
  options: OptionResponse[];
}

export interface SingleAnswerSubmission {
  question_id: number;
  selected_option_id: number;
}

export interface AssessmentSubmitRequest {
  submissions: SingleAnswerSubmission[];
}

export interface AssessmentResultResponse {
  result_id?: number;
  assessment_id: number;
  student_id: number;
  score: number;
  total_marks: number;
  percentage: number;
  passed: boolean;
  rank?: number;
}

// ---------------------------------------------------------------------------
// Coding
// ---------------------------------------------------------------------------

export interface TestCaseResponse {
  test_case_id: number;
  problem_id: number;
  input_data: string;
  expected_output?: string;
  marks: number;
  is_hidden: boolean;
}

export interface CodingProblemResponse {
  problem_id: number;
  assessment_id: number;
  title: string;
  description: string;
  input_format?: string;
  output_format?: string;
  constraints?: string;
  difficulty: string;
  test_cases: TestCaseResponse[];
}

export interface CodeSubmissionRequest {
  language: string;
  source_code: string;
}

export interface CodeSubmissionResponse {
  submission_id: number;
  problem_id: number;
  language: string;
  status: string;
  test_cases_passed: number;
  total_test_cases: number;
  score: number;
}

// ---------------------------------------------------------------------------
// Generic
// ---------------------------------------------------------------------------

export interface APIResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  total: number;
  page: number;
  limit: number;
  items: T[];
}

// ---------------------------------------------------------------------------
// Blogs & Admin
// ---------------------------------------------------------------------------

export interface BlogResponse {
  blog_id: number;
  author_id: number;
  author_email?: string;
  title: string;
  content: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface BlogCreateRequest {
  title: string;
  content: string;
  status?: string;
}

export interface MyEventResponse extends EventResponse {
  is_approved: boolean;
  rejection_reason?: string;
  registrations_count: number;
  present_count: number;
}

export interface PendingOrganizer {
  user_id: number;
  email: string;
  organization_id: number;
  organization_name: string;
  cin: string;
  website?: string;
  verification_status: string;
}

export interface PendingEvent {
  event_id: number;
  title: string;
  description: string;
  event_type: string;
  event_mode: string;
  event_date: string;
  registration_deadline: string;
  status: string;
  organization_name: string;
  creator_email: string;
}

export interface PlatformAnalyticsResponse {
  total_students: number;
  total_organizers: number;
  total_events: number;
  total_registrations: number;
  total_shortlisted: number;
  total_hired: number;
  active_events: number;
}
