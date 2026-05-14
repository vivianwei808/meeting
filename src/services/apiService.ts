import type { TranscriptResult, SummaryResult } from '../types';

const VOLCANO_ASR_URL = 'https://openspeech.bytedance.com/api/v1/asr';
const VOLCANO_CHAT_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';

class ApiService {
  private volcanoAccessKey: string = '';
  private volcanoSecretKey: string = '';
  private volcanoAppId: string = '';

  setApiKeys(accessKey: string, secretKey: string, appId: string): void {
    this.volcanoAccessKey = accessKey;
    this.volcanoSecretKey = secretKey;
    this.volcanoAppId = appId;
  }

  getApiKeys(): { accessKey: string; secretKey: string; appId: string } {
    return {
      accessKey: this.volcanoAccessKey,
      secretKey: this.volcanoSecretKey,
      appId: this.volcanoAppId
    };
  }

  async transcribeAudio(audioBlob: Blob): Promise<TranscriptResult> {
    if (!this.volcanoAccessKey || !this.volcanoSecretKey || !this.volcanoAppId) {
      throw new Error('请先配置火山引擎 API 密钥');
    }

    try {
      const arrayBuffer = await audioBlob.arrayBuffer();
      const base64Audio = btoa(
        String.fromCharCode(...new Uint8Array(arrayBuffer))
      );

      const requestBody = {
        app: {
          appid: this.volcanoAppId,
          token: this.generateToken(),
          cluster: 'volcengine_input_realtime'
        },
        user: {
          uid: 'user_' + Date.now()
        },
        audio: {
          format: 'webm',
          codec: 'opus',
          rate: 16000,
          bits: 16,
          channel: 1,
          audio: base64Audio
        },
        request: {
          model: 'speech_input_realtime',
          show_utterances: true,
          sequence: 1
        }
      };

      const response = await fetch(VOLCANO_ASR_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`转写失败: ${response.status}`);
      }

      const data = await response.json();

      return {
        text: data.result?.text || '',
        language: 'zh',
        segments: (data.result?.utterances || []).map((utt: any, idx: number) => ({
          start: utt.start_time || idx * 10,
          end: utt.end_time || idx * 10 + 10,
          text: utt.text || ''
        }))
      };
    } catch (error) {
      console.error('Transcription error:', error);
      throw error;
    }
  }

  async generateSummary(text: string): Promise<SummaryResult> {
    if (!this.volcanoAccessKey || !this.volcanoSecretKey) {
      throw new Error('请先配置火山引擎 API 密钥');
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
      const response = await fetch(VOLCANO_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.volcanoAccessKey}`
        },
        body: JSON.stringify({
          model: 'ep-20241225110903-dq65t',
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

  private generateToken(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    return `${timestamp}_${random}`;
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
