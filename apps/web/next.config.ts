import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Sem estas opções, o Next cria um AGENTS.md. As instruções ficam no CLAUDE.md da raiz.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
