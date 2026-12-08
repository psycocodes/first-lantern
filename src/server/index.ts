import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import type { TriggerResponse, UiResponse } from '@devvit/web/shared';
import { Hono } from 'hono';
import { outcomeFor } from '../shared/cascade';
import type { ShareResponse } from '../shared/types';
import { goalFor, startsAt, utcDay } from './days';
import { GameError, gameStore } from './game';

const app = new Hono();
const production = gameStore(redis);

async function session() {
  if (context.postData?.test === true && context.postId) {
    const prefix = `test:${context.postId}:`;
    const offset = Number(await redis.get(prefix + 'offset') ?? 0);
    const clock = () => utcDay() + offset;
    return { game: gameStore(redis, clock, prefix), day: clock(), prefix };
  }
  return { game: production, day: utcDay(), prefix: '' };
}

async function body(req: Request): Promise<Record<string, unknown>> {
  const value: unknown = await req.json().catch(() => null);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new GameError(400, 'Expected a JSON object.');
  return value as Record<string, unknown>;
}

function player() {
  if (!context.userId) throw new GameError(401, 'Sign in to make a Commitment.');
  return context.userId;
}

app.onError((error, c) => {
  if (error instanceof GameError) return c.json({ error: error.message }, error.status);
  console.error('First Lantern request failed', error);
  return c.json({ error: 'Please try again in a moment.' }, 503);
});

app.get('/api/init', async (c) => {
  const { game } = await session();
  const data = await game.init(context.userId, context.username);
  return c.json({ ...data, resetAtISO: startsAt(utcDay() + 1) });
});

app.post('/api/commit', async (c) => {
  const user = player();
  const { day, threshold } = await body(c.req.raw);
  if (typeof day !== 'number' || typeof threshold !== 'number') throw new GameError(400, 'Send the day and Threshold.');
  return c.json(await (await session()).game.commit(user, day, threshold));
});

const resultPrompt = 'Harbor logbook · Post your daily First Lantern results in this thread.';

async function pinnedResults(postId: NonNullable<typeof context.postId>){
  const key='results-prompt:'+postId;
  const comments=await reddit.getComments({postId,sort:'confidence',depth:1,limit:30}).all();
  const ours=comments.find(comment=>comment.parentId===postId&&comment.authorName.toLowerCase()===context.appSlug.toLowerCase()&&comment.body===resultPrompt&&!comment.removed);
  if(ours?.stickied)return ours.id;
  if(comments.some(comment=>comment.stickied&&comment.parentId===postId))throw new GameError(409,'A moderator has pinned another conversation. The logbook is unavailable.');
  const lock=await redis.set(key+':pending','1',{nx:true,expiration:new Date(Date.now()+30_000)});
  if(!lock)throw new GameError(503,'The harbor logbook is being opened. Try again shortly.');
  const saved=await redis.get(key);
  const recovered=saved?.startsWith('t1_')?await reddit.getCommentById(saved as `t1_${string}`).catch(()=>undefined):undefined;
  const existing=ours??(recovered&&!recovered.removed&&recovered.postId===postId?recovered:undefined);
  const prompt=existing??await reddit.submitComment({id:postId,text:resultPrompt,runAs:'APP'});
  await redis.set(key,prompt.id);
  if(!prompt.stickied)await prompt.distinguish(true);
  return prompt.id;
}

