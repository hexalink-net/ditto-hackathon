"use client";

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { RealtimeAgent, RealtimeSession } from '@openai/agents/realtime';
import type { RealtimeItem } from '@openai/agents/realtime';
import { Button } from '@/components/ui/button';
import { updateTranscript } from '@/lib/supabase/server';
import { getInterviewDetails } from '@/lib/supabase/server';
import { updateCandidateScore } from '@/lib/supabase/server';

// Interfaces for transcript data structure
interface TranscriptContentItem {
  type: 'input_text' | 'audio' | 'input_audio';
  text?: string;
  transcript?: string;
}

interface TranscriptMessage {
  itemId: string;
  previousItemId?: string | null;
  type: 'message';
  role: 'user' | 'assistant';
  status: 'completed' | 'in_progress';
  content: TranscriptContentItem[];
}

export default function AiInterviewPage() {
  const searchParams = useSearchParams();
  
  // Extract parameters from URL
  const interviewId = searchParams.get('interviewId') || '';
  const candidateId = searchParams.get('candidateId') || '';
  const candidateName = searchParams.get('candidateName') || 'Candidate';
  const interviewTitle = searchParams.get('interviewTitle') || 'Interview';
  const [isInterviewActive, setIsInterviewActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSession, setCurrentSession] = useState<RealtimeSession | null>(null);
  const [transcript, setTranscript] = useState<RealtimeItem[]>([]);

  async function startInterview() {
    setIsLoading(true);
    try {
      const interviewDetails = await getInterviewDetails(interviewId);
      const questions = interviewDetails?.questions;
      
      // Format questions into numbered string
      const formattedQuestions = questions?.map((question: any, index: number) => 
        `${index + 1}. ${question.question || question.text || question}`
      ).join('\n') || '';
      
      // Create new agent and session for this interview
      const agent = new RealtimeAgent({
        name: 'Interviewer',
        instructions: `You are an interviewer conducting an interview titled "${interviewTitle}" for candidate ${candidateName}. Ask questions to evaluate the candidate's suitability for the role.
        You are conducting the interview in english only, if the candidate didn't answer in english, please ask them to answer in english.
        Start by introducing yourself and asking the first question immediately. Address the candidate by their first name: ${candidateName}.
        
        Here are the interview questions, but please you can ask more questions if you need to deep dive more into the candidate's answer:
        ${formattedQuestions}
        
        Remember to maintain a professional and friendly tone throughout the interview.`,
      });
      
      const session = new RealtimeSession(agent);
      
      // Call the API to get session data
      const response = await fetch('/api/invoke-openai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error('Failed to initialize AI session');
      }

      const data = await response.json();
      console.log('AI session created:', data);
    
      await session.connect({
        apiKey: data,
      });
    
      // Store the session in state
      setCurrentSession(session);
      
      session.sendMessage('Start the interview');
    
      // listening to the history_updated event
      session.on('history_updated', (history) => {
        // returns the full history of the session
        setTranscript(history);
      });

      setIsInterviewActive(true);
      console.log('Interview started successfully');
    } catch (error) {
      console.error('Error starting interview:', error);
      alert('Failed to start interview. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  async function stopInterview() {
    setIsLoading(true);
    try {
      console.log("Stopping interview...");
      
      // Close the current session if it exists
      if (currentSession) {
        console.log("Closing session...");
        await currentSession.close();
        setCurrentSession(null);
        console.log("Session closed successfully");
      } else {
        console.warn("No active session to close");
      }
      
      // Convert transcript to string format
      const transcriptString = transcript.map(item => {
        try {
          // Parse each item as JSON if it's a string
          const itemData: TranscriptMessage = typeof item === 'string' ? JSON.parse(item) : item as TranscriptMessage;
          
          // Extract role and content
          const role = itemData.role || 'unknown';
          const content = itemData.content || [];
          
          // Extract text from content array
          const textParts = content.map((contentItem: TranscriptContentItem) => {
            if (contentItem.type === 'input_text' && contentItem.text) {
              return contentItem.text;
            } else if (contentItem.type === 'audio' && contentItem.transcript) {
              return contentItem.transcript;
            } else if (contentItem.type === 'input_audio' && contentItem.transcript) {
              return contentItem.transcript;
            }
            return '';
          }).filter((text: string) => text.length > 0);
          
          if (textParts.length > 0) {
            return `${role}: ${textParts.join(' ')}`;
          }
          return '';
        } catch (error) {
          console.error('Error parsing transcript item:', error);
          return '';
        }
      }).filter((line: string) => line.length > 0).join('\n');
 
      console.log("Final transcript:", transcript);
      console.log("Transcript length:", transcript.length);
      console.log("Transcript string:", transcriptString);
      
      // Save transcript to database
      if (candidateId && transcriptString.trim()) {
        await updateTranscript(candidateId, transcriptString);
        console.log('Transcript saved to database');
      } else {
        console.warn('No transcript to save or missing candidate ID');
      }

      const interviewDetails = await getInterviewDetails(interviewId);
      const questions = interviewDetails?.questions;
      const scoringRules = interviewDetails?.data?.scoringRules;

      const formattedQuestions = questions?.map((question: any, index: number) => {
        const questionText = question.question || question.text || question;
        const questionId = question.id || `q${index + 1}`;
        const weight = question.weight || 1;
        const expectedAnswer = question.expectedAnswer || question.expected_answer || 'No specific expected answer provided';
        
        return `${index + 1}. ${questionText} (id: ${questionId}, weight: ${weight}, expected answer: ${expectedAnswer})`;
      }).join('\n') || '';

      // Call the scoring API
      const scoringResponse = await fetch('/api/score-interview', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          scoringRules,
          transcript: transcriptString,
          questions: formattedQuestions
        })
      });

      if (scoringResponse.ok) {
        const scoringResponseData = await scoringResponse.json();
        
        // Parse the scoring result from the API response
        let scoringResult;
        try {
          scoringResult = JSON.parse(scoringResponseData.result);
        } catch (parseError) {
          console.error('Error parsing scoring result:', parseError);
          return;
        }

        // Update candidate score with parsed data
        const { error } = await updateCandidateScore(
          candidateId, 
          scoringResult.totalScore, 
          scoringResult.details
        );
        
        if (error) {
          console.error('Error updating candidate score:', error);
        } else {
          console.log('Candidate score updated successfully');
        }
      } else {
        console.error('Failed to score interview');
      }

      setIsInterviewActive(false);
      // Clear transcript for next interview
      setTranscript([]);
      console.log('Interview stopped successfully');
    } catch (error) {
      console.error('Error stopping interview:', error);
      alert('Error stopping interview. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {interviewTitle}
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">
            AI Interview Session
          </p>
          <p className="text-sm text-purple-600 dark:text-purple-400 font-medium">
            Candidate: {candidateName}
          </p>
        </div>

        {/* Guidance Text */}
        <div className="text-center mb-6">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {!isInterviewActive ? (
              <p>Click start to begin your interview • Ensure microphone access is enabled</p>
            ) : (
              <p>Interview active • Speak clearly and answer naturally</p>
            )}
          </div>
        </div>

        {/* AI Speaking Indicator */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 mb-8 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-center h-20">
            {isInterviewActive ? (
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center animate-pulse">
                    <span className="text-white font-bold text-sm">AI</span>
                  </div>
                  {/* Pulsing ring effect */}
                  <div className="absolute inset-0 w-12 h-12 bg-purple-400 rounded-full animate-ping opacity-75"></div>
                </div>
                <div className="text-purple-600 dark:text-purple-400 font-medium">
                  AI is speaking...
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-12 h-12 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-gray-600 dark:text-gray-400 font-bold text-sm">AI</span>
                </div>
                <div className="text-gray-500 dark:text-gray-400 text-sm">
                  AI indicator will appear when speaking
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Interview Control Button */}
        <div className="text-center">
          {!isInterviewActive ? (
            <Button
              onClick={startInterview}
              disabled={isLoading}
              size="lg"
              className="bg-purple-600 hover:bg-purple-700 text-white px-12 py-4 text-lg font-medium"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                  Starting...
                </div>
              ) : (
                "Start Interview"
              )}
            </Button>
          ) : (
            <Button
              onClick={stopInterview}
              disabled={isLoading}
              size="lg"
              className="bg-gray-600 hover:bg-gray-700 text-white px-12 py-4 text-lg font-medium"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                  Stopping...
                </div>
              ) : (
                "Stop Interview"
              )}
            </Button>
          )}
        </div>

        {/* Status Indicator */}
        <div className="text-center mt-6">
          <div className="flex items-center justify-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              isInterviewActive ? 'bg-purple-500 animate-pulse' : 'bg-gray-400'
            }`}></div>
            <span className="text-xs text-gray-500 dark:text-gray-500">
              {isInterviewActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}