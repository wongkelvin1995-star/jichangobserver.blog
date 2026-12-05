import { useMemo, useState } from 'react';
import { dimensions, compositeScore, type DimensionKey } from '../../lib/scoring';
import { cycleSaving, unitPrice, entryMonthly, yuan, perGB, CATEGORY_LABEL, PRICE_LABEL } from '../../lib/pricing';
import { parseLatencyText, parseNumbers, mean, median, stdev, distribution, timeSlot, TIME_SLOTS } from '../../lib/stats';
import { THIRD_PARTY_LABEL } from '../../lib/site';
import type { Airport, Benchmark } from '../../types';

export interface ToolProps { slug: string; airports?: Airport[]; benchmarks?: Benchmark[]; dataDate?: string }

const num = (s: string) => (s.trim() === '' || Number.isNaN(Number(s)) ? null : Number(s));
const f1 = (n: number | null) => (n === null ? '—' : n.toFixed(1));

function Field({ label, value, onChange, type = 'number', placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (<label className="field">{label}<input type={type} inputMode={type === 'number' ? 'decimal' : undefined} min={type === 'number' ? 0 : undefined} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></label>);
}
function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (<label className="field">{label}<select value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>);
}
function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="tablebox"><table className="rtable"><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={head[j]}>{c}</td>)}</tr>)}</tbody></table></div>
  );
}

function Score() {
  const [v, setV] = useState<Record<string, string>>({});
  const scores = Object.fromEntries(dimensions.map((d) => [d.key, num(v[d.key] ?? '')])) as Record<DimensionKey, number | null>;
  const total = compositeScore(scores);
  const filled = dimensions.filter((d) => scores[d.key as DimensionKey] !== null);
  const invalid = filled.filter((d) => { const x = scores[d.key as DimensionKey]!; return x < 0 || x > d.weight; });
  return (<>
    <div className="formgrid">{dimensions.map((d) => <Field key={d.key} label={`${d.label}（0–${d.weight}）`} value={v[d.key] ?? ''} onChange={(x) => setV({ ...v, [d.key]: x })} />)}</div>
    <div className="result" aria-live="polite">
      {invalid.length > 0 ? <p>超出范围：{invalid.map((d) => d.label).join('、')}</p>
        : total !== null ? <p><strong>综合评分：{total} / 100</strong></p>
          : <p>已录入 {filled.length} / {dimensions.length} 个维度。维度不全时不生成综合分。</p>}
      <p style={{ fontSize: 13 }}>结果仅基于你录入的分数，请按<a href="/methodology/">评分规则</a>打分。</p>
    </div>
  </>);
}

function Compare({ airports }: { airports: Airport[] }) {
  const [picked, setPicked] = useState<string[]>(['lingdong', 'twilight']);
  const chosen = airports.filter((a) => picked.includes(a.slug));
  const toggle = (s: string) => setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : p.length < 4 ? [...p, s] : p));
  const rows: [string, (a: Airport) => string][] = [
    ['入门月付', (a) => { const p = entryMonthly(a); return p ? `${yuan(p.prices.month!)} / ${p.trafficGB} GB` : '—'; }],
    ['节点（资料）', (a) => a.network.nodeText ?? '未写明'], ['线路（资料）', (a) => a.network.lineTypes.join('；') || '未写明'], ['协议', (a) => a.network.protocols.join('、') || '未写明'],
    ['第三方客户端', (a) => THIRD_PARTY_LABEL[a.thirdParty]], ['设备', (a) => a.clients.devices ?? '未写明'], ['支付', (a) => a.support.payment ?? '未写明'], ['退款', (a) => a.support.refund ?? '未写明'],
  ];
  return (<>
    <fieldset style={{ border: 0, padding: 0, margin: '0 0 18px' }}><legend>选择 2–4 个品牌（已选 {picked.length}）</legend>
      <div className="formgrid">{airports.map((a) => <label key={a.slug} className="check"><input type="checkbox" checked={picked.includes(a.slug)} disabled={!picked.includes(a.slug) && picked.length >= 4} onChange={() => toggle(a.slug)} />{a.name}</label>)}</div></fieldset>
    {chosen.length < 2 ? <p>请至少选择两个品牌。</p> : <Table head={['项目', ...chosen.map((a) => a.name)]} rows={rows.map(([l, fn]) => [<strong key="l">{l}</strong>, ...chosen.map(fn)])} />}
  </>);
}

