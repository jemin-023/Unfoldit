import {PGlite} from '@electric-sql/pglite';
const DDL=`
create type rel as enum('sets','replaces','extends','partial','withdraws','corrects','restates');
create type tri as enum('yes','no','unknown');
create table chain(id int primary key, issuer text not null, programme text, phase text, session text, field text not null);
create table notice(id int primary key, issuer text not null, sha256 text unique not null, printed_date date, seen_at timestamptz not null, read_state text not null check(read_state in('listed','opened','read','unreadable')));
create table assertion(id int primary key, chain_id int not null references chain, notice_id int not null references notice,
  relation rel not null, value date, scope_id int, target_id int references assertion, revives tri not null default 'unknown',
  issued date not null, evidence text not null,
  recorded_at timestamptz not null, confirmed_at timestamptz, rejected_at timestamptz,
  check ((relation='withdraws')=(target_id is not null and value is null)),
  check ((relation='partial')=(scope_id is not null)));
create table scope(id int primary key, label text not null, members text[]);          -- members null = issuer did not name them
create table scope_answer(user_id int, scope_id int references scope, answer tri not null, basis text, recorded_at timestamptz not null);
create table suspect(chain_id int references chain, notice_id int references notice, primary key(chain_id,notice_id)); -- listed, may belong, not cleared
create table told(user_id int, chain_id int, at timestamptz, result jsonb);
`;
// resolver: pure function of (chain, user, known-at). Issue order, not discovery order.
const SQL=`
with a as (select x.* , (x.confirmed_at is not null and x.confirmed_at<=$3) ok from assertion x
           where chain_id=$1 and recorded_at<=$3 and (rejected_at is null or rejected_at>$3)),
 w as (select target_id from a where relation='withdraws' and ok),
 live as (select a.* from a where ok and relation not in('withdraws','restates') and id not in(select target_id from w)),
 gen as (select * from live where scope_id is null order by issued desc,id desc limit 1),
 par as (select l.*, s.members is null unnamed, coalesce((select answer from scope_answer q where q.user_id=$2 and q.scope_id=l.scope_id and q.recorded_at<=$3 order by recorded_at desc limit 1),'unknown') ans
         from live l join scope s on s.id=l.scope_id where l.issued>=coalesce((select issued from gen),'-infinity'))
select (select value from gen)::text general,
 (select json_agg(json_build_object('value',value::text,'answer',ans,'unnamed',unnamed) order by issued) from par) partials,
 (select count(*)::int from a where not ok) unconfirmed,
 (select count(*)::int from suspect u join notice n on n.id=u.notice_id where u.chain_id=$1 and n.seen_at<=$3 and n.read_state<>'read') unread,
 (select count(*)::int from w) withdrawn,
 (select count(*)::int from a where relation='withdraws' and ok and revives<>'yes') revival_open,
 (select count(*)::int from live l where scope_id is not null and l.issued<(select issued from gen) and l.value>(select value from gen)) partial_later_than_general,
 (select count(*)::int-1 from gen g join live l on l.scope_id is null and l.issued=g.issued) same_day`;
