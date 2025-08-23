import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { scoringRules, transcript, questions } = await request.json();

    const promptInstructions = `
    You are an interview scoring assistant.  
    You will receive:
    1. A set of scoring rules.
    2. The transcript of an interview (interviewer questions + candidate answers).
    3. The expected format for your output.

    Your task:
    - Evaluate the candidate's answers strictly based on the scoring rules.
    - Give each questions a numerical score according to the rules between 1-100.
    - Provide a brief reasoning for each score.
    - At the end, provide an overall evaluation.
    - Calculate the total score for the interview based on the scores and the weight of the questions (weight of a question is only between 1 - 10).

    ---
    [Questions]
    ${questions}

    [Scoring Rules]
    ${scoringRules}

    [Transcript]
    ${transcript}

    [Expected Output Format]
    {
        "totalScore": 80,
        "reasoning": "The candidate excellently answered the question about their previous experience in sales, and provided a clear example of how they handled a difficult customer. However, they could have improved their answer on the question about their strengths and weaknesses by providing more specific examples.",
        "details": [
            {
                "id": "1",
                "question": "Question 1",
                "score": 80,
                "reasoning": "The candidate excellently answered the question about their previous experience in sales, and provided a clear example of how they handled a difficult customer. However, they could have improved their answer on the question about their strengths and weaknesses by providing more specific examples."
            },
            {
                "id": "2",
                "question": "Question 2",
                "score": 90,
                "reasoning": "The candidate excellently answered the question about their previous experience in sales, and provided a clear example of how they handled a difficult customer. However, they could have improved their answer on the question about their strengths and weaknesses by providing more specific examples."
            }
        ]
    }
    `;

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: promptInstructions
        },
        {
          role: 'user',
          content: 'Provide the output in the expected format'
        }
      ],
      temperature: 0.7,
    });

    const result = response.choices[0]?.message?.content;
    console.log('Scoring result:', result);

    return NextResponse.json({ 
      success: true, 
      result: result 
    });

  } catch (error) {
    console.error('Error scoring interview:', error);
    return NextResponse.json(
      { error: 'Failed to score interview' },
      { status: 500 }
    );
  }
}
