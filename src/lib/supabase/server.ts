'use server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Interview, Candidate } from '@/types/interview'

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

export async function getInterviews() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('interviews').select('id, title, description');
  return { data, error };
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

export async function getCandidateDetails(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('candidates').select('id, full_name, email, experience, transcript, created_at').eq('id', id).single();
  return { data, error };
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

export async function updateCandidateScore(candidate_id: string, total_score: number, detail_scores: any) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('interview_scores').insert([{
    candidate_id: candidate_id,
    total_score: total_score,
    detail_scores: detail_scores
  }]);
  return { data, error };
}