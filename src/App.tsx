/* biome-ignore-all lint/a11y/useButtonType: button type is controlled by this demo */
import { useState } from 'react';

// ベンチマーク結果の型定義
type BenchmarkResult = {
  mapTime: number;
  recordTime: number;
};

type Results = {
  insert: BenchmarkResult;
  get: BenchmarkResult;
  delete: BenchmarkResult;
};

// モック用の構造体型
type MockStruct = {
  id: number;
  value: string;
  active: boolean;
};

export default function App() {
  const [iterations, setIterations] = useState<number>(100000);
  const [status, setStatus] = useState<'idle' | 'preparing' | 'running' | 'done'>('idle');
  const [results, setResults] = useState<Results | null>(null);

  // 実行ボタンを押した時の処理
  const handleRun = () => {
    setStatus('preparing');
    setResults(null);

    // UIの「準備中...」を描画させるために、処理を非同期に遅延させる
    setTimeout(() => {
      runBenchmark(iterations);
    }, 50);
  };

  const runBenchmark = (count: number) => {
    // 1. 事前準備 (純粋な処理速度を測るため、UUID生成時間は除外する)
    const uuids: string[] = new Array(count);
    for (let i = 0; i < count; i++) {
      uuids[i] = crypto.randomUUID ? crypto.randomUUID() : `uuid-${Math.random()}-${i}`;
    }

    const mockStruct: MockStruct = { id: 1, value: 'test data', active: true };
    const map = new Map<string, MockStruct>();
    const record: Record<string, MockStruct> = {};

    setStatus('running');

    // UI描画のための再遅延
    setTimeout(() => {
      // ==========================================
      // [1] Insert (挿入)
      // ==========================================
      let start = performance.now();
      for (let i = 0; i < count; i++) {
        map.set(uuids[i], mockStruct);
      }
      const mapInsertTime = performance.now() - start;

      start = performance.now();
      for (let i = 0; i < count; i++) {
        record[uuids[i]] = mockStruct;
      }
      const recordInsertTime = performance.now() - start;

      // ==========================================
      // [2] Get (取得)
      // ==========================================
      start = performance.now();
      for (let i = 0; i < count; i++) {
        void map.get(uuids[i]);
      }
      const mapGetTime = performance.now() - start;

      start = performance.now();
      for (let i = 0; i < count; i++) {
        void record[uuids[i]];
      }
      const recordGetTime = performance.now() - start;

      // ==========================================
      // [3] Delete (削除)
      // ==========================================
      start = performance.now();
      for (let i = 0; i < count; i++) {
        map.delete(uuids[i]);
      }
      const mapDeleteTime = performance.now() - start;

      start = performance.now();
      for (let i = 0; i < count; i++) {
        delete record[uuids[i]];
      }
      const recordDeleteTime = performance.now() - start;

      // 結果をStateに保存
      setResults({
        insert: { mapTime: mapInsertTime, recordTime: recordInsertTime },
        get: { mapTime: mapGetTime, recordTime: recordGetTime },
        delete: { mapTime: mapDeleteTime, recordTime: recordDeleteTime },
      });
      setStatus('done');
    }, 50);
  };

  // タイムをフォーマットするヘルパー関数
  const formatTime = (ms: number) => `${ms.toFixed(2)} ms`;

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Map vs Record (TypeScript) ベンチマーク</h2>
      <p style={{ color: '#555' }}>Key: String (UUID) / Value: オブジェクト構造体</p>

      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="iterations" style={{ marginRight: '10px' }}>試行回数:</label>
        <select
          id="iterations"
          value={iterations}
          onChange={(e) => setIterations(Number(e.target.value))}
          disabled={status === 'preparing' || status === 'running'}
          style={{ padding: '8px', fontSize: '16px', marginRight: '10px' }}
        >
          <option value={10000}>1万件</option>
          <option value={100000}>10万件</option>
          <option value={1000000}>100万件</option>
          <option value={10000000}>1000万件</option>
        </select>
        <button
          onClick={handleRun}
          disabled={status === 'preparing' || status === 'running'}
          style={{
            padding: '8px 16px',
            fontSize: '16px',
            cursor: status === 'preparing' || status === 'running' ? 'not-allowed' : 'pointer',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px'
          }}
        >
          ベンチマークを実行
        </button>
      </div>

      <div style={{ minHeight: '40px', marginBottom: '20px', fontWeight: 'bold', color: '#d32f2f' }}>
        {status === 'preparing' && 'UUIDを生成・準備中...'}
        {status === 'running' && '計測中... (ブラウザが少し固まります)'}
      </div>

      {results && status === 'done' && (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '20px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f4f4f4', borderBottom: '2px solid #ddd' }}>
              <th style={{ padding: '12px' }}>処理の種類</th>
              <th style={{ padding: '12px' }}>Map&lt;K, V&gt;</th>
              <th style={{ padding: '12px' }}>Record&lt;K, V&gt;</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '12px', fontWeight: 'bold' }}>挿入 (Insert)</td>
              <td style={{ padding: '12px' }}>{formatTime(results.insert.mapTime)}</td>
              <td style={{ padding: '12px' }}>{formatTime(results.insert.recordTime)}</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '12px', fontWeight: 'bold' }}>取得 (Get)</td>
              <td style={{ padding: '12px' }}>{formatTime(results.get.mapTime)}</td>
              <td style={{ padding: '12px' }}>{formatTime(results.get.recordTime)}</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '12px', fontWeight: 'bold' }}>削除 (Delete)</td>
              <td style={{ padding: '12px', color: '#d32f2f', fontWeight: 'bold' }}>
                {formatTime(results.delete.mapTime)}
              </td>
              <td style={{ padding: '12px', color: '#d32f2f', fontWeight: 'bold' }}>
                {formatTime(results.delete.recordTime)}
              </td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
}