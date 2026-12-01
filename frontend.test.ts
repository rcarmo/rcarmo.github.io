import { describe, expect, test } from 'bun:test';
import { __test__ } from './assets/js/repo-island.mjs';

describe('GitHub metadata validation', () => {
  test('accepts only finite non-negative repository counts', () => {
    expect(__test__.cleanRepo({ full_name: 'rcarmo/demo', stargazers_count: 12, forks_count: -1, open_issues_count: Infinity }))
      .toEqual({
        full_name: 'rcarmo/demo', stargazers_count: 12, forks_count: null,
        open_issues_count: null, created_at: null, language: null,
      });
  });

  test('formats unavailable and numeric values deterministically', () => {
    expect(__test__.fmtNum(null)).toBe('—');
    expect(__test__.fmtNum(1500)).toBe('1.5k');
    expect(__test__.fmtNum('<script>')).toBe('—');
  });

  test('builds release links only for valid GitHub repository paths', () => {
    expect(__test__.githubUrlForTag('rcarmo/demo', 'v1.0', true))
      .toBe('https://github.com/rcarmo/demo/releases/tag/v1.0');
    expect(__test__.githubUrlForTag('evil.example/demo', 'v1', true)).toBeNull();
    expect(__test__.githubUrlForTag('../demo', 'v1', true)).toBeNull();
  });
});

test('scenic Open Graph dimensions match the 1280x640 asset', async () => {
  const html = await Bun.file('alt.html').text();
  expect(html).toContain('property="og:image:width" content="1280"');
  expect(html).toContain('property="og:image:height" content="640"');
});
