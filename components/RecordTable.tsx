export default function RecordTable({headers,rows}:{headers:string[];rows:(string|number|null)[][]}){
 return <div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-sm text-left"><thead className="bg-slate-100"><tr>{headers.map(h=><th key={h} className="p-3 whitespace-nowrap">{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i} className="border-t">{r.map((v,j)=><td key={j} className="p-3">{v??"—"}</td>)}</tr>)}</tbody></table>{!rows.length&&<p className="p-6 text-gray-500">No records found.</p>}</div>;
}
