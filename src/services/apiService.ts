import type { TranscriptResult, SummaryResult } from '../types';

const WHISPER_API_URL = 'https://api.openai.com/v1/audio/transcriptions';
const GPT_API_URL = 'https://api.openai.com/v1/chat/completions';

class ApiService {
  private whisperApiKey: string = '';
  private gptApiKey: string = '';

  setApiKeys(whisperKey: string, gptKey: string): void {
    this.whisperApiKey = whisperKey;
    this.gptApiKey = gptKey;
  }

  getApiKeys(): { whisper: string; gpt: string } {
    return {
      whisper: this.whisperApiKey,
      gpt: this.gptApiKey
    };
  }

  async transcribeAudio(audioBlob: Blob): Promise<TranscriptResult> {
    if (!this.whisperApiKey) {
      throw new Error('请先配置 Whisper API 密钥');
    }

    const formData = new FormData();
    formData.append('file', audioBlob, 'recording.webm');
    formData.append('model', 'whisper-1');
    formData.append('language', 'zh');
    formData.append('response_format', 'verbose_json');

    try {
      const response = await fetch(WHISPER_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.whisperApiKey}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`转写失败: ${response.status}`);
      }

      const data = await response.json();

      return {
        text: data.text || '',
        language: data.language || 'zh',
        segments: (data.segments || []).map((seg: any) => ({
          start: seg.start,
          end: seg.end,
          text: seg.text
        }))
      };
    } catch (error) {
      console.error('Transcription error:', error);
      throw error;
    }
  }

  async generateSummary(text: string): Promise<SummaryResult> {
    if (!this.gptApiKey) {
      throw new Error('请先配置 GPT API 密钥');
    }

    const prompt = `请为以下会议录音转写内容生成详细的会议纪要。

转写内容：
${text}

请按以下格式生成会议纪要：

## 会议摘要
[简要概括会议的主要内容和目的，2-3句话]

## 关键要点
- [要点1]
- [要点2]
- [要点3]
（列出会议中讨论的主要话题和决定）

## 行动项
- [行动项1 - 负责人: xxx]
- [行动项2 - 负责人: xxx]
（列出需要跟进的任务和负责人）

## 会议结论
[总结会议达成的共识和结论]

请确保：
1. 准确识别和总结所有重要讨论点
2. 提取可执行的任务和行动项
3. 识别会议中的关键决策
4. 如果有未解决的问题，也要列出`;

    try {
      const response = await fetch(GPT_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.gptApiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 2000
        })
      });

      if (!response.ok) {
        throw new Error(`生成摘要失败: ${response.status}`);
      }

      const data = await response.json();
      const summary = data.choices?.[0]?.message?.content || '';

      return {
        summary,
        keyPoints: this.extractKeyPoints(summary),
        actionItems: this.extractActionItems(summary)
      };
    } catch (error) {
      console.error('Summary generation error:', error);
      throw error;
    }
  }

  private extractKeyPoints(text: string): string[] {
    const keyPointsMatch = text.match(/## 关键要点\n([\s\S]*?)(?=## 行动项|## 会议结论|$)/);
    if (keyPointsMatch) {
      const points = keyPointsMatch[1]
        .split('-')
        .filter(p => p.trim())
        .map(p => p.trim());
      return points;
    }
    return [];
  }

  private extractActionItems(text: string): string[] {
    const actionMatch = text.match(/## 行动项\n([\s\S]*?)(?=## 会议结论|$)/);
    if (actionMatch) {
      const items = actionMatch[1]
        .split('-')
        .filter(p => p.trim())
        .map(p => p.trim());
      return items;
    }
    return [];
  }
}

export const apiService = new ApiService();