export async function resolve(db,c,u,t){
 const r=(await db.query(SQL,[c,u,t])).rows[0]; const P=r.partials||[];
 const yes=P.filter(p=>p.answer==='yes'), unk=P.filter(p=>p.answer==='unknown');
 const base=yes.length?yes.at(-1).value:r.general;
 const br=[...new Set([base,...unk.map(p=>p.value)])].filter(Boolean);
 const flags=[];
 if(r.unread) flags.push('UNREAD:'+r.unread); if(r.unconfirmed) flags.push('UNCONFIRMED:'+r.unconfirmed); if(r.withdrawn) flags.push('CHANGE_WITHDRAWN'); const open=[];
 if(r.revival_open) open.push('REVIVAL_NOT_CONFIRMED'); if(r.partial_later_than_general) open.push('OLDER_PARTIAL_DATE_IS_LATER'); if(r.same_day>0) open.push('SAME_DAY_NOTICES'); if(!r.general&&!yes.length&&P.length) open.push('GENERAL_DATE_MISSING'); flags.push(...open);
 const state=!br.length?'NO_VALUE':r.unread||r.unconfirmed||open.length?'PROVISIONAL':br.length>1?'CONDITIONAL':'FINAL_AS_CHECKED';
 return {state,branches:br,flags};
}
const db=new PGlite(); await db.exec(DDL);
let nid=0,aid=0,cid=0;
const chain=async()=>{await db.query('insert into chain values($1,$2,$3,$4,$5,$6)',[++cid,'DU','PhD','II','2026-27','admission_last_date']);return cid};
const notice=async(d,seen,st='read')=>{await db.query('insert into notice values($1,$2,$3,$4,$5,$6)',[++nid,'DU','h'+nid,d,seen,st]);return nid};
const A=async(c,rel,val,issued,seen,o={})=>{const n=await notice(issued,seen);await db.query('insert into assertion(id,chain_id,notice_id,relation,value,scope_id,target_id,issued,evidence,recorded_at,confirmed_at) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',[++aid,c,n,rel,val,o.scope??null,o.target??null,issued,'line crop',seen,o.unconf?null:seen]);if(o.revives)await db.query('update assertion set revives=$1 where id=$2',[o.revives,aid]);return aid};
let pass=0,fail=0;const T=async(name,got,exp)=>{const g=JSON.stringify(got),e=JSON.stringify(exp);if(g===e)pass++;else{fail++;console.log('FAIL',name,g,e)};console.log((g===e?'ok   ':'BAD  ')+name+' -> '+g)};
await db.query("insert into scope values(1,'few departments',null),(2,'Physics, Chemistry','{Physics,Chemistry}')");
const now='2026-12-18T00:00Z';
let c=await chain(); await A(c,'sets','2026-11-25','2026-11-16','2026-11-16T10:00Z'); await A(c,'extends','2026-12-10','2026-11-27','2026-11-27T10:00Z'); await A(c,'partial','2026-12-20','2026-12-15','2026-12-15T10:00Z',{scope:1});
const du=c;
await T('1 DU chain, department unknown',await resolve(db,c,1,now),{state:'CONDITIONAL',branches:['2026-12-10','2026-12-20'],flags:[]});
await db.query("insert into scope_answer values(2,1,'yes','department office reply','2026-12-17T00:00Z'),(3,1,'no','department office reply','2026-12-17T00:00Z')");
await T('2 user covered',await resolve(db,c,2,now),{state:'FINAL_AS_CHECKED',branches:['2026-12-20'],flags:[]});
await T('3 user not covered',await resolve(db,c,3,now),{state:'FINAL_AS_CHECKED',branches:['2026-12-10'],flags:[]});
await T('4 replay: what we knew on 1 Dec',await resolve(db,du,1,'2026-12-01T00:00Z'),{state:'FINAL_AS_CHECKED',branches:['2026-12-10'],flags:[]});
c=await chain(); await A(c,'partial','2026-12-20','2026-12-15','2026-12-15T10:00Z',{scope:1}); await A(c,'sets','2026-11-25','2026-11-16','2026-12-16T10:00Z'); await A(c,'extends','2026-12-10','2026-11-27','2026-12-17T10:00Z');
await T('5 same chain found out of order',await resolve(db,c,1,now),{state:'CONDITIONAL',branches:['2026-12-10','2026-12-20'],flags:[]});
c=await chain(); await A(c,'sets','2026-12-10','2026-11-27','2026-11-27T10:00Z'); await A(c,'partial','2026-12-20','2026-12-15','2026-12-15T10:00Z',{scope:1}); await A(c,'extends','2026-12-24','2026-12-17','2026-12-17T10:00Z');
await T('6 general notice after a partial one',await resolve(db,c,1,now),{state:'FINAL_AS_CHECKED',branches:['2026-12-24'],flags:[]});
c=await chain(); await A(c,'sets','2026-11-25','2026-11-16','2026-11-16T10:00Z'); let x=await A(c,'extends','2026-12-10','2026-11-27','2026-11-27T10:00Z'); await A(c,'withdraws',null,'2026-12-01','2026-12-01T10:00Z',{target:x});
await T('7a extension withdrawn, revival not confirmed',await resolve(db,c,1,now),{state:'PROVISIONAL',branches:['2026-11-25'],flags:['CHANGE_WITHDRAWN','REVIVAL_NOT_CONFIRMED']});
await db.query("update assertion set revives='yes' where chain_id=$1 and relation='withdraws'",[c]);
await T('7b reviewer confirms revival',await resolve(db,c,1,now),{state:'FINAL_AS_CHECKED',branches:['2026-11-25'],flags:['CHANGE_WITHDRAWN']});
c=await chain(); await A(c,'sets','2026-12-10','2026-11-27','2026-11-27T10:00Z'); await A(c,'restates','2026-12-10','2026-12-05','2026-12-05T10:00Z');
await T('8 "revised" notice with no field changed',await resolve(db,c,1,now),{state:'FINAL_AS_CHECKED',branches:['2026-12-10'],flags:[]});
c=await chain(); await A(c,'sets','2026-12-10','2026-11-27','2026-11-27T10:00Z'); let n=await notice(null,'2026-12-16T10:00Z','unreadable'); await db.query('insert into suspect values($1,$2)',[c,n]);
await T('9 unread candidate blocks a final result',await resolve(db,c,1,now),{state:'PROVISIONAL',branches:['2026-12-10'],flags:['UNREAD:1']});
c=await chain(); await A(c,'sets','2026-11-25','2026-11-16','2026-11-16T10:00Z'); await A(c,'extends','2026-12-10','2026-11-27','2026-11-27T10:00Z',{unconf:true});
await T('10 link proposed, not confirmed',await resolve(db,c,1,now),{state:'PROVISIONAL',branches:['2026-11-25'],flags:['UNCONFIRMED:1']});
let bad=false;try{await db.query("insert into assertion(id,chain_id,notice_id,relation,value,issued,evidence,recorded_at) values(999,1,1,'partial','2026-12-20','2026-12-15','x',now())")}catch{bad=true}
await T('11 partial without a scope is refused by the database',bad,true);
c=await chain(); await A(c,'partial','2026-12-20','2026-12-15','2026-12-15T10:00Z',{scope:1});
await T('12 user holds only the partial notice',await resolve(db,c,1,now),{state:'PROVISIONAL',branches:['2026-12-20'],flags:['GENERAL_DATE_MISSING']});
c=await chain(); await A(c,'sets','2026-12-10','2026-11-27','2026-11-27T10:00Z'); await A(c,'partial','2026-12-24','2026-12-10','2026-12-10T10:00Z',{scope:1}); await A(c,'extends','2026-12-17','2026-12-12','2026-12-12T10:00Z');
await T('13 later general date is earlier than an older partial date',await resolve(db,c,1,now),{state:'PROVISIONAL',branches:['2026-12-17'],flags:['OLDER_PARTIAL_DATE_IS_LATER']});
console.log(pass,'passed',fail,'failed');
