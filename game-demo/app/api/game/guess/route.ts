import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { username, input } = await req.json();
    const session = global.gameSessions[username];

    if (!session) {
      return NextResponse.json({ status: 'error', msg: '请先开始游戏' }, { status: 400 });
    }

    const { secret } = session;
    session.count += 1;

    // 长度不一致
    if (input.length !== secret.length) {
      return NextResponse.json({
        status: 'lenError',
        tip: `需要输入 ${secret.length} 位字符`
      });
    }

    // 完全猜对
    if (input === secret) {
      const key = session.difficulty;
      global.gameRanks[key].push({
        name: username,
        count: session.count
      });
      global.gameRanks[key].sort((a, b) => a.count - b.count);
      global.gameRanks[key] = global.gameRanks[key].slice(0, 8);

      delete global.gameSessions[username];
      return NextResponse.json({
        status: 'win',
        count: session.count
      });
    }

    // 字符校验
    let correctPos = 0;
    let correctChar = 0;
    const secretArr = secret.split('');
    const inputArr = input.split('');

    // 先匹配位置正确
    for (let i = 0; i < secretArr.length; i++) {
      if (secretArr[i] === inputArr[i]) {
        correctPos++;
        secretArr[i] = '';
        inputArr[i] = '';
      }
    }

    // 再匹配字符正确、位置错误
    for (let i = 0; i < inputArr.length; i++) {
      if (!inputArr[i]) continue;
      const idx = secretArr.indexOf(inputArr[i]);
      if (idx > -1) {
        correctChar++;
        secretArr[idx] = '';
      }
    }

    return NextResponse.json({
      status: 'playing',
      count: session.count,
      correctPos,
      correctChar
    });

  } catch (e) {
    return NextResponse.json({ status: 'error', msg: '校验失败' }, { status: 500 });
  }
}