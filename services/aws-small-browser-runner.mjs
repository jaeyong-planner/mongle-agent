// services/aws-small-browser-runner.mjs
// AWS Nitro Enclave Small-Browser ("Bolt / Vault") Isolated Micro-VM Session Simulator & Controller

export class AwsSmallBrowserVaultRunner {
  constructor({ region = 'ap-northeast-2' } = {}) {
    this.region = region;
    this.activeSessions = new Map();
  }

  spawnSession({ sessionId, targetUrl, domainPolicy = 'BROWSER_ALLOWED_WITH_HITL', taskLabel = '' }) {
    const id = sessionId || `sbv-${Date.now()}`;
    const session = {
      sessionId: id,
      endpoint: `aws-nitro://${this.region}/small-browser-${id.slice(-4)}`,
      targetUrl,
      domainPolicy,
      taskLabel,
      vcpu: '0.25 vCPU',
      memory: '512 MB',
      enclaveSealed: true,
      vaultMounted: true,
      maskedInjections: 0,
      status: 'RUNNING',
      domCursor: { selector: 'body', action: 'BOOT_VIEWPORT' },
      trace: [
        `[ENCLAVE_BOOT] ${this.region} micro-VM small browser ready (${targetUrl})`,
        `[DOMAIN_POLICY] Verified policy=${domainPolicy}`
      ]
    };
    this.activeSessions.set(id, session);
    return session;
  }

  inspectAndInject(sessionId, { selector, actionLabel, useVaultSecret = false }) {
    const s = this.activeSessions.get(sessionId);
    if (!s || s.status === 'KILLED') throw new Error(`Inactive small-browser session: ${sessionId}`);
    s.domCursor = { selector, action: actionLabel };
    if (useVaultSecret) {
      s.maskedInjections += 1;
      s.trace.push(`[VAULT_INJECT] ${selector} <= •••••••• (device-key vsock direct inject, 0 tokens leaked)`);
    } else {
      s.trace.push(`[DOM_STEP] ${selector} -> ${actionLabel}`);
    }
    return { ...s, trace: s.trace.slice() };
  }

  pauseForHitl(sessionId, reason) {
    const s = this.activeSessions.get(sessionId);
    if (!s) throw new Error(`Unknown session: ${sessionId}`);
    s.status = 'PAUSED_HITL_TAKEOVER';
    s.trace.push(`[HITL_GATE] Paused small browser before irreversible step: ${reason}`);
    return { ...s, trace: s.trace.slice() };
  }

  killSession(sessionId) {
    const s = this.activeSessions.get(sessionId);
    if (!s) throw new Error(`Unknown session: ${sessionId}`);
    s.status = 'KILLED';
    s.vaultMounted = false;
    s.trace.push('[SESSION_KILL] Ephemeral cookies, storage, and Nitro container wiped (Zero-Retention).');
    return { ...s, trace: s.trace.slice() };
  }
}
