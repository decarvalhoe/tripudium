'use strict';
// Node only. Neither credentials nor workspace IDs cross the loopback bridge.
const fs = require('node:fs');
function credentials(filename) {
  const matches = fs
    .readFileSync(filename, 'utf8')
    .replace(/\0/g, '')
    .match(/sk-ant-[A-Za-z0-9_-]{36,}/g);
  if (matches?.length !== 1) throw Error('Sélectionne un fichier avec une seule clé API Anthropic.');
  return matches[0];
}
function client(secret, workspace = '') {
  if (!secret || (workspace && !/^wrkspc_[A-Za-z0-9]{8,72}$/.test(workspace)))
    throw Error('Paramètres Claude invalides.');
  const structured = new Set();
  let resolved = workspace,
    busy;
  const bad = (status, code) => Object.assign(Error(code), { status });
  async function api(path, body = null, org = false) {
    const headers = {
      authorization: 'Bearer ' + secret,
      'anthropic-version': org ? '2026-10-21' : '2023-06-01'
    };
    if (resolved && !org) headers['anthropic-workspace-id'] = resolved;
    if (body) headers['content-type'] = 'application/json';
    const res = await fetch('https://api.anthropic.com/v1/' + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body: body ? JSON.stringify(body) : undefined,
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(75000)
    });
    const result = await res.json().catch(() => null);
    if (!res.ok) {
      if (
        res.status === 400 &&
        !org &&
        !resolved &&
        /anthropic-workspace-id/i.test(result?.error?.message || '')
      )
        throw bad(400, 'workspace');
      if (/credit balance|insufficient credits/i.test(result?.error?.message || '')) throw bad(402, 'credit');
      throw bad(res.status, 'API Claude');
    }
    if (!result) throw bad(502, 'JSON Claude manquant');
    return result;
  }
  async function list() {
    const models = [];
    let after = '';
    for (let page = 0; page < 10; page++) {
      const path = 'models?limit=100' + (after ? '&after_id=' + encodeURIComponent(after) : '');
      let reply;
      try {
        reply = await api(path);
      } catch (e) {
        if (e.message !== 'workspace') throw e;
        const roots = await api('organizations/workspaces?include_default=true&limit=100', null, true);
        const d = roots.data.find(
          (w) =>
            !w.archived_at &&
            (w.is_default || w.type === 'default_workspace' || /^(default|default workspace)$/i.test(w.name))
        );
        if (!/^wrkspc_[A-Za-z0-9]{8,72}$/.test(d?.id)) throw bad(400, 'workspace');
        resolved = d.id;
        reply = await api(path);
      }
      for (const v of reply.data) {
        if (!/^claude-[a-zA-Z0-9._-]{1,90}$/.test(v.id) || v.lifecycle === 'retired') continue;
        if (v.capabilities?.structured_outputs?.supported) structured.add(v.id);
        models.push({
          id: v.id,
          label: /^Claude [a-zA-Z0-9 .()_-]{1,96}$/.test(v.display_name) ? v.display_name : v.id
        });
      }
      if (!reply.has_more || !reply.last_id || after === reply.last_id) break;
      after = reply.last_id;
    }
    if (!models.length) throw bad(404, 'Aucun modèle Claude');
    return models;
  }
  let cache;
  async function models(refresh = false) {
    if (!cache || refresh) {
      busy ??= list().finally(() => {
        busy = null;
      });
      cache = await busy;
    }
    return cache;
  }
  async function message(body) {
    if (!(await models()).some((m) => m.id === body.model)) throw bad(400, 'Modèle indisponible');
    return api('messages', body);
  }
  return { models, message, supportsSchema: (model) => structured.has(model) };
}
module.exports = { credentials, client };
