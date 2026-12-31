import type { AgentTurn, AgentView, ModelFailure, ModelReply, TraceRow, Usage, UserQuestion } from './types.ts';

export type AgentQuestion = 'supports' | 'label-fits' | 'answers-goal' | 'answer-check';
export interface WebResult { id: string; title: string; host: string; snippet: string; trust: 'official' | 'institution' | 'other'; note: string }
export interface WebPage {
  title: string; host: string; url: string; published: string | null; readAt: string;
  trust: 'official' | 'institution' | 'other'; lines: string[]; cut: boolean;
}

/** What the gateway does for a run. `search` and `page` are there only if it can search the web. */
export interface AgentTransport {
  turn(view: AgentView, history: readonly AgentTurn[]): Promise<{ reply: ModelReply; usage: Usage } | { failed: ModelFailure }>;
  decide(question: AgentQuestion, items: { sentence: string; evidence: string }[]):
    Promise<{ values: number[]; usage: Usage } | { failed: ModelFailure }>;
  search?(query: string, site: string | null): Promise<{ results: WebResult[] } | { failed: ModelFailure }>;
  page?(note: string): Promise<{ page: WebPage } | { unread: string } | { failed: ModelFailure }>;
}

/** What the person does during a run. Without them the agent asks nobody, and searches nothing that needs a yes. */
export interface AgentHands {
  /** Null when the person did not answer. */
  ask?(question: UserQuestion): Promise<string | null>;
  /** The exact words that would go to the search service. */
  allowSearch?(words: string): Promise<boolean>;
  onTrace?(trace: readonly TraceRow[]): void;
}