function PerGb() {
  const [price, setPrice] = useState(''); const [gb, setGb] = useState(''); const [months, setMonths] = useState('1'); const [used, setUsed] = useState('');
  const p = num(price), g = num(gb), m = num(months), u = num(used);
  const ok = p !== null && g !== null && m !== null && g > 0 && m > 0;
  return (<>
    <div className="formgrid"><Field label="套餐总价（元）" value={price} onChange={setPrice} /><Field label="每月流量（GB）" value={gb} onChange={setGb} /><Field label="覆盖月数（流量包填 1 并填总流量）" value={months} onChange={setMonths} /><Field label="实际每月用量（GB，可选）" value={used} onChange={setUsed} /></div>
    <div className="result" aria-live="polite">{!ok ? <p>请填写价格、流量与月数。</p> : <><p><strong>标称单价：¥{(p / (g * m)).toFixed(3)} / GB</strong>；折合每月 {yuan(p / m)}</p>{u !== null && u > 0 && <p>按实际用量：¥{(p / (Math.min(u, g) * m)).toFixed(3)} / GB{u > g ? '（用量超过套餐流量，需另购）' : ''}</p>}</>}</div>
  </>);
}

function Cycle() {
  const [mon, setMon] = useState(''); const [price, setPrice] = useState(''); const [months, setMonths] = useState('12');
  const a = num(mon), b = num(price), n = Number(months);
  const r = a !== null && b !== null && a > 0 && b > 0 ? cycleSaving(a, b, n) : null;
  return (<>
    <div className="formgrid"><Field label="月付价（元）" value={mon} onChange={setMon} /><Field label="长周期总价（元）" value={price} onChange={setPrice} /><Select label="长周期长度" value={months} onChange={setMonths} options={[['3', '季付'], ['6', '半年付'], ['12', '年付'], ['24', '两年付'], ['36', '三年付']]} /></div>
    <div className="result" aria-live="polite">{!r ? <p>请填写两个价格。</p> : <><p><strong>折合每月 {yuan(r.perMonth)}</strong>；逐月支付合计 {yuan(r.byMonth)}。</p><p>{r.saving >= 0 ? `长周期少付 ${yuan(r.saving)}（${r.percent.toFixed(1)}%）` : `长周期反而多付 ${yuan(-r.saving)}`}。</p><p>若服务在第 {Math.ceil(b! / a!)} 个月之前不可用且无法退款，逐月支付会更划算。</p></>}</div>
  </>);
}

function Latency() {
  const [text, setText] = useState('');
  const lines = useMemo(() => parseLatencyText(text), [text]);
  const ok = lines.filter((l) => l.ms !== null);
  const values = ok.map((l) => l.ms!);
  const sorted = [...ok].sort((x, y) => x.ms! - y.ms!);
  return (<>
    <label className="field">每行一个节点，例如 “香港01 26” 或 “日本04 timeout”<textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder={'香港01 26ms\n日本04 timeout'} /></label>
    <div className="result" aria-live="polite">{lines.length === 0 ? <p>尚无可识别的数据。请勿粘贴订阅链接。</p> : <>
      <p><strong>{lines.length} 个节点，{ok.length} 个有读数（{((ok.length / lines.length) * 100).toFixed(1)}%）</strong>；平均 {f1(mean(values))} ms，中位数 {f1(median(values))} ms。</p>
      <Table head={['区间', '节点数']} rows={distribution(values).map((d) => [d.label, d.count])} />
      {sorted.length > 0 && <p>最低：{sorted[0]!.name} {sorted[0]!.ms} ms；最高：{sorted.at(-1)!.name} {sorted.at(-1)!.ms} ms。</p>}
    </>}</div>
  </>);
}

function Median() {
  const [text, setText] = useState('');
  const v = parseNumbers(text);
  return (<>
    <label className="field">输入数值（空格、逗号或换行分隔，单位 ms）<textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} /></label>
    <div className="result" aria-live="polite">{v.length === 0 ? <p>等待输入。</p> : <Table head={['样本数', '均值', '中位数', '最小', '最大', '标准差']} rows={[[v.length, f1(mean(v)), f1(median(v)), Math.min(...v), Math.max(...v), f1(stdev(v))]]} />}</div>
  </>);
}

