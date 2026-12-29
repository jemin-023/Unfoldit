export PATH="/c/Program Files/PostgreSQL/18/bin:$PATH" PGPORT=55439 PGHOST=127.0.0.1 PGUSER=t PGDATABASE=postgres PGCLIENTENCODING=UTF8
q(){ psql -XAtq -c "$1" 2>&1 | head -1; }
nw(){ q "INSERT INTO actions(case_id,contact_id,parent_id,subject,body,basis_version) SELECT 1,${1:-1},${2:-NULL},'Q','Does the 15 Dec extension cover my department?',basis_version FROM cases WHERE case_id=1 RETURNING action_id"; }
ap(){ psql -XAtq -c "SET app.uid='${2:-asha}'" -c "SELECT 'ok' FROM approve_plan(1, ARRAY[$1], digest_of(describe_plan(ARRAY[$1])), '${3:-20 days}')" 2>&1 | head -1; }
cl(){ q "SELECT claim_send($1)"; }
send(){ q "INSERT INTO provider_calls(action_id,k,payload) SELECT action_id,approval_id,payload FROM outbox WHERE action_id=$1"; }
st(){ q "SELECT state FROM actions WHERE action_id=$1"; }
psql -Xq -v ON_ERROR_STOP=1 -f schema3.sql; q "INSERT INTO cases VALUES(1,'asha')"; q "INSERT INTO contacts VALUES(1,'office@example.test','strong'),(2,'x@example.test','weak')"
ch(){ q "INSERT INTO actions(case_id,contact_id,subject,body,basis_version) VALUES(1,1,'Q',U&'$1',1) RETURNING 'accepted'"; }
echo "A Hindi with joiner: $(ch '\0915\094D\200D\0937') | plain Hindi: $(ch '\0924\093F\0925\093F') | pay+ZWJ+now: $(ch 'pay\200Dnow') | bidi: $(ch 'a\202Eb') | ZWSP: $(ch 'a\200Bb')"
for r in "unchanged" "body='x'" "reply_to='e@example.test'" "cc='e@example.test'" "attachment_hashes='[1]'"; do a=$(nw); ap $a>/dev/null; [ "$r" = unchanged ] || q "UPDATE actions SET $r WHERE action_id=$a"; echo "B ${r%%=*}: $(cl $a) replay $(cl $a)"; done
ok=0; for r in $(seq 1 20); do a=$(nw); ap $a>/dev/null; cl $a>/dev/null; send $a; q "UPDATE contacts SET address='moved$r@example.test' WHERE contact_id=1"; [ "$(q "SELECT recover($a)")" = retry_same_key ] && send $a; q "UPDATE contacts SET address='office@example.test' WHERE contact_id=1"
 [ "$(q "SELECT count(*)||'/'||count(DISTINCT (k,payload)) FROM provider_calls WHERE action_id=$a")" = 2/1 ] && ok=$((ok+1)); done; echo "C crash+retry with contact edited between: 2 calls, 1 distinct key+payload in $ok/20"
a=$(nw); b=$(nw 1 $a); o=$(nw); ap $a,$b>/dev/null; ap $o>/dev/null; cl $a>/dev/null; q "SELECT settle($a,'sent','p')">/dev/null
echo "D stranger reply cancels $(q "SELECT reply_in($a,'evil@example.test')"), follow-up $(st $b); office reply cancels $(q "SELECT reply_in($a,'office@example.test')"), follow-up $(st $b), unrelated message $(st $o)"
f=0; for r in 1 2 3 4 5; do a=$(nw); ap $a>/dev/null; v=$(q "SELECT basis_version FROM cases")
 psql -XAtq -c "BEGIN; SELECT claim_send($a); SELECT pg_sleep(1); COMMIT" > r1 2>&1 & sleep 0.4; w=$(q "SELECT count(*) FROM pg_locks WHERE NOT granted"); q "SELECT void_pending(1,'asha','r',true)" > r2 & sleep 0.25; w=$(q "SELECT count(*) FROM pg_stat_activity WHERE wait_event_type='Lock'"); wait
 [ "$w" -ge 1 ] && [ $(( $(q "SELECT basis_version FROM cases")-v )) = 1 ] && [ $(st $a) = sending ] && ! grep -q ERROR r1 r2 && f=$((f+1)); done; echo "E send holds lock, date change waits then applies: $f/5"
f=0; for r in 1 2 3 4 5; do a=$(nw); ap $a>/dev/null; v=$(q "SELECT basis_version FROM cases")
 psql -XAtq -c "BEGIN; SELECT void_pending(1,'asha','r',true); SELECT pg_sleep(1); COMMIT" > r1 2>&1 & sleep 0.4; cl $a > r2 & sleep 0.25; w=$(q "SELECT count(*) FROM pg_stat_activity WHERE wait_event_type='Lock'"); wait
 [ "$w" -ge 1 ] && [ $(( $(q "SELECT basis_version FROM cases")-v )) = 1 ] && [ $(st $a) = stale ] && grep -q refused r2 && f=$((f+1)); done; echo "F date change holds lock, send waits then refuses: $f/5"
