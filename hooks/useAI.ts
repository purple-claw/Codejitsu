'use client';

import { useState, useCallback } from 'react';
import { aiClient } from '@/lib/ai/transformers-client';

interface AIState {
  isLoading: boolean;
  error: string | null;
  progress: number;
  explanation: string | null;
  mindMap: string | null;
  testCases: any[] | null;
}

export function useAI() {
  const [state, setState] = useState<AIState>({
    isLoading: false,
    error: null,
    progress: 0,
    explanation: null,
    mindMap: null,
    testCases: null,
  });

  // Reset error state - because we're optimistic like that
  const resetError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Generate explanation - make the code look smart
  const generateExplanation = useCallback(async (code: string, problemContext: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null, progress: 0 }));

    try {
      const explanation = await aiClient.explainCode(code, problemContext);
      setState(prev => ({
        ...prev,
        explanation,
        isLoading: false,
        progress: 100,
      }));
      return explanation;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to generate explanation',
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  // Generate mind map - for the visual thinkers
  const generateMindMap = useCallback(async (problem: string, solution?: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null, progress: 0 }));

    try {
      const mindMap = await aiClient.generateMindMap(problem, solution);
      setState(prev => ({
        ...prev,
        mindMap,
        isLoading: false,
        progress: 100,
      }));
      return mindMap;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to generate mind map',
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  // Generate test cases - edge cases included (hopefully)
  const generateTestCases = useCallback(async (problemDescription: string, existingTests?: any[]) => {
    setState(prev => ({ ...prev, isLoading: true, error: null, progress: 0 }));

    try {
      const response = await aiClient.generateTestCases(problemDescription, existingTests);
      
      // Try to parse JSON from the response - AI can be... creative
      let testCases;
      try {
        // Extract JSON from the response (AI might add extra text)
        const jsonMatch = response.match(/\[[\s\S]*\]/);
        testCases = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      } catch {
        // Fallback - return the raw text if parsing fails
        testCases = [{ raw: response }];
      }

      setState(prev => ({
        ...prev,
        testCases,
        isLoading: false,
        progress: 100,
      }));
      return testCases;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to generate test cases',
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  // Load model with progress - because progress bars are satisfying
  const preloadModel = useCallback(async (modelType: 'code-explanation' | 'test-generation' | 'mind-map') => {
    setState(prev => ({ ...prev, isLoading: true, error: null, progress: 0 }));

    try {
      await aiClient.loadModel(modelType, (progress) => {
        setState(prev => ({ ...prev, progress }));
      });
      setState(prev => ({ ...prev, isLoading: false, progress: 100 }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load AI model',
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  return {
    ...state,
    generateExplanation,
    generateMindMap,
    generateTestCases,
    preloadModel,
    resetError,
  };
}