function History({ airports, benchmarks }: { airports: Airport[]; benchmarks: Benchmark[] }) {
  const [brand, setBrand] = useState(''); const [region, setRegion] = useState(''); const [slot, setSlot] = useState(''); const [from, setFrom] = useState('');
  const name = (s: string) => airports.find((a) => a.slug === s)?.name ?? s;
  const regions = [...new Set(benchmarks.flatMap((b) => b.regions.map((r) => r.region)))];
  const date = (b: Benchmark) => b.date ?? b.dateTo ?? '';
  const list = benchmarks.filter((b) => (!brand || b.brand === brand) && (!region || b.regions.some((r) => r.region === region)) && (!slot || timeSlot(b.timeFrom ?? b.time ?? '99:99') === slot) && (!from || date(b) >= from));
  return (<>
    <div className="formgrid">
      <Select label="品牌" value={brand} onChange={setBrand} options={[['', '全部'], ...[...new Set(benchmarks.map((b) => b.brand))].map((s) => [s, name(s)] as [string, string])]} />
      <Select label="节点地区" value={region} onChange={setRegion} options={[['', '全部'], ...regions.map((r) => [r, r] as [string, string])]} />
      <Select label="时段" value={slot} onChange={setSlot} options={[['', '全部'], ...TIME_SLOTS.map((s) => [s.label, s.label] as [string, string])]} />
      <Field label="起始日期" type="date" value={from} onChange={setFrom} />
    </div>
    <p aria-live="polite">共 {list.length} 条记录。不同方法的记录不可直接比较。</p>
    <Table head={['记录', '日期', '时间', region ? `${region}结果` : '摘要']} rows={list.map((b) => {
      const r = b.regions.find((x) => x.region === region);
      const sum = r ? (r.speedMbps ? `${r.speedMbps} Mbps / TLS ${r.tlsMs} ms` : r.avg ? `平均 ${r.avg} ms` : '无读数') : b.summary ? `${b.summary.responded}/${b.summary.nodes} 有读数，均值 ${b.summary.avg} ms` : b.totalNodes ? `${b.totalNodes} 节点测速` : '单次记录';
      return [<a key="a" href={`/benchmarks/${b.id}/`}>{b.title}</a>, b.date ?? `${b.dateFrom} 至 ${b.dateTo}`, b.timeFrom ?? b.time ?? '未注明', sum];
    })} />
  </>);
}

function PriceHistory({ airports, dataDate }: { airports: Airport[]; dataDate: string }) {
  const [brand, setBrand] = useState('lingdong');
  const a = airports.find((x) => x.slug === brand)!;
  return (<>
    <div className="formgrid"><Select label="品牌" value={brand} onChange={setBrand} options={airports.map((x) => [x.slug, x.name])} /></div>
    <div className="note"><p>目前只有一个价格版本（{a.source.verifiedAt || dataDate}），尚无可比较的价格变化记录。以下为基准快照。</p></div>
    <Table head={['套餐', '类型', '标价']} rows={a.plans.map((p) => [p.name, CATEGORY_LABEL[p.category], Object.entries(p.prices).map(([k, v]) => `${PRICE_LABEL[k]} ${yuan(v)}`).join('｜')])} />
  </>);
}

function Clients({ airports }: { airports: Airport[] }) {
  const [policy, setPolicy] = useState(''); const [os, setOs] = useState(''); const [proto, setProto] = useState('');
  const list = airports.filter((a) => (!policy || a.thirdParty === policy) && (!os || a.clients.platforms.includes(os)) && (!proto || a.network.protocols.includes(proto as never)));
  return (<>
    <div className="formgrid">
      <Select label="第三方客户端政策" value={policy} onChange={setPolicy} options={[['', '全部'], ...Object.entries(THIRD_PARTY_LABEL)]} />
      <Select label="资料写明支持的系统" value={os} onChange={setOs} options={[['', '不限'], ...['Windows', 'macOS', 'Android', 'iOS', 'Linux', '路由器', '软路由'].map((x) => [x, x] as [string, string])]} />
      <Select label="协议" value={proto} onChange={setProto} options={[['', '不限'], ...['Shadowsocks', 'VLESS', 'Trojan', 'Hysteria2'].map((x) => [x, x] as [string, string])]} />
    </div>
    <p aria-live="polite">匹配 {list.length} 家。资料未列系统的品牌在按系统筛选时不会出现。</p>
    <Table head={['品牌', '政策', '协议', '系统']} rows={list.map((a) => [<a key="a" href={`/brands/${a.slug}/`}>{a.name}</a>, THIRD_PARTY_LABEL[a.thirdParty], a.network.protocols.join('、'), a.clients.platforms.join('、') || '资料未列'])} />
  </>);
}

