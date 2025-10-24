// lib/speech/speech-recognition.ts

export class SpeechRecognitionService {
  private recognition: any = null;
  private isSupported: boolean = false;

  constructor() {
    this.initializeSpeechRecognition();
  }

  private initializeSpeechRecognition() {
    if (typeof window !== 'undefined') {
      // Check for speech recognition support with better detection
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        try {
          this.recognition = new SpeechRecognition();
          this.recognition.continuous = false;
          this.recognition.interimResults = true;
          this.recognition.lang = 'nl-NL';
          
          // Test if the recognition object is properly initialized
          if (this.recognition && typeof this.recognition.start === 'function') {
            this.isSupported = true;
          }
        } catch (error) {
          console.warn('Speech recognition initialization failed:', error);
          this.isSupported = false;
        }
      }
    }
  }

  async startListening(): Promise<Promise<string>> {
    if (!this.isSupported || !this.recognition) {
      throw new Error('Speech recognition not supported in this browser');
    }

    return new Promise((resolve, reject) => {
      let finalTranscript = '';
      let interimTranscript = '';

      this.recognition.onstart = () => {
        console.log('Speech recognition started');
      };

      this.recognition.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript = transcript;
          }
        }
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        reject(new Error(`Speech recognition error: ${event.error}`));
      };

      this.recognition.onend = () => {
        console.log('Speech recognition ended');
        resolve(finalTranscript.trim() || interimTranscript.trim());
      };

      this.recognition.start();
    });
  }

  stopListening() {
    if (this.recognition && this.isSupported) {
      this.recognition.stop();
    }
  }

  isSpeechRecognitionSupported(): boolean {
    return this.isSupported;
  }

  getSupportedLanguages(): string[] {
    return ['nl-NL', 'en-US', 'en-GB', 'de-DE', 'fr-FR'];
  }

  setLanguage(lang: string) {
    if (this.recognition && this.isSupported) {
      this.recognition.lang = lang;
    }
  }
}

export const speechRecognitionService = new SpeechRecognitionService();
