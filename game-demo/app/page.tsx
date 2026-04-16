'use client';
import { useState, useEffect } from 'react';

type RankData = {
  easy: Array<{ name: string; count: number }>;
  normal: Array<{ name: string; count: number }>;
  hard: Array<{ name: string; count: number }>;
};

export default function Home() {
  const [username, setUsername] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'normal' | 'hard'>('easy');
  const [gameStart, setGameStart] = useState(false);
  const [tip, setTip] = useState('请选择难度，开始密码破译挑战');
  const [count, setCount] = useState(0);
  const [pwdLen, setPwdLen] = useState(3);
  const [inputVal, setInputVal] = useState('');
  const [ranks, setRanks] = useState<RankData>({ easy: [], normal: [], hard: [] });

  async function loadRank() {
    try {
      const res = await fetch('/api/game/rank');
      const data = await res.json();
      setRanks(data);
    } catch (e) {
      setRanks({ easy: [], normal: [], hard: [] });
    }
  }

  useEffect(() => {
    loadRank();
  }, []);

  async function startGame() {
    if (!username.trim()) return alert('请输入游戏昵称');

    const res = await fetch('/api/game/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, difficulty })
    });
    const data = await res.json();

    if (data.ok) {
      setGameStart(true);
      setCount(0);
      setPwdLen(data.len);
      setInputVal('');
      setTip('密码已生成，开始破译！');
    }
  }

  async function submitAnswer() {
    if (!inputVal) return;

    const res = await fetch('/api/game/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, input: inputVal })
    });
    const data = await res.json();

    if (data.status === 'error') {
      alert(data.msg);
      return;
    }

    setCount(data.count);

    if (data.status === 'lenError') {
      setTip(`⚠️ ${data.tip}`);
      return;
    }

    if (data.status === 'win') {
      setTip(`🎉 破译成功！总共尝试 ${data.count} 次`);
      loadRank();
      setGameStart(false);
      return;
    }

    setTip(`✅ 位置正确：${data.correctPos} 个 | ⚙️ 字符正确位置错误：${data.correctChar} 个`);
    setInputVal('');
  }

  const diffText = {
    easy: '简单 3位小写字母',
    normal: '普通 5位字母+数字',
    hard: '困难 7位大小写+数字'
  };

  return (
    <div style={container}>
      <div style={particleBg} />
      <div style={wrap}>
        <header style={header}>
          <h1 style={title}>密码破译大师</h1>
          <p style={subTitle}>全栈进阶 · 逻辑强化版</p>
        </header>

        {/* 游戏规则说明 新增区域 */}
        <div style={ruleCard}>
          <h3 style={ruleTitle}>📖 游戏规则</h3>
          <div style={ruleText}>
            <p>1. 系统随机生成一串神秘密码，你需要不断猜测破译</p>
            <p>2. 难度区分：</p>
            <p>&nbsp;&nbsp;🟢 简单：3位纯小写字母</p>
            <p>&nbsp;&nbsp;🟡 普通：5位小写字母 + 数字</p>
            <p>&nbsp;&nbsp;🔴 困难：7位大小写字母 + 数字混合</p>
            <p>3. 结果提示说明：</p>
            <p>&nbsp;&nbsp;✅ 位置正确：字符、位置完全匹配</p>
            <p>&nbsp;&nbsp;⚙️ 字符正确位置错误：字符存在，但位置不对</p>
            <p>4. 破译成功后，自动计入对应难度排行榜，次数越少排名越高</p>
          </div>
        </div>

        <div style={card}>
          <div style={row}>
            <input
              placeholder="输入你的昵称"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={input}
            />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as any)}
              style={select}
            >
              <option value="easy">简单</option>
              <option value="normal">普通</option>
              <option value="hard">困难</option>
            </select>
          </div>

          <div style={btnRow}>
            <button onClick={startGame} style={btnPrimary}>
              {gameStart ? '重新开局' : '开始破译'}
            </button>
          </div>

          {gameStart && (
            <div style={gameArea}>
              <div style={infoBar}>
                <span>难度：{diffText[difficulty]}</span>
                <span>密码长度：{pwdLen} 位</span>
                <span>尝试次数：{count}</span>
              </div>

              <input
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitAnswer()}
                placeholder="输入破译密码，回车提交"
                style={gameInput}
              />

              <button onClick={submitAnswer} style={submitBtn}>提交答案</button>
              <div style={tipBox}>{tip}</div>
            </div>
          )}
        </div>

        <div style={card}>
          <h3 style={cardTitle}>🏆 分难度排行榜</h3>
          <div style={rankWrap}>
            {(['easy', 'normal', 'hard'] as const).map(key => (
              <div key={key} style={rankSection}>
                <div style={rankHeader}>
                  {key === 'easy' ? '🟢 简单模式' : key === 'normal' ? '🟡 普通模式' : '🔴 困难模式'}
                </div>
                {ranks[key].length === 0
                  ? <div style={emptyText}>暂无记录</div>
                  : ranks[key].map((item, idx) => (
                    <div key={idx} style={rankItem}>
                      <span>NO.{idx + 1}</span>
                      <span>{item.name}</span>
                      <span style={countText}>{item.count} 次</span>
                    </div>
                  ))
                }
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const container: React.CSSProperties = {
  minHeight: '100vh',
  background: '#050914',
  color: '#e2e8f0',
  fontFamily: 'system-ui, sans-serif',
  position: 'relative',
};
const particleBg: React.CSSProperties = {
  position: 'fixed',
  width: '100%',
  height: '100%',
  background: 'radial-gradient(circle at 30% 20%, rgba(30,60,120,0.2), transparent 40%), radial-gradient(circle at 70% 60%, rgba(20,80,160,0.15), transparent 50%)',
  zIndex: 0,
  pointerEvents: 'none'
};
const wrap: React.CSSProperties = {
  position: 'relative',
  zIndex: 1,
  maxWidth: '650px',
  margin: '0 auto',
  padding: '40px 20px',
};
const header: React.CSSProperties = { textAlign: 'center', marginBottom: '20px' };
const title: React.CSSProperties = {
  fontSize: '40px',
  margin: 0,
  background: 'linear-gradient(90deg,#22d3ee,#3b82f6,#a855f7)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  letterSpacing: '4px'
};
const subTitle: React.CSSProperties = { color: '#64748b', fontSize: '16px', marginTop: '8px' };

// 规则卡片样式
const ruleCard: React.CSSProperties = {
  background: 'rgba(15,23,42,0.7)',
  border: '1px solid rgba(59,130,246,0.2)',
  borderRadius: '16px',
  padding: '24px',
  marginBottom: '28px',
  backdropFilter: 'blur(6px)'
};
const ruleTitle: React.CSSProperties = {
  margin: '0 0 12px 0',
  color: '#38bdf8',
  fontSize: '18px'
};
const ruleText: React.CSSProperties = {
  color: '#94a3b8',
  lineHeight: '1.6',
  fontSize: '14px',
  margin: 0
};

const card: React.CSSProperties = {
  background: 'rgba(15,23,42,0.85)',
  border: '1px solid rgba(59,130,246,0.25)',
  borderRadius: '20px',
  padding: '32px',
  marginBottom: '28px',
  boxShadow: '0 0 30px rgba(37, 99, 235, 0.1)',
  backdropFilter: 'blur(8px)'
};
const row: React.CSSProperties = { display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' };
const input: React.CSSProperties = {
  flex: 1,
  minWidth: '200px',
  padding: '16px 20px',
  background: 'rgba(15,23,42,0.9)',
  border: '1px solid rgba(96,165,250,0.3)',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '16px',
  outline: 'none',
};
const select: React.CSSProperties = {
  padding: '16px 20px',
  background: 'rgba(15,23,42,0.9)',
  border: '1px solid rgba(96,165,250,0.3)',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '16px',
  outline: 'none',
  cursor: 'pointer'
};
const btnRow: React.CSSProperties = { display: 'flex', gap: '12px' };
const btnPrimary: React.CSSProperties = {
  padding: '14px 28px',
  background: 'linear-gradient(135deg,#2563eb,#0ea5e9)',
  border: 'none',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '16px',
  cursor: 'pointer',
  boxShadow: '0 0 15px rgba(14, 165,233,0.3)',
};
const gameArea: React.CSSProperties = { marginTop: '24px' };
const infoBar: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '8px',
  color: '#94a3b8',
  marginBottom: '16px',
  fontSize: '14px'
};
const gameInput: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '18px 22px',
  background: '#0f172a',
  border: '1px solid rgba(34,211,238,0.35)',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '18px',
  marginBottom: '14px',
  outline: 'none'
};
const submitBtn: React.CSSProperties = {
  padding: '12px 24px',
  background: '#1e40af',
  border: 'none',
  borderRadius: '10px',
  color: '#fff',
  marginBottom: '16px',
  cursor: 'pointer'
};
const tipBox: React.CSSProperties = {
  padding: '16px',
  background: 'rgba(14,165,233,0.1)',
  borderLeft: '4px solid #22d3ee',
  borderRadius: '0 10px 10px 0',
  color: '#bae6fd',
  fontSize: '16px',
};
const cardTitle: React.CSSProperties = { margin: '0 0 24px 0', color: '#cbd5e1', fontSize: '20px' };
const rankWrap: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '20px' };
const rankSection: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '8px' };
const rankHeader: React.CSSProperties = { color: '#94a3b8', fontSize: '16px', fontWeight: 'bold' };
const rankItem: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '12px 16px',
  background: 'rgba(30,41,59,0.6)',
  borderRadius: '10px',
  color: '#a0b4d8'
};
const countText: React.CSSProperties = { color: '#facc15', fontWeight: 'bold' };
const emptyText: React.CSSProperties = { textAlign: 'center', color: '#475569', padding: '16px 0' };