import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, reddit } from '@devvit/web/server';
import type { TriggerResponse, UiResponse } from '@devvit/web/shared';
import { Hono } from 'hono';

const app = new Hono();

function createDailyPost() {
  const date = new Date().toISOString().slice(0, 10);
  return reddit.submitCustomPost({ title: `Tipping Point · ${date}` });
}

app.post('/internal/triggers/on-app-install', async (c) => {
  const post = await createDailyPost();
  console.info(`Created Tipping Point post ${post.id} in r/${context.subredditName}`);
  return c.json<TriggerResponse>({ status: 'success', message: `Created ${post.id}` });
});

app.post('/internal/menu/post-create', async (c) => {
  const post = await createDailyPost();
  return c.json<UiResponse>({ navigateTo: post.url });
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
