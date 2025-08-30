import { Logger } from '../utils/Logger';

export interface ICaptchaService {
  validateCaptcha(question: string, userAnswer: string): boolean;
  generateCaptcha(): { question: string; answer: string };
}

export class CaptchaService implements ICaptchaService {
  private logger: Logger;

  constructor() {
    this.logger = new Logger();
  }

  public validateCaptcha(question: string, userAnswer: string): boolean {
    // Parse the math question to compute the correct answer.
    // New format: "5 + 3 = ?" instead of "What is 5 + 3?"
    const match = question.match(/(\d+) \+ (\d+) = \?/);
    if (!match) {
      this.logger.warn('Invalid CAPTCHA question format');
      return false;
    }
    const num1 = parseInt(match[1]);
    const num2 = parseInt(match[2]);
    const correctAnswer = (num1 + num2).toString();
    const isValid = userAnswer === correctAnswer;

    if (isValid) {
      this.logger.info('CAPTCHA validation successful');
    } else {
      this.logger.warn('CAPTCHA validation failed');
    }

    return isValid;
  }

  public generateCaptcha(): { question: string; answer: string } {
    // Generate a simple addition question in Persian format.
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const answer = num1 + num2;
    return {
      question: `${num1} + ${num2} = ?`,
      answer: answer.toString(),
    };
  }
}