app.post('/api/share', async (c) => {
  const user = player();
  const postId = context.postId;
  if (!postId) throw new GameError(400, 'Open the game post to share.');
  const { day } = await body(c.req.raw);
  const { game, day: today, prefix } = await session();
  if (typeof day !== 'number' || ![today, today - 1].includes(day)) throw new GameError(400, 'Choose today or yesterday.');
  const threshold = await game.thresholdFor(day, user);
  if (threshold === null) throw new GameError(400, 'Make a Commitment first.');
  let text = `🁢 Day ${day} · My Threshold is set. Will the town tip?`;
  if (day < today) {
    const result = await game.resolvePast(day);
    const mine = outcomeFor(result, threshold);
    const wave = mine.joined ? `joined at wave ${mine.joinStep}` : 'held out';
    text = `🁢 Day ${day} · held at ${threshold}% · ${result.tipped ? 'Tipped' : 'Fizzled'} · ${wave}${mine.pivotal ? ' · Tipped it!' : ''}`;
  }
  const key = `${prefix}share:${day}:${user}:${postId}`;
  const existing = await redis.get(key);
  if (existing) return c.json<ShareResponse>({ commentId: existing });
  const parent=await pinnedResults(postId);
  const claimed = await redis.set(key + ':pending', '1', { nx: true, expiration: new Date(Date.now() + 120_000) });
  if (!claimed) throw new GameError(409, 'Your share is already being sent.');
  const alreadySent = await redis.get(key);
  if (alreadySent) return c.json<ShareResponse>({ commentId: alreadySent });
  const comment = await reddit.submitComment({ id: parent, text, runAs: 'USER' });
  await redis.set(key, comment.id);
  return c.json<ShareResponse>({ commentId: comment.id });
});

async function prepareLogbook(postId: NonNullable<typeof context.postId>){
  try {await pinnedResults(postId);}
  catch {console.warn('Score logbook pending for '+postId+'. The next explicit share retries it.');}
}
async function dailyPost(day: number) {
  const key = `post:${day}`;
  const saved = await redis.get(key);
  if (saved) return saved;
  const claimed = await redis.set(key + ':creating', '1', { nx: true, expiration: new Date(Date.now() + 120_000) });
  if (!claimed) throw new GameError(503, 'The daily post is being created. Try again shortly.');
  const goal = goalFor(day);
  const title = `First Lantern · ${goal.dateISO} · ${goal.title}`;
  // Recover the link if Reddit accepted a previous submission before Redis saved it.
  const recent = await reddit.getNewPosts({ subredditName: context.subredditName, limit: 25 }).all();
  const previous = recent.find(p => (p.title === title || p.title === title.replace('First Lantern','Tipping Point')) && p.authorName.toLowerCase() === context.appSlug.toLowerCase());
  const post = previous ?? await reddit.submitCustomPost({ title });
  await redis.set(key, post.url);
  await prepareLogbook(post.id);
  console.info(`Daily post: ${post.url}`);
  return post.url;
}

app.post('/internal/triggers/on-app-install', async (c) => {
  await production.seedHistory();
  await dailyPost(utcDay());
  return c.json<TriggerResponse>({ status: 'success', message: 'Seeded three days and opened today’s Goal.' });
});

app.post('/internal/cron/reset', async (c) => {
  const day = utcDay();
  await production.resolvePast(day - 1);
  await dailyPost(day);
  return c.json({ status: 'success' });
});

app.post('/internal/menu/post-create', async (c) => c.json<UiResponse>({ navigateTo: await dailyPost(utcDay()) }));

app.post('/internal/menu/seed', async (c) => {
  await production.seedHistory();
  return c.json<UiResponse>({ showToast: 'The last three Cascades are ready.' });
});

app.post('/internal/menu/test-create', async (c) => {
  const post = await reddit.submitCustomPost({ title: 'First Lantern · moderator test', postData: { test: true } });
  await prepareLogbook(post.id);
  return c.json<UiResponse>({ navigateTo: post.url });
});

app.post('/internal/menu/resolve', async (c) => {
  const { day, prefix } = await session();
  if (!prefix) return c.json<UiResponse>({ showToast: 'Open a moderator test post to advance its Reset.' });
  await redis.incrBy(prefix + 'offset', 1);
  const advanced = await session();
  await advanced.game.resolvePast(day);
  return c.json<UiResponse>({ showToast: 'Test Reset complete. Reopen the post to see the Cascade.' });
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
