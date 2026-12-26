'use strict';

// ── OpenCode Go — REST client ────────────────────────────────────
// OpenCode Go exposes OpenAI-compatible Chat Completions, so this reuses the OpenAI client
// with a different base URL. Claude models are only served through the Anthropic Messages API,
// so those go through the Anthropic client. It has no audio endpoint: callers transcribe audio first.

const crypto = require('crypto');
const { sendToOpenAI } = require('./openai');
const { sendToAnthropic } = require('./anthropic');
const { OPENCODEGO_BASE_URL, OPENCODEGO_ANTHROPIC_BASE_URL, OPENCODEGO_DEFAULT_MODEL, APP_VERSION } = require('../shared/constants');

// OpenCode Go asks for a stable session id (routing/prompt caching) and an own user agent.
const SESSION_ID = crypto.randomUUID();

// Models that reject a low reasoning effort (Kimi K3 only accepts 'max').
const FIXED_EFFORT_MODELS = new Set(['kimi-k3']);

/**
 * item: { kind: 'text'|'screenshot', payload }
 * cfg:  { apiKey, model }
 * options: { prompt?, retries?, lowEffort? } — lowEffort: mechanical tasks that need little reasoning
 */
function sendToOpenCodeGo(item, cfg, options = {}) {
  if (item.kind === 'audio') throw new Error('OpenCode Go does not accept audio. Transcribe it first.');
  const model    = cfg?.model || OPENCODEGO_DEFAULT_MODEL;
  const isClaude = model.startsWith('claude-');
  const send     = isClaude ? sendToAnthropic : sendToOpenAI;
  return send(
    item,
    {
      apiKey   : cfg?.apiKey,
      model,
      baseUrl  : isClaude ? OPENCODEGO_ANTHROPIC_BASE_URL : OPENCODEGO_BASE_URL,
      label    : 'OpenCode Go',
      maxTokens: 16384, // reasoning models spend part of the budget on thinking; 4096 left long summaries empty
      effort   : options.lowEffort && !FIXED_EFFORT_MODELS.has(model) ? 'low' : undefined,
      extraHeaders: { 'x-opencode-session': SESSION_ID, 'User-Agent': `openfatoai/${APP_VERSION}` },
    },
    options,
  );
}

module.exports = { sendToOpenCodeGo };