function Fit({ airports }: { airports: Airport[] }) {
  const [gb, setGb] = useState('150'); const [budget, setBudget] = useState('40'); const [third, setThird] = useState(false);
  const g = num(gb), b = num(budget);
  const list = g === null || b === null ? [] : airports.filter((a) => !third || a.thirdParty === 'supported' || a.thirdParty === 'apply')
    .flatMap((a) => a.plans.filter((p) => p.category === 'periodic' && p.trafficGB !== null && p.trafficGB >= g && p.prices.month !== undefined && p.prices.month <= b).map((p) => ({ a, p })))
    .sort((x, y) => x.p.prices.month! - y.p.prices.month! || y.p.trafficGB! - x.p.trafficGB!);
  return (<>
    <div className="formgrid"><Field label="每月需要流量（GB）" value={gb} onChange={setGb} /><Field label="月预算上限（元）" value={budget} onChange={setBudget} /></div>
    <label className="check"><input type="checkbox" checked={third} onChange={(e) => setThird(e.target.checked)} />需要第三方客户端（含需向客服确认）</label>
    <div className="result" aria-live="polite"><p>匹配 {list.length} 个周期套餐，按月付价排列。这是条件筛选，不是质量推荐。</p>
      <Table head={['品牌', '套餐', '月付', '流量', '单价']} rows={list.slice(0, 20).map(({ a, p }) => [<a key="a" href={`/brands/${a.slug}/`}>{a.name}</a>, p.name, yuan(p.prices.month!), `${p.trafficGB} GB`, perGB(unitPrice(p))])} /></div>
  </>);
}

const RISK = ['确认从官网进入并核对域名', '读过退款条款，或拿到客服书面答复', '清楚流量重置日与是否结转', '清楚设备数限制与流量包限制', '确认是否提供订阅链接、是否支持自己的客户端', '核对优惠码适用范围和结算页实付金额', '首次只买月付或最小套餐', '已在自己的常用时段实测过再考虑长周期', '不购买第三方转售的订阅或网盘客户端', '保存订单、价格与条款截图'];
const CRED = ['写明测试日期与时间', '写明时区', '写明测试地点与运营商', '写明本地带宽与设备', '写明测试工具与版本', '列出节点名称与地区', '同时给出下载、上传与延迟', '给出丢包或抖动', '包含多个日期的重复测试', '包含晚高峰样本', '保留原始截图并遮盖敏感信息', '披露推广或运营关系'];

function Checklist({ items, kind }: { items: string[]; kind: 'risk' | 'cred' }) {
  const [on, setOn] = useState<boolean[]>(items.map(() => false));
  const n = on.filter(Boolean).length;
  const left = items.filter((_, i) => !on[i]);
  const verdict = kind === 'risk'
    ? (left.length === 0 ? '清单项目已全部确认。风险降低但不会归零。' : `还有 ${left.length} 项未确认。`)
    : n >= 10 ? '要素较完整，可支持该测试环境下的结论。' : n >= 6 ? '部分要素缺失，结论应限定在单次、局部范围。' : '要素缺失较多，只宜当作线索，不宜作为购买依据。';
  return (<>
    {items.map((t, i) => <label key={t} className="check"><input type="checkbox" checked={on[i]} onChange={() => setOn(on.map((x, j) => (j === i ? !x : x)))} />{t}</label>)}
    <div className="result" aria-live="polite"><p><strong>{n} / {items.length}</strong> · {verdict}</p>{kind === 'risk' && left.length > 0 && <ul style={{ listStyle: 'disc', paddingLeft: 20 }}>{left.map((t) => <li key={t}>{t}</li>)}</ul>}
      {kind === 'cred' && <p style={{ fontSize: 13 }}>这是要素完整度检查，无法判断数据是否被篡改。</p>}</div>
  </>);
}

export default function Tool({ slug, airports = [], benchmarks = [], dataDate = '' }: ToolProps) {
  switch (slug) {
    case 'score': return <Score />;
    case 'compare': return <Compare airports={airports} />;
    case 'per-gb': return <PerGb />;
    case 'cycle': return <Cycle />;
    case 'latency': return <Latency />;
    case 'median': return <Median />;
    case 'history': return <History airports={airports} benchmarks={benchmarks} />;
    case 'price-history': return <PriceHistory airports={airports} dataDate={dataDate} />;
    case 'clients': return <Clients airports={airports} />;
    case 'fit': return <Fit airports={airports} />;
    case 'risk-check': return <Checklist items={RISK} kind="risk" />;
    case 'credibility': return <Checklist items={CRED} kind="cred" />;
    default: return <p>未知工具。</p>;
  }
}
