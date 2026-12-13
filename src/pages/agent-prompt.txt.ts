// The AI-agent brief as plain text, so an agent that can fetch a URL (or a person with curl) gets it with no HTML around it.
import type { APIContext } from 'astro';
import { agentPrompt } from '../data/agent-prompt';

export function GET(context: APIContext) {
  return new Response(`${agentPrompt(context.site!.href)}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
