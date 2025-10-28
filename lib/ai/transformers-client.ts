import { pipeline, env } from '@xenova/transformers';
import { PROMPTS, enhancePromptWithType } from './prompts';

// Browser-friendly config - models load from HF CDN
env.allowLocalModels = false;
env.useBrowserCache = true;

// Ah yes, the infamous singleton pattern - because who doesn't love global state?
class TransformersClient {
  private static instance: TransformersClient;
  private models: Map<string, any> = new Map();
  private loadingPromises: Map<string, Promise<any>> = new Map();

  // Models we actually care about for code stuff
  private readonly MODEL_CONFIG = {
    'code-explanation': {
      model: 'Xenova/LaMini-Flan-T5-783M', // Smaller = faster in browser
      task: 'text2text-generation'
    },
    'test-generation': {
      model: 'Xenova/LaMini-Flan-T5-783M',
      task: 'text2text-generation'
    },
    'mind-map': {
      model: 'Xenova/LaMini-Flan-T5-783M',
      task: 'text2text-generation'
    }
  };

  private constructor() {}

  static getInstance(): TransformersClient {
    if (!TransformersClient.instance) {
      TransformersClient.instance = new TransformersClient();
    }
    return TransformersClient.instance;
  }

  // Load model with progress tracking - because users love progress bars
  async loadModel(
    modelType: keyof typeof TransformersClient.prototype.MODEL_CONFIG,
    onProgress?: (progress: number) => void
  ) {
    const config = this.MODEL_CONFIG[modelType];
    const cacheKey = `${config.task}-${config.model}`;

    // Already loaded? Sweet, we're done here
    if (this.models.has(cacheKey)) {
      return this.models.get(cacheKey);
    }

    // Already loading? Join the party
    if (this.loadingPromises.has(cacheKey)) {
      return this.loadingPromises.get(cacheKey);
    }

    // Time to actually load this beast
    const loadingPromise = pipeline(config.task, config.model, {
      progress_callback: (progress: any) => {
        if (onProgress && progress.status === 'progress') {
          const percent = Math.round((progress.loaded / progress.total) * 100);
          onProgress(percent);
        }
      }
    });

    this.loadingPromises.set(cacheKey, loadingPromise);

    try {
      const model = await loadingPromise;
      this.models.set(cacheKey, model);
      this.loadingPromises.delete(cacheKey);
      return model;
    } catch (error) {
      this.loadingPromises.delete(cacheKey);
      throw new Error(`Failed to load model: ${error}`);
    }
  }

  // Generate text - the main event
  async generate(
    modelType: keyof typeof TransformersClient.prototype.MODEL_CONFIG,
    prompt: string,
    options: {
      max_new_tokens?: number;
      temperature?: number;
      top_p?: number;
      do_sample?: boolean;
    } = {}
  ): Promise<string> {
    const model = await this.loadModel(modelType);
    
    const defaultOptions = {
      max_new_tokens: 256,
      temperature: 0.7,
      top_p: 0.95,
      do_sample: true,
      ...options
    };

    try {
      const result = await model(prompt, defaultOptions);
      return result[0].generated_text || '';
    } catch (error) {
      console.error('Generation failed:', error);
      throw new Error('Failed to generate response');
    }
  }

  // Explain code - make it sound smart
  async explainCode(code: string, problemContext: string, problemType?: string): Promise<string> {
    let prompt = PROMPTS.codeExplanation.template(code, problemContext);
    if (problemType) {
      prompt = enhancePromptWithType(prompt, problemType as any);
    }
    
    return this.generate('code-explanation', prompt, {
      max_new_tokens: 512,
      temperature: 0.3, // Lower temp for factual explanations
    });
  }

  // Generate test cases - hope they're edge-casey enough
  async generateTestCases(problemDescription: string, existingTests?: any[]): Promise<string> {
    const prompt = PROMPTS.testCases.template(problemDescription, existingTests);
    
    return this.generate('test-generation', prompt, {
      max_new_tokens: 256,
      temperature: 0.8, // Higher temp for variety
    });
  }

  // Mind map generation - for those visual learners
  async generateMindMap(problem: string, solution?: string): Promise<string> {
    const prompt = PROMPTS.mindMap.template(problem, solution);
    
    return this.generate('mind-map', prompt, {
      max_new_tokens: 384,
      temperature: 0.5,
    });
  }

  // Clean up models - when you're done playing
  dispose() {
    this.models.clear();
    this.loadingPromises.clear();
  }
}

export const aiClient = TransformersClient.getInstance();