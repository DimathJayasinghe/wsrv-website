import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSite } from './site-url.mjs';

test('an explicit SITE_URL wins and gets a scheme if it has none', () => {
  assert.equal(resolveSite({ SITE_URL: 'https://wsrv.dev' }), 'https://wsrv.dev');
  assert.equal(resolveSite({ SITE_URL: 'wsrv.dev', VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' }), 'https://wsrv.dev');
});

test('on Vercel without SITE_URL the production URL is used, so canonicals and the agent prompt never carry the placeholder', () => {
  assert.equal(resolveSite({ VERCEL_PROJECT_PRODUCTION_URL: 'wsrv-website.vercel.app' }), 'https://wsrv-website.vercel.app');
});

test('blank values count as unset; with nothing set the placeholder keeps URLs well formed', () => {
  assert.equal(resolveSite({ SITE_URL: '  ', VERCEL_PROJECT_PRODUCTION_URL: '' }), 'https://wsrv.example');
  assert.equal(resolveSite({}), 'https://wsrv.example');
});
