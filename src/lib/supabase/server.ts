'use server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Interview, Candidate } from '@/types/interview'
import { Training } from '@/types/training'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

export async function createNewInterview(interview: Interview) {
  const supabase = await createClient();

  const { data, error } = await supabase.from('interviews')
  .insert([
    { 
      title: interview.title,
      description: interview.description,
      scoring_rules: interview.scoringRules,
    }
  ])
  .select('id');

  if (error) {
    console.error(error);
  }

  const interviewId = data?.[0]?.id;

  const { data: questions, error: questionsError } = await supabase
  .from('questions')
  .insert(interview.questions.map(question => ({
    interview_id: interviewId,
    text: question.question,
    expected_answer: question.expectedAnswer,
    weight: question.weight,
  })));

  if (questionsError) {
    console.error(questionsError);
  }

  return { data, error, questions, questionsError };
}

export async function createNewTraining(training: Training) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('trainings').insert([{
    title: training.title,
    description: training.description,
    scoring_rules: training.scoringRules,
  }])
  .select('id');;

  const trainingId = data?.[0]?.id;

  const { data: tasks, error: tasksError } = await supabase.from('tasks').insert(training.tasks.map(task => ({
    training_id: trainingId,
    text: task.text,
    expected_result: task.expectedAnswer,
    weight: task.weight,
  })));

  return { data, error, tasks, tasksError };
}

export async function getInterviews() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('interviews').select('id, title, description');
  return { data, error };
}

export async function getTrainings() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('trainings').select('id, title, description');
  return { data, error };
}

export async function getTrainingDetails(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('trainings').select('id, title, description, scoring_rules').eq('id', id).single();

  if (error) {
    console.error(error);
    return { data: null, error, tasks: null, tasksError: null };
  }

  const { data: tasks, error: tasksError } = await supabase.from('tasks').select('id, text, expected_result, weight').eq('training_id', id);
  
  // Transform the data to match our frontend interfaces
  const transformedTraining = data ? {
    id: data.id,
    title: data.title,
    description: data.description,
    scoringRules: data.scoring_rules
  } : null;

  const transformedTasks = tasks ? tasks.map(t => ({
    id: t.id,
    text: t.text,
    expectedAnswer: t.expected_result,
    weight: t.weight
  })) : null;

  return { 
    data: transformedTraining, 
    error, 
    tasks: transformedTasks, 
    tasksError 
  }; 
}

export async function getInterviewDetails(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('interviews').select('id, title, description, scoring_rules').eq('id', id).single();

  if (error) {
    console.error(error);
    return { data: null, error, questions: null, questionsError: null };
  }

  const { data: questions, error: questionsError } = await supabase.from('questions').select('id, text, expected_answer, weight').eq('interview_id', id);
  
  // Transform the data to match our frontend interfaces
  const transformedInterview = data ? {
    id: data.id,
    title: data.title,
    description: data.description,
    scoringRules: data.scoring_rules
  } : null;

  const transformedQuestions = questions ? questions.map(q => ({
    id: q.id,
    question: q.text,
    expectedAnswer: q.expected_answer,
    weight: q.weight
  })) : null;

  return { 
    data: transformedInterview, 
    error, 
    questions: transformedQuestions, 
    questionsError 
  }; 
}

export async function createCandidate(candidate: Candidate, interviewId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('candidates').insert([{
    interview_id: interviewId,
    full_name: candidate.fullName,
    email: candidate.email,
    experience: candidate.experience,
  }]);

  return { data, error };
}

export async function getCandidates(interviewId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('candidates')
    .select('id, full_name, email, experience, transcript, created_at')
    .eq('interview_id', interviewId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching candidates:', error);
    return { data: null, error };
  }

  // Transform data to match frontend interface
  const transformedCandidates = data ? data.map((candidate) => ({
    
    id: candidate.id,
    fullName: candidate.full_name,
    email: candidate.email,
    experience: candidate.experience,
    transcript: candidate.transcript,
    createdAt: candidate.created_at,
  })) : null;

  return { data: transformedCandidates, error: null };
}

