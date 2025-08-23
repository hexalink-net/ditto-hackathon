'use server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Interview } from '@/types/interview'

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