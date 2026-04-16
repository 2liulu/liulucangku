import { NextResponse } from 'next/server';

declare global {
  var gameSessions: Record<string, {
    secret: string;
    count: number;
    difficulty: 'easy' | 'normal' | 'hard';
  }>;
  var gameRanks: {
    easy: Array<{ name: string; count: number }>;
    normal: Array<{ name: string; count: number }>;
    hard: Array<{ name: string; count: number }>;
  };
}

global.gameSessions = global.gameSessions || {};
global.gameRanks = global.gameRanks || {
  easy: [],
  normal: [],
  hard: []
};

// 生成随机密码
function createSecret(diff: string) {
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const num = '0123456789';
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  let pool = '';
  let len = 3;

  if (diff === 'easy') {
    pool = lower;
    len = 3;
  }
  if (diff === 'normal') {
    pool = lower + num;
    len = 5;
  }
  if (diff === 'hard') {
    pool = lower + upper + num;
    len = 7;
  }

  let res = '';
  for (let i = 0; i < len; i++) {
    const rnd = Math.floor(Math.random() * pool.length);
    res += pool[rnd];
  }
  return res;
}

export async function POST(req: Request) {
  try {
    const { username, difficulty } = await req.json();
    if (!username || !difficulty) {
      return NextResponse.json({ ok: false, msg: '参数缺失' }, { status: 400 });
    }

    const secret = createSecret(difficulty);

    global.gameSessions[username] = {
      secret,
      count: 0,
      difficulty
    };

    return NextResponse.json({ ok: true, len: secret.length });
  } catch (e) {
    return NextResponse.json({ ok: false, msg: '服务异常' }, { status: 500 });
  }
}