export async function getEmployees(trainingId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('employees')
    .select('id, full_name, email, position, transcript, created_at')
    .eq('training_id', trainingId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching candidates:', error);
    return { data: null, error };
  }

  // Transform data to match frontend interface
  const transformedEmployees = data ? data.map((candidate) => ({
    
    id: candidate.id,
    fullName: candidate.full_name,
    email: candidate.email,
    position: candidate.position,
    transcript: candidate.transcript,
    createdAt: candidate.created_at,
  })) : null;

  return { data: transformedEmployees, error: null };
}

export async function getCandidateDetails(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('candidates').select('id, full_name, email, experience, transcript, created_at').eq('id', id).single();

  const { data: interview_scores, error: interview_scores_error } = await supabase.from('interview_scores').select('id, total_score, detail_scores').eq('candidate_id', id).single();
  
  return { data, error, interview_scores, interview_scores_error };
}

export async function getEmployeeDetails(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('employees').select('id, full_name, email, position, transcript, created_at').eq('id', id).single();

  const { data: training_scores, error: training_scores_error } = await supabase.from('training_scores').select('id, total_score, detail_scores').eq('employee_id', id).single();
  return { data, error, training_scores, training_scores_error };
}

export async function getFileUrl(fileName: string, bucketname: string) {
  const supabase = await createClient();
  const { data } = supabase
  .storage
  .from(bucketname)
  .getPublicUrl(fileName)

  return data;
}

export async function updateTranscript(id: string, transcript: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('candidates').update({ transcript: transcript }).eq('id', id);
  return { data, error };
}

export async function updateEmployeeTranscript(id: string, transcript: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('employees').update({ transcript: transcript }).eq('id', id);
  return { data, error };
}

export async function updateCandidateScore(candidate_id: string, total_score: number, detail_scores: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('interview_scores').insert([{
    candidate_id: candidate_id,
    total_score: total_score,
    detail_scores: detail_scores
  }]);
  return { data, error };
}

export async function updateEmployeeScore(employee_id: string, total_score: number, detail_scores: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('training_scores').insert([{
    employee_id: employee_id,
    total_score: total_score,
    detail_scores: detail_scores
  }]);
  return { data, error };
}

export async function getCandidatesWithScores(interview_id: string) {
  const supabase = await createClient();
  
  // First get all candidates for this interview
  const { data: candidates, error: candidatesError } = await supabase
    .from('candidates')
    .select('id, full_name, email')
    .eq('interview_id', interview_id);

  if (candidatesError) {
    console.error('Error fetching candidates:', candidatesError);
    return { data: null, error: candidatesError };
  }

  if (!candidates || candidates.length === 0) {
    return { data: [], error: null };
  }

  const { data: interview_scores, error: interview_scores_error } = await supabase.from('interview_scores').select('id, candidate_id, total_score');

  if (interview_scores_error) {
    console.error('Error fetching interview scores:', interview_scores_error);
    return { data: null, error: interview_scores_error };
  }

  const candidatesWithScores = candidates
    .map(candidate => ({
      id: candidate.id,
      fullName: candidate.full_name,
      email: candidate.email,
      totalScore: interview_scores.find(score => score.candidate_id === candidate.id)?.total_score || 0
    }))
    .sort((a, b) => b.totalScore - a.totalScore);

  return { data: candidatesWithScores, error: null };
}

export async function getEmployeesWithScores(training_id: string) {
  const supabase = await createClient();
  
  // First get all employees for this training
  const { data: employees, error: employeesError } = await supabase
    .from('employees')
    .select('id, full_name, email')
    .eq('training_id', training_id);

  if (employeesError) {
    console.error('Error fetching employees:', employeesError);
    return { data: null, error: employeesError };
  }

  if (!employees || employees.length === 0) {
    return { data: [], error: null };
  }

  const { data: training_scores, error: training_scores_error } = await supabase.from('training_scores').select('id, employee_id, total_score');

  if (training_scores_error) {
    console.error('Error fetching training scores:', training_scores_error);
    return { data: null, error: training_scores_error };
  }

  const employeesWithScores = employees
    .map(employee => ({
      id: employee.id,
      fullName: employee.full_name,
      email: employee.email,
      totalScore: training_scores.find(score => score.employee_id === employee.id)?.total_score || 0
    }))
    .sort((a, b) => b.totalScore - a.totalScore);

  return { data: employeesWithScores, error: null };
}