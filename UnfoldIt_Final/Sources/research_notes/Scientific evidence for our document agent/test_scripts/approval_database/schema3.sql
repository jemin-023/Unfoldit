CREATE TABLE cases(case_id int PRIMARY KEY, owner text NOT NULL, basis_version int NOT NULL DEFAULT 1);
CREATE TABLE contacts(contact_id int PRIMARY KEY, address text NOT NULL, level text NOT NULL);
CREATE TABLE actions(
  action_id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, case_id int NOT NULL REFERENCES cases,
  contact_id int NOT NULL REFERENCES contacts, parent_id int REFERENCES actions,
  from_addr text NOT NULL DEFAULT 'case-7f3k@mail.example.test', reply_to text NOT NULL DEFAULT 'case-7f3k@mail.example.test',
  cc text, subject text NOT NULL, body text NOT NULL, attachment_hashes jsonb NOT NULL DEFAULT '[]',
  not_before timestamptz, basis_version int NOT NULL,
  state text NOT NULL DEFAULT 'draft' CHECK (state IN ('draft','approved','sending','sent','unknown','failed','stale','revoked','expired','cancelled')),
  -- zero-width, bidi and other invisible controls would be bound but not seen
  CHECK (subject||body !~ U&'[\200B\200E\200F\202A-\202E\2060-\2069\FEFF\00AD]' AND subject||body !~ U&'(^|[^\0900-\0DFF])[\200C\200D]'));
CREATE TABLE approvals(
  approval_id uuid PRIMARY KEY DEFAULT gen_random_uuid(), plan_id uuid NOT NULL,
  action_id int NOT NULL REFERENCES actions, approver text NOT NULL, descriptor jsonb NOT NULL, digest bytea NOT NULL,
  expires_at timestamptz NOT NULL, consumed_at timestamptz, revoked_at timestamptz);
CREATE UNIQUE INDEX ON approvals(action_id) WHERE consumed_at IS NULL AND revoked_at IS NULL;
CREATE TABLE outbox(action_id int PRIMARY KEY REFERENCES actions, approval_id uuid NOT NULL UNIQUE REFERENCES approvals,
  payload jsonb NOT NULL, first_try timestamptz NOT NULL DEFAULT now(), attempts int NOT NULL DEFAULT 1, provider_id text);
CREATE TABLE audit_log(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, at timestamptz DEFAULT clock_timestamp(), actor text, action_id int, event text, detail jsonb);
CREATE FUNCTION describe(a int) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT jsonb_build_object('v',1,'action',x.action_id,'case',x.case_id,'parent',x.parent_id,'channel','email','from',from_addr,'reply_to',reply_to,'cc',cc,
  'to',c.address,'subject',subject,'body',body,'attachments',attachment_hashes,'not_before',extract(epoch FROM not_before),'basis',x.basis_version)
 FROM actions x JOIN contacts c USING(contact_id) WHERE action_id=a $$;
CREATE FUNCTION digest_of(j jsonb) RETURNS bytea LANGUAGE sql IMMUTABLE AS $$ SELECT sha256(convert_to(j::text,'UTF8')) $$;
CREATE FUNCTION describe_plan(ids int[]) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT jsonb_agg(describe(i) ORDER BY i) FROM unnest(ids) i $$;
-- lock order everywhere: case, then actions, then approvals
CREATE FUNCTION approve_plan(c int, ids int[], shown bytea, ttl interval) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE who text:=current_setting('app.uid',true); k record; x record; pl uuid:=gen_random_uuid(); n int:=0; BEGIN -- Supabase: auth.uid()
 SELECT * INTO k FROM cases WHERE case_id=c FOR UPDATE;
 IF k.owner IS DISTINCT FROM who THEN RAISE 'not owner'; END IF;
 FOR x IN SELECT t.*,o.level FROM actions t JOIN contacts o USING(contact_id) WHERE action_id=ANY(ids) ORDER BY action_id FOR UPDATE OF t LOOP
  IF x.case_id<>c OR x.state<>'draft' THEN RAISE 'not a draft of this case'; END IF;
  IF x.basis_version<>k.basis_version THEN RAISE 'stale basis'; END IF;
  IF x.level NOT IN ('strong','user_confirmed') THEN RAISE 'contact not verified'; END IF; n:=n+1; END LOOP;
 IF n<>cardinality(ids) OR digest_of(describe_plan(ids)) IS DISTINCT FROM shown THEN RAISE 'screen differs from record'; END IF;
 INSERT INTO approvals(plan_id,action_id,approver,descriptor,digest,expires_at) SELECT pl,i,who,describe(i),digest_of(describe(i)),now()+ttl FROM unnest(ids) i;
 UPDATE actions SET state='approved' WHERE action_id=ANY(ids);
 INSERT INTO audit_log(actor,action_id,event,detail) SELECT who,i,'approved',jsonb_build_object('plan',pl) FROM unnest(ids) i; RETURN pl; END $$;
CREATE FUNCTION claim_send(a int) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE k record; x record; p record; why text; BEGIN
 SELECT * INTO k FROM cases WHERE case_id=(SELECT case_id FROM actions WHERE action_id=a) FOR UPDATE;
 SELECT t.*,o.level INTO x FROM actions t JOIN contacts o USING(contact_id) WHERE action_id=a FOR UPDATE OF t FOR SHARE OF o;
 IF NOT FOUND OR x.state<>'approved' THEN RETURN 'refused:state'; END IF;
 IF x.not_before>now() THEN RETURN 'wait'; END IF;
 IF x.parent_id IS NOT NULL AND (SELECT state FROM actions WHERE action_id=x.parent_id)<>'sent' THEN RETURN 'wait'; END IF;
 SELECT * INTO p FROM approvals WHERE action_id=a AND consumed_at IS NULL AND revoked_at IS NULL FOR UPDATE;
 why:=CASE WHEN p.approval_id IS NULL THEN 'revoked' WHEN p.expires_at<=now() THEN 'expired'
  WHEN x.basis_version<>k.basis_version OR x.level NOT IN ('strong','user_confirmed') OR digest_of(describe(a))<>p.digest THEN 'stale' END;
 IF why IS NOT NULL THEN UPDATE actions SET state=why WHERE action_id=a; UPDATE approvals SET revoked_at=now() WHERE approval_id=p.approval_id;
  INSERT INTO audit_log(actor,action_id,event) VALUES('sender',a,'refused:'||why); RETURN 'refused:'||why; END IF;
 UPDATE approvals SET consumed_at=now() WHERE approval_id=p.approval_id; UPDATE actions SET state='sending' WHERE action_id=a;
 INSERT INTO outbox(action_id,approval_id,payload) VALUES(a,p.approval_id,p.descriptor);
 INSERT INTO audit_log(actor,action_id,event) VALUES('sender',a,'claimed'); RETURN 'claimed'; END $$;
CREATE FUNCTION void_pending(c int, who text, reason text, bump boolean) RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n int; BEGIN PERFORM 1 FROM cases WHERE case_id=c FOR UPDATE;
 IF bump THEN UPDATE cases SET basis_version=basis_version+1 WHERE case_id=c; END IF;
 WITH s AS (UPDATE actions SET state=CASE WHEN bump THEN 'stale' ELSE 'cancelled' END WHERE case_id=c AND state IN ('draft','approved') RETURNING action_id),
  r AS (UPDATE approvals SET revoked_at=now() WHERE action_id IN (SELECT action_id FROM s) AND consumed_at IS NULL AND revoked_at IS NULL)
 INSERT INTO audit_log(actor,action_id,event,detail) SELECT who,action_id,'voided',jsonb_build_object('reason',reason) FROM s;
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n; END $$;
CREATE FUNCTION reply_in(parent int, sender_addr text) RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n int; BEGIN PERFORM 1 FROM cases WHERE case_id=(SELECT case_id FROM actions WHERE action_id=parent) FOR UPDATE;
 IF (SELECT payload->>'to' FROM outbox WHERE action_id=parent) IS DISTINCT FROM sender_addr THEN
  INSERT INTO audit_log(actor,action_id,event) VALUES('inbound',parent,'reply:unmatched sender'); RETURN 0; END IF;
 WITH s AS (UPDATE actions SET state='cancelled' WHERE parent_id=parent AND state IN ('draft','approved') RETURNING action_id)
 UPDATE approvals SET revoked_at=now() WHERE action_id IN (SELECT action_id FROM s) AND consumed_at IS NULL AND revoked_at IS NULL;
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n; END $$;
CREATE FUNCTION settle(a int, outcome text, pid text) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 UPDATE outbox SET provider_id=pid WHERE action_id=a; UPDATE actions SET state=outcome WHERE action_id=a AND state='sending' AND outcome IN ('sent','failed') $$;
-- a crashed send: same key and payload inside the provider's window, otherwise stop and tell the user
CREATE FUNCTION recover(a int) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; BEGIN SELECT x.* INTO o FROM outbox x JOIN actions t USING(action_id) WHERE x.action_id=a AND t.state='sending' FOR UPDATE;
 IF NOT FOUND THEN RETURN 'nothing'; END IF;
 IF o.first_try<now()-interval '23 hours' THEN UPDATE actions SET state='unknown' WHERE action_id=a; RETURN 'unknown'; END IF;
 UPDATE outbox SET attempts=attempts+1 WHERE action_id=a; RETURN 'retry_same_key'; END $$;
CREATE TABLE provider_calls(n serial, action_id int, k uuid, payload jsonb);
CREATE ROLE llm2; CREATE ROLE sender2;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC;
GRANT INSERT(case_id,contact_id,parent_id,subject,body,not_before,basis_version) ON actions TO llm2; GRANT SELECT(contact_id,level) ON contacts TO llm2